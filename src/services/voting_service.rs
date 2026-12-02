use laravel::db;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::{Candidate, Election};
use crate::services::token_service::{hash_ip, hash_voter_code};

#[derive(Debug, Serialize)]
pub struct CandidateTally {
    pub id: i64,
    pub number: i32,
    pub name: String,
    pub tagline: Option<String>,
    pub vision_mission: Option<String>,
    pub votes: i64,
    pub percentage: f64,
}

#[derive(Debug)]
pub enum CastVoteOutcome {
    Recorded,
    AlreadyUsed,
    InvalidCode,
    OutsideWindow,
    InvalidCandidate,
}

/// Records an audit trail entry without failing the parent user flow if metadata is empty.
pub async fn record_audit(
    organization_id: Option<i64>,
    election_id: Option<i64>,
    actor_user_id: Option<i64>,
    action: &str,
    ip: Option<&str>,
    metadata: &str,
) -> laravel::Result<()> {
    let ip_hashed = ip.map(hash_ip);
    let now = Timestamp::from(laravel::now());

    db::query!(
        "INSERT INTO audit_logs (organization_id, election_id, actor_user_id, action, ip_hash, metadata, created_at)
         VALUES ({organization_id}, {election_id}, {actor_user_id}, {action}, {ip_hashed}, {metadata}, {now})"
    )
    .insert()
    .await?;

    Ok(())
}

/// Executes atomic single-use voter code redemption and anonymous ballot insertion.
pub async fn cast_vote_atomic(
    election: &Election,
    raw_code: &str,
    candidate_id: i64,
    client_ip: &str,
) -> laravel::Result<CastVoteOutcome> {
    let now = Timestamp::from(laravel::now());
    if election.status != "active" || now < election.starts_at || now > election.ends_at {
        record_audit(
            Some(election.organization_id),
            Some(election.id),
            None,
            "vote.rejected_outside_window",
            Some(client_ip),
            "{}",
        )
        .await?;
        return Ok(CastVoteOutcome::OutsideWindow);
    }

    let candidate = Candidate::query()
        .filter(Candidate::id.eq(candidate_id) & Candidate::election_id.eq(election.id))
        .first()
        .await?;

    if candidate.is_none() {
        return Ok(CastVoteOutcome::InvalidCandidate);
    }

    let code_hash = hash_voter_code(raw_code);
    let ip_hashed = hash_ip(client_ip);
    let election_id = election.id;
    let org_id = election.organization_id;
    let empty_meta = "{}";

    let outcome = db::transaction(async move |tx| {
        let redeemed_id: Option<i64> = db::query!(
            tx,
            "UPDATE voter_codes
             SET used_at = {now}, status = 'used', updated_at = {now}
             WHERE election_id = {election_id}
               AND code_hash = {code_hash}
               AND used_at IS NULL
             RETURNING id"
        )
        .select_one_as()
        .await?;

        if redeemed_id.is_some() {
            db::query!(
                tx,
                "INSERT INTO votes (election_id, candidate_id, created_at)
                 VALUES ({election_id}, {candidate_id}, {now})"
            )
            .insert()
            .await?;

            db::query!(
                tx,
                "INSERT INTO audit_logs (organization_id, election_id, actor_user_id, action, ip_hash, metadata, created_at)
                 VALUES ({org_id}, {election_id}, NULL, 'vote.recorded', {ip_hashed}, {empty_meta}, {now})"
            )
            .insert()
            .await?;

            return Ok(CastVoteOutcome::Recorded);
        }

        let existing_id: Option<i64> = db::query!(
            tx,
            "SELECT id FROM voter_codes WHERE election_id = {election_id} AND code_hash = {code_hash}"
        )
        .select_one_as()
        .await?;

        let (action, outcome) = if existing_id.is_some() {
            ("vote.rejected_duplicate", CastVoteOutcome::AlreadyUsed)
        } else {
            ("vote.rejected_invalid_code", CastVoteOutcome::InvalidCode)
        };

        db::query!(
            tx,
            "INSERT INTO audit_logs (organization_id, election_id, actor_user_id, action, ip_hash, metadata, created_at)
             VALUES ({org_id}, {election_id}, NULL, {action}, {ip_hashed}, {empty_meta}, {now})"
        )
        .insert()
        .await?;

        Ok(outcome)
    })
    .await?;

    Ok(outcome)
}

#[derive(Debug, db::FromRow)]
struct CandidateCountRow {
    candidate_id: i64,
    total: i64,
}

/// Aggregates candidate vote totals without exposing any voter identity.
pub async fn compute_tallies(election_id: i64) -> laravel::Result<(Vec<CandidateTally>, i64)> {
    let candidates = Candidate::query()
        .filter(Candidate::election_id.eq(election_id))
        .order_by(Candidate::number.asc())
        .get()
        .await?;

    let counts = db::query!(
        "SELECT candidate_id, COUNT(*)::bigint AS total
         FROM votes
         WHERE election_id = {election_id}
         GROUP BY candidate_id"
    )
    .select_as::<CandidateCountRow>()
    .await?;

    let total_votes: i64 = counts.iter().map(|c| c.total).sum();

    let tallies = candidates
        .into_iter()
        .map(|cand| {
            let count = counts
                .iter()
                .find(|c| c.candidate_id == cand.id)
                .map(|c| c.total)
                .unwrap_or(0);
            let pct = if total_votes > 0 {
                ((count as f64) / (total_votes as f64) * 1000.0).round() / 10.0
            } else {
                0.0
            };

            CandidateTally {
                id: cand.id,
                number: cand.number,
                name: cand.name,
                tagline: cand.tagline,
                vision_mission: cand.vision_mission,
                votes: count,
                percentage: pct,
            }
        })
        .collect();

    Ok((tallies, total_votes))
}
