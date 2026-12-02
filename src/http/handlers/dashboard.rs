use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use serde::Serialize;

use crate::models::{AuditLog, Candidate, Election, User, VoterCode};
use crate::services::role_context::{RoleKind, resolve_workspace};
use crate::services::voting_service::compute_tallies;

#[derive(Debug, Serialize)]
struct ElectionOverview {
    id: i64,
    title: String,
    slug: String,
    status: String,
    hide_live_results: bool,
    candidates_count: i64,
    voters_total: i64,
    codes_sent: i64,
    votes_cast: i64,
    starts_at: String,
    ends_at: String,
}

#[derive(Debug, Serialize)]
struct PendingVoterItem {
    id: i64,
    election_id: i64,
    election_title: String,
    email: String,
    status: String,
}

#[derive(Debug, Serialize)]
struct HistorySummary {
    id: i64,
    title: String,
    slug: String,
    total_voters: i64,
    total_votes: i64,
    turnout_percent: f64,
    winner_name: String,
    winner_votes: i64,
    ends_at: String,
}

/// Panitia Owner Dashboard (`GET /dashboard`).
pub async fn owner_dashboard(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let ctx = resolve_workspace(&user).await?;
    if ctx.role == RoleKind::SuperAdmin {
        // Super Admin visiting `/dashboard` still gets an organization-scoped view if attached, or empty state.
    }
    let org_id = ctx.organization.as_ref().map(|o| o.id).unwrap_or(0);

    let payload = build_workspace_overview(org_id).await?;
    Ok(inertia::render("Owner/Dashboard", payload))
}

/// Panitia Anggota / Committee Workspace (`GET /committee`).
pub async fn committee_dashboard(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let ctx = resolve_workspace(&user).await?;
    let org_id = ctx.organization.as_ref().map(|o| o.id).unwrap_or(0);

    let payload = build_workspace_overview(org_id).await?;
    Ok(inertia::render("Committee/Dashboard", payload))
}

/// Closed election archive (`GET /history`).
pub async fn history(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let ctx = resolve_workspace(&user).await?;
    let org_id = ctx.organization.as_ref().map(|o| o.id).unwrap_or(0);

    let elections = Election::query()
        .filter(Election::organization_id.eq(org_id) & Election::status.eq("closed"))
        .order_by(Election::ends_at.desc())
        .get()
        .await?;

    let mut items = Vec::with_capacity(elections.len());
    for election in elections {
        let total_voters = VoterCode::query()
            .filter(VoterCode::election_id.eq(election.id))
            .count()
            .await? as i64;
        let (tallies, total_votes) = compute_tallies(election.id).await?;
        let winner = tallies.into_iter().max_by_key(|t| t.votes);
        let turnout_percent = if total_voters > 0 {
            ((total_votes as f64) / (total_voters as f64) * 1000.0).round() / 10.0
        } else {
            0.0
        };

        items.push(HistorySummary {
            id: election.id,
            title: election.title,
            slug: election.slug,
            total_voters,
            total_votes,
            turnout_percent,
            winner_name: winner
                .as_ref()
                .map(|w| w.name.clone())
                .unwrap_or_else(|| "Belum ada suara".to_string()),
            winner_votes: winner.map(|w| w.votes).unwrap_or(0),
            ends_at: election.ends_at.to_string(),
        });
    }

    Ok(inertia::render("History/Index", props! { history => items }))
}

/// Read-only organization audit log (`GET /audit-logs`).
pub async fn audit_logs(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let ctx = resolve_workspace(&user).await?;
    let org_id = ctx.organization.as_ref().map(|o| o.id).unwrap_or(0);
    let logs = fetch_org_audit_logs(org_id, 50).await?;

    Ok(inertia::render("AuditLogs/Index", props! { logs => logs }))
}

async fn fetch_org_audit_logs(org_id: i64, limit: i64) -> laravel::Result<Vec<AuditLog>> {
    db::query!(
        "SELECT id, organization_id, election_id, actor_user_id, action, ip_hash,
                metadata::text AS metadata, created_at
         FROM audit_logs
         WHERE organization_id = {org_id}
         ORDER BY id DESC
         LIMIT {limit}"
    )
    .select_as::<AuditLog>()
    .await
}

async fn build_workspace_overview(org_id: i64) -> laravel::Result<laravel::inertia::Props> {
    let elections = Election::query()
        .filter(Election::organization_id.eq(org_id))
        .order_by(Election::id.desc())
        .get()
        .await?;

    let mut overviews = Vec::with_capacity(elections.len());
    let mut total_voters: i64 = 0;
    let mut total_sent: i64 = 0;
    let mut total_used: i64 = 0;
    let mut total_pending: i64 = 0;
    let mut total_candidates: i64 = 0;
    let mut active_elections: i64 = 0;
    let mut pending_voters = Vec::new();

    for election in &elections {
        if election.status == "active" {
            active_elections += 1;
        }

        let cand_count = Candidate::query()
            .filter(Candidate::election_id.eq(election.id))
            .count()
            .await? as i64;
        total_candidates += cand_count;

        let voters = VoterCode::query()
            .filter(VoterCode::election_id.eq(election.id))
            .get()
            .await?;

        let v_total = voters.len() as i64;
        let v_sent = voters.iter().filter(|v| v.status == "sent").count() as i64;
        let v_used = voters.iter().filter(|v| v.used_at.is_some()).count() as i64;
        let v_pending = voters.iter().filter(|v| v.status == "pending").count() as i64;

        let votes_cast = db::query!("SELECT COUNT(*)::bigint FROM votes WHERE election_id = {election.id}")
            .scalar::<i64>()
            .await?
            .unwrap_or(0);

        total_voters += v_total;
        total_sent += v_sent;
        total_used += v_used;
        total_pending += v_pending;

        for voter in voters.into_iter().filter(|v| v.used_at.is_none()).take(5) {
            if pending_voters.len() < 6 {
                pending_voters.push(PendingVoterItem {
                    id: voter.id,
                    election_id: election.id,
                    election_title: election.title.clone(),
                    email: voter.email,
                    status: voter.status,
                });
            }
        }

        overviews.push(ElectionOverview {
            id: election.id,
            title: election.title.clone(),
            slug: election.slug.clone(),
            status: election.status.clone(),
            hide_live_results: election.hide_live_results,
            candidates_count: cand_count,
            voters_total: v_total,
            codes_sent: v_sent + v_used,
            votes_cast,
            starts_at: election.starts_at.to_string(),
            ends_at: election.ends_at.to_string(),
        });
    }

    let recent_logs = fetch_org_audit_logs(org_id, 6).await?;

    Ok(props! {
        stats => props! {
            totalElections => elections.len() as i64,
            activeElections => active_elections,
            totalVoters => total_voters,
            totalVotes => overviews.iter().map(|e| e.votes_cast).sum::<i64>(),
            totalCandidates => total_candidates,
            codesPending => total_pending,
            codesSent => total_sent,
            codesUsed => total_used,
        },
        elections => overviews,
        recentLogs => recent_logs,
        pendingVoters => pending_voters,
    })
}
