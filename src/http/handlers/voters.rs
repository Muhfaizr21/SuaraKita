use laravel::auth::Authenticated;
use laravel::db;
use laravel::http::{Response, header};
use laravel::inertia::{self, Page, props};
use laravel::mail;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::ValidRequest;
use serde::Serialize;

use crate::mail::VoterCodeInvitation;
use crate::models::{Election, ElectionPolicy, Organization, User, VoterCode};
use crate::services::role_context::resolve_workspace;
use crate::services::token_service::{generate_voter_code, hash_voter_code};
use crate::services::voting_service::record_audit;

#[derive(Debug, Serialize, db::FromRow)]
struct VoterDirectoryRow {
    id: i64,
    election_id: i64,
    election_title: String,
    election_slug: String,
    election_status: String,
    email: String,
    status: String,
    sent_at: Option<String>,
    used_at: Option<String>,
}

#[derive(Debug, Serialize, db::FromRow)]
struct ElectionFilterOption {
    id: i64,
    title: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct ImportEmailsInput {
    #[validate(required)]
    emails_text: String,
}

/// Organization-wide voter & Gmail participation directory (`GET /voters`).
pub async fn directory(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let ctx = resolve_workspace(&user).await?;
    let org_id = ctx.organization.as_ref().map(|o| o.id).unwrap_or(0);

    let voters = db::query!(
        "SELECT v.id, v.election_id, e.title AS election_title, e.slug AS election_slug,
                e.status AS election_status, v.email, v.status,
                v.sent_at::text AS sent_at, v.used_at::text AS used_at
         FROM voter_codes v
         JOIN elections e ON e.id = v.election_id
         WHERE e.organization_id = {org_id}
         ORDER BY (v.used_at IS NULL) ASC, v.used_at DESC NULLS LAST, v.id DESC"
    )
    .select_as::<VoterDirectoryRow>()
    .await?;

    let elections = db::query!("SELECT id, title FROM elections WHERE organization_id = {org_id} ORDER BY id DESC")
        .select_as::<ElectionFilterOption>()
        .await?;

    let total_voters = voters.len() as i64;
    let voted_count = voters.iter().filter(|v| v.status == "used").count() as i64;
    let sent_count = voters.iter().filter(|v| v.status == "sent").count() as i64;
    let pending_count = voters.iter().filter(|v| v.status == "pending").count() as i64;

    Ok(inertia::render(
        "Voters/Index",
        props! {
            voters => voters,
            elections => elections,
            stats => props! {
                totalVoters => total_voters,
                votedCount => voted_count,
                sentCount => sent_count,
                pendingCount => pending_count,
            },
        },
    ))
}

pub async fn index(Authenticated(user): Authenticated<User>, election: Election) -> laravel::Result<Page> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let voters = VoterCode::query()
        .filter(VoterCode::election_id.eq(election.id))
        .order_by(VoterCode::id.desc())
        .get()
        .await?;

    Ok(inertia::render(
        "Elections/Voters",
        props! {
            election => election,
            voters => voters,
        },
    ))
}

pub async fn import_text(
    Authenticated(user): Authenticated<User>,
    election: Election,
    input: ValidRequest<ImportEmailsInput>,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let (form, req) = input.into_parts();
    let mut added = 0_usize;
    let mut skipped = 0_usize;

    for raw in form.emails_text.split(['\n', ',', ';']) {
        let email = raw.trim().to_lowercase();
        if email.is_empty() || !email.contains('@') || !email.contains('.') {
            if !email.is_empty() {
                skipped += 1;
            }
            continue;
        }

        let exists = VoterCode::query()
            .filter(VoterCode::election_id.eq(election.id) & VoterCode::email.eq(&email))
            .count()
            .await?;

        if exists > 0 {
            skipped += 1;
            continue;
        }

        create!(VoterCode {
            election_id: election.id,
            email: &email,
            status: "pending",
        })
        .await?;
        added += 1;
    }

    let ip = req.ip().to_string();
    record_audit(
        Some(election.organization_id),
        Some(election.id),
        Some(user.id),
        "voters.imported",
        Some(&ip),
        "{}",
    )
    .await?;

    Ok(Redirect::back().with(
        "status",
        format!("{added} email pemilih ditambahkan, {skipped} dilewati (duplikat/tidak valid)."),
    ))
}

pub async fn send_codes(
    Authenticated(user): Authenticated<User>,
    election: Election,
    request: Request,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let org_name = resolve_org_name(election.organization_id).await?;
    let pending = VoterCode::query()
        .filter(VoterCode::election_id.eq(election.id) & VoterCode::status.eq("pending"))
        .get()
        .await?;

    let mut sent_count = 0_usize;
    for mut voter in pending {
        issue_and_queue_code(&election, &org_name, &mut voter).await?;
        sent_count += 1;
    }

    let ip = request.ip().to_string();
    record_audit(
        Some(election.organization_id),
        Some(election.id),
        Some(user.id),
        "codes.dispatched",
        Some(&ip),
        "{}",
    )
    .await?;

    Ok(Redirect::back().with(
        "status",
        format!("{sent_count} kode voting unik diterbitkan & diantrekan ke email peserta."),
    ))
}

pub async fn resend(
    Authenticated(user): Authenticated<User>,
    election: Election,
    mut voter: VoterCode,
    request: Request,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    if voter.election_id != election.id {
        laravel::abort!(404);
    }

    if voter.used_at.is_some() {
        return Ok(Redirect::back().with(
            "status",
            "Pemilih ini sudah menggunakan kodenya sehingga tidak dapat dikirim ulang.",
        ));
    }

    let org_name = resolve_org_name(election.organization_id).await?;
    issue_and_queue_code(&election, &org_name, &mut voter).await?;

    let ip = request.ip().to_string();
    record_audit(
        Some(election.organization_id),
        Some(election.id),
        Some(user.id),
        "code.resent",
        Some(&ip),
        "{}",
    )
    .await?;

    Ok(Redirect::back().with("status", "Kode voting baru telah diterbitkan & diantrekan ke email."))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    election: Election,
    voter: VoterCode,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    if voter.election_id != election.id {
        laravel::abort!(404);
    }

    if voter.used_at.is_some() {
        return Ok(Redirect::back().with(
            "status",
            "Data pemilih yang sudah memberikan suara tidak dapat dihapus.",
        ));
    }

    voter.delete().await?;
    Ok(Redirect::back().with("status", "Email pemilih berhasil dihapus dari daftar."))
}

/// Exports voter attendance list (email + participation timestamp) while keeping ballot choices secret.
pub async fn export_csv(
    Authenticated(user): Authenticated<User>,
    election: Election,
    request: Request,
) -> laravel::Result<Response> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let voters = VoterCode::query()
        .filter(VoterCode::election_id.eq(election.id))
        .order_by(VoterCode::id.asc())
        .get()
        .await?;

    let mut csv = String::from("Email Pemilih,Status Partisipasi,Waktu Kode Dikirim,Waktu Memilih\n");
    for v in voters {
        let escaped_email = v.email.replace('"', "\"\"");
        let status_label = match v.status.as_str() {
            "used" => "Sudah Memilih",
            "sent" => "Kode Terkirim",
            "pending" => "Belum Dikirim",
            other => other,
        };
        let sent = v.sent_at.map(|t| t.to_string()).unwrap_or_default();
        let used = v.used_at.map(|t| t.to_string()).unwrap_or_default();
        csv.push_str(&format!("\"{}\",{},{},{}\n", escaped_email, status_label, sent, used));
    }

    let ip = request.ip().to_string();
    record_audit(
        Some(election.organization_id),
        Some(election.id),
        Some(user.id),
        "voters.exported",
        Some(&ip),
        "{}",
    )
    .await?;

    let filename = format!("attachment; filename=\"daftar-hadir-{}.csv\"", election.slug);
    Ok(Response::new(csv)
        .with_header(header::CONTENT_TYPE, "text/csv; charset=utf-8")
        .with_header(header::CONTENT_DISPOSITION, filename))
}

async fn resolve_org_name(org_id: i64) -> laravel::Result<String> {
    let org = Organization::find(org_id).await?;
    Ok(org.map(|o| o.name).unwrap_or_else(|| "SuaraKita".to_string()))
}

async fn issue_and_queue_code(
    election: &Election,
    organization_name: &str,
    voter: &mut VoterCode,
) -> laravel::Result<()> {
    let plaintext = generate_voter_code();
    let code_hash = hash_voter_code(&plaintext);
    let now = laravel::now();

    update!(voter {
        code_hash: Some(code_hash),
        status: "sent",
        sent_at: Some(now),
    })
    .await?;

    let config = laravel::config();
    let app_url = config.app.url.trim_end_matches('/');
    let booth_url = format!("{app_url}/vote/{}", election.slug);

    mail::to(&voter.email)
        .queue(VoterCodeInvitation {
            organization_name: organization_name.to_string(),
            election_title: election.title.clone(),
            booth_url,
            voter_code: plaintext,
        })
        .await?;

    // Log only non-sensitive metadata; plaintext voter codes are never logged manually.
    tracing::info!(
        election_id = election.id,
        voter_id = voter.id,
        "Undangan kode voting diantrekan untuk pengiriman email."
    );

    Ok(())
}
