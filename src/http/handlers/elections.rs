use laravel::auth::Authenticated;
use laravel::db;
use laravel::http::{Response, header};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::{Span, Timestamp};
use laravel::validation::{ValidRequest, invalid};
use serde::Serialize;

use crate::models::{Candidate, Election, ElectionPolicy, User, VoterCode};
use crate::services::role_context::resolve_workspace;
use crate::services::voting_service::{compute_tallies, record_audit};

#[derive(Debug, Serialize)]
struct ElectionListRow {
    id: i64,
    title: String,
    slug: String,
    description: Option<String>,
    status: String,
    hide_live_results: bool,
    allow_public_results: bool,
    candidates_count: i64,
    voters_count: i64,
    votes_count: i64,
    starts_at: String,
    ends_at: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreElectionInput {
    #[validate(required, min_length(5), max_length(160))]
    title: String,
    #[validate(max_length(160))]
    slug: Option<String>,
    description: Option<String>,
    #[validate(required, min_value(1), max_value(720))]
    duration_hours: i64,
    #[serde(default)]
    hide_live_results: bool,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let ctx = resolve_workspace(&user).await?;
    let org_id = ctx.organization.as_ref().map(|o| o.id).unwrap_or(0);

    let elections = Election::query()
        .filter(Election::organization_id.eq(org_id))
        .order_by(Election::id.desc())
        .get()
        .await?;

    let mut rows = Vec::with_capacity(elections.len());
    for election in elections {
        let candidates_count = Candidate::query()
            .filter(Candidate::election_id.eq(election.id))
            .count()
            .await? as i64;
        let voters_count = VoterCode::query()
            .filter(VoterCode::election_id.eq(election.id))
            .count()
            .await? as i64;
        let votes_count = db::query!("SELECT COUNT(*)::bigint FROM votes WHERE election_id = {election.id}")
            .scalar::<i64>()
            .await?
            .unwrap_or(0);

        rows.push(ElectionListRow {
            id: election.id,
            title: election.title,
            slug: election.slug,
            description: election.description,
            status: election.status,
            hide_live_results: election.hide_live_results,
            allow_public_results: election.allow_public_results,
            candidates_count,
            voters_count,
            votes_count,
            starts_at: election.starts_at.to_string(),
            ends_at: election.ends_at.to_string(),
        });
    }

    Ok(inertia::render("Elections/Index", props! { elections => rows }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    input: ValidRequest<StoreElectionInput>,
) -> laravel::Result<Redirect> {
    let ctx = resolve_workspace(&user).await?;
    let Some(org) = ctx.organization else {
        invalid!(title => "Anda belum tergabung dalam organisasi panitia.");
    };

    let (form, req) = input.into_parts();
    let base_slug = form
        .slug
        .as_deref()
        .filter(|s| !s.trim().is_empty())
        .unwrap_or(&form.title)
        .slug();
    let slug = format!("{}-{}", base_slug, laravel::str::random(4).to_lowercase());

    let starts_at = laravel::now();
    let ends_at = starts_at
        .checked_add(Span::new().hours(form.duration_hours))
        .unwrap_or_else(|_| starts_at.clone());

    let election = create!(Election {
        organization_id: org.id,
        title: form.title.trim(),
        slug: &slug,
        description: form.description,
        status: "draft",
        hide_live_results: form.hide_live_results,
        allow_public_results: true,
        starts_at,
        ends_at,
    })
    .await?;

    let ip = req.ip().to_string();
    record_audit(
        Some(org.id),
        Some(election.id),
        Some(user.id),
        "election.created",
        Some(&ip),
        "{}",
    )
    .await?;

    Ok(Redirect::to("/elections").with("status", "Acara pemilihan berhasil dibuat."))
}

pub async fn activate(
    Authenticated(user): Authenticated<User>,
    mut election: Election,
    request: Request,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let cand_count = Candidate::query()
        .filter(Candidate::election_id.eq(election.id))
        .count()
        .await?;
    if cand_count < 2 {
        return Ok(Redirect::back().with(
            "status",
            "Minimal 2 kandidat diperlukan sebelum pemilihan dapat diaktifkan.",
        ));
    }

    let now_zoned = laravel::now();
    let now = Timestamp::from(now_zoned.clone());
    let ends_at = if election.ends_at <= now {
        Timestamp::from(now_zoned.checked_add(Span::new().hours(24)).unwrap_or(now_zoned))
    } else {
        election.ends_at
    };

    update!(election {
        status: "active",
        ends_at,
    })
    .await?;

    let ip = request.ip().to_string();
    record_audit(
        Some(election.organization_id),
        Some(election.id),
        Some(user.id),
        "election.activated",
        Some(&ip),
        "{}",
    )
    .await?;

    Ok(Redirect::back().with("status", "Pemilihan telah diaktifkan dan siap menerima suara."))
}

pub async fn close(
    Authenticated(user): Authenticated<User>,
    mut election: Election,
    request: Request,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    update!(election {
        status: "closed",
        ends_at: laravel::now(),
    })
    .await?;

    let ip = request.ip().to_string();
    record_audit(
        Some(election.organization_id),
        Some(election.id),
        Some(user.id),
        "election.closed",
        Some(&ip),
        "{}",
    )
    .await?;

    Ok(Redirect::back().with("status", "Pemilihan ditutup dan hasil resmi telah dikunci."))
}

pub async fn toggle_visibility(
    Authenticated(user): Authenticated<User>,
    mut election: Election,
    request: Request,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let next_hidden = !election.hide_live_results;
    update!(election {
        hide_live_results: next_hidden,
    })
    .await?;

    let ip = request.ip().to_string();
    record_audit(
        Some(election.organization_id),
        Some(election.id),
        Some(user.id),
        "election.visibility_toggled",
        Some(&ip),
        "{}",
    )
    .await?;

    let msg = if next_hidden {
        "Hasil sementara disembunyikan dari publik hingga pemilihan selesai."
    } else {
        "Hasil sementara ditampilkan ke publik."
    };

    Ok(Redirect::back().with("status", msg))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, election: Election) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    if election.status != "draft" {
        return Ok(Redirect::back().with("status", "Hanya pemilihan berstatus draft yang dapat dihapus."));
    }

    election.delete().await?;
    Ok(Redirect::to("/elections").with("status", "Acara pemilihan berhasil dihapus."))
}

pub async fn results(Authenticated(user): Authenticated<User>, election: Election) -> laravel::Result<Page> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let (tallies, total_votes) = compute_tallies(election.id).await?;
    let total_voters = VoterCode::query()
        .filter(VoterCode::election_id.eq(election.id))
        .count()
        .await? as i64;
    let participants = VoterCode::query()
        .filter(VoterCode::election_id.eq(election.id))
        .order_by(VoterCode::used_at.desc())
        .get()
        .await?;
    let turnout_percent = if total_voters > 0 {
        ((total_votes as f64) / (total_voters as f64) * 1000.0).round() / 10.0
    } else {
        0.0
    };

    Ok(inertia::render(
        "Elections/Results",
        props! {
            election => election,
            tallies => tallies,
            participants => participants,
            totalVotes => total_votes,
            totalVoters => total_voters,
            turnoutPercent => turnout_percent,
        },
    ))
}

pub async fn export_csv(
    Authenticated(user): Authenticated<User>,
    election: Election,
    request: Request,
) -> laravel::Result<Response> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let (tallies, total_votes) = compute_tallies(election.id).await?;
    let mut csv = String::from("Nomor Urut,Nama Kandidat,Jumlah Suara,Persentase (%)\n");
    for row in tallies {
        let escaped_name = row.name.replace('"', "\"\"");
        csv.push_str(&format!(
            "{},\"{}\",{},{:.1}\n",
            row.number, escaped_name, row.votes, row.percentage
        ));
    }
    csv.push_str(&format!("\nTotal Suara Sah,,{},100.0\n", total_votes));

    let ip = request.ip().to_string();
    record_audit(
        Some(election.organization_id),
        Some(election.id),
        Some(user.id),
        "report.exported",
        Some(&ip),
        "{}",
    )
    .await?;

    let filename = format!("attachment; filename=\"hasil-{}.csv\"", election.slug);
    Ok(Response::new(csv)
        .with_header(header::CONTENT_TYPE, "text/csv; charset=utf-8")
        .with_header(header::CONTENT_DISPOSITION, filename))
}
