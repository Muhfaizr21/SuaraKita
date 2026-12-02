use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::{ValidRequest, invalid};
use serde::Serialize;

use crate::models::{Candidate, Election, Organization, VoterCode};
use crate::services::voting_service::{CastVoteOutcome, cast_vote_atomic, compute_tallies};

#[derive(Debug, Serialize, db::FromRow)]
struct PublicElectionSummary {
    id: i64,
    title: String,
    slug: String,
    description: Option<String>,
    status: String,
    starts_at: String,
    ends_at: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct LookupSpaceInput {
    #[transform(lowercase)]
    #[validate(required, min_length(2), max_length(120))]
    slug: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct CastVoteInput {
    #[validate(required, min_length(4), max_length(64))]
    code: String,
    #[validate(required, min_value(1))]
    candidate_id: i64,
}

/// Private voter gate (`GET /vote`) — does NOT expose elections across unrelated organizations.
pub async fn portal() -> laravel::Result<Page> {
    Ok(inertia::render("Voter/Portal", props! {}))
}

/// Resolves an organization room slug or election slug without leaking other tenants (`POST /vote/lookup`).
pub async fn lookup(Valid(form): Valid<LookupSpaceInput>) -> laravel::Result<Redirect> {
    let target = form.slug.trim().trim_start_matches('/').to_lowercase();

    if let Some(org) = Organization::query()
        .filter(Organization::slug.eq(&target) & Organization::is_suspended.eq(false))
        .first()
        .await?
    {
        return Ok(Redirect::to(format!("/ruang/{}", org.slug)));
    }

    if let Some(election) = Election::query().filter(Election::slug.eq(&target)).first().await? {
        let org = Organization::find(election.organization_id).await?;
        if org.is_some_and(|o| !o.is_suspended) {
            return Ok(Redirect::to(format!("/vote/{}", election.slug)));
        }
    }

    invalid!(slug => "Ruang organisasi atau slug pemilihan tidak ditemukan.")
}

/// Organization-scoped voter room (`GET /ruang/{org_slug}`) isolating one organization's elections.
pub async fn organization_space(Params(org_slug): Params<String>) -> laravel::Result<Page> {
    let Some(organization) = Organization::query()
        .filter(Organization::slug.eq(&org_slug) & Organization::is_suspended.eq(false))
        .first()
        .await?
    else {
        laravel::abort!(404, "Ruang organisasi tidak ditemukan atau sedang dinonaktifkan.");
    };

    let elections = db::query!(
        "SELECT id, title, slug, description, status, starts_at::text AS starts_at, ends_at::text AS ends_at
         FROM elections
         WHERE organization_id = {organization.id}
           AND status IN ('active', 'closed')
         ORDER BY CASE WHEN status = 'active' THEN 0 ELSE 1 END, id DESC
         LIMIT 25"
    )
    .select_as::<PublicElectionSummary>()
    .await?;

    Ok(inertia::render(
        "Voter/OrganizationSpace",
        props! {
            organization => organization,
            elections => elections,
        },
    ))
}

/// Public voting booth (`GET /vote/{slug}`) scoped to its owning organization.
pub async fn show(Params(slug): Params<String>) -> laravel::Result<Page> {
    let Some(election) = Election::query().filter(Election::slug.eq(&slug)).first().await? else {
        laravel::abort!(404, "Acara pemilihan tidak ditemukan.");
    };

    let Some(organization) = Organization::find(election.organization_id).await? else {
        laravel::abort!(404);
    };
    if organization.is_suspended {
        laravel::abort!(404, "Ruang organisasi sedang dinonaktifkan.");
    }

    let candidates = Candidate::query()
        .filter(Candidate::election_id.eq(election.id))
        .order_by(Candidate::number.asc())
        .get()
        .await?;

    let now = Timestamp::from(laravel::now());
    let booth_state = if election.status == "draft" {
        "draft"
    } else if election.status == "closed" || now > election.ends_at {
        "closed"
    } else if now < election.starts_at {
        "scheduled"
    } else {
        "open"
    };

    let total_voters = VoterCode::query()
        .filter(VoterCode::election_id.eq(election.id))
        .count()
        .await? as i64;
    let votes_count = db::query!("SELECT COUNT(*)::bigint FROM votes WHERE election_id = {election.id}")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    Ok(inertia::render(
        "Voter/Booth",
        props! {
            organization => organization,
            election => election,
            candidates => candidates,
            boothState => booth_state,
            totalVoters => total_voters,
            votesCount => votes_count,
        },
    ))
}

/// Atomic single-use vote submission (`POST /vote/{slug}`).
pub async fn cast(Params(slug): Params<String>, input: ValidRequest<CastVoteInput>) -> laravel::Result<Redirect> {
    let Some(election) = Election::query().filter(Election::slug.eq(&slug)).first().await? else {
        laravel::abort!(404);
    };

    let Some(organization) = Organization::find(election.organization_id).await? else {
        laravel::abort!(404);
    };
    if organization.is_suspended {
        laravel::abort!(404);
    }

    let (form, req) = input.into_parts();
    let client_ip = req.ip().to_string();
    match cast_vote_atomic(&election, &form.code, form.candidate_id, &client_ip).await? {
        CastVoteOutcome::Recorded => Ok(Redirect::to(format!("/vote/{slug}/results")).with(
            "status",
            "Suara sah Anda telah tercatat dan kode otomatis dinonaktifkan.",
        )),
        CastVoteOutcome::AlreadyUsed => {
            invalid!(code => "Kode voting ini sudah pernah digunakan. Satu kode hanya berlaku untuk satu suara.")
        }
        CastVoteOutcome::InvalidCode => {
            invalid!(code => "Kode voting tidak valid atau tidak terdaftar pada pemilihan ini.")
        }
        CastVoteOutcome::OutsideWindow => {
            invalid!(code => "Pemilihan sedang tidak berada dalam jadwal pemungutan suara.")
        }
        CastVoteOutcome::InvalidCandidate => {
            invalid!(candidate_id => "Kandidat yang dipilih tidak terdaftar pada acara ini.")
        }
    }
}

/// Public results view respecting `hide_live_results` (`GET /vote/{slug}/results`).
pub async fn results(Params(slug): Params<String>) -> laravel::Result<Page> {
    let Some(election) = Election::query().filter(Election::slug.eq(&slug)).first().await? else {
        laravel::abort!(404);
    };

    let Some(organization) = Organization::find(election.organization_id).await? else {
        laravel::abort!(404);
    };
    if organization.is_suspended {
        laravel::abort!(404);
    }

    let now = Timestamp::from(laravel::now());
    let is_finished = election.status == "closed" || now > election.ends_at;
    let can_view_tallies = !election.hide_live_results || is_finished;

    let (tallies, total_votes) = if can_view_tallies {
        compute_tallies(election.id).await?
    } else {
        let count = db::query!("SELECT COUNT(*)::bigint FROM votes WHERE election_id = {election.id}")
            .scalar::<i64>()
            .await?
            .unwrap_or(0);
        (Vec::new(), count)
    };

    let total_voters = VoterCode::query()
        .filter(VoterCode::election_id.eq(election.id))
        .count()
        .await? as i64;

    Ok(inertia::render(
        "Voter/Results",
        props! {
            organization => organization,
            election => election,
            canViewTallies => can_view_tallies,
            tallies => tallies,
            totalVotes => total_votes,
            totalVoters => total_voters,
        },
    ))
}
