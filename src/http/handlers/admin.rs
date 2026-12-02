use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{AdminPolicy, Election, Organization, User, VoterCode};

#[derive(Debug, Serialize, db::FromRow)]
struct OrgOverviewRow {
    id: i64,
    name: String,
    slug: String,
    is_suspended: bool,
    elections_count: i64,
    members_count: i64,
}

#[derive(Debug, Serialize, db::FromRow)]
struct ActiveElectionAdminRow {
    id: i64,
    title: String,
    slug: String,
    status: String,
    organization_name: String,
}

#[derive(Debug, Serialize, db::FromRow)]
struct FailedJobRow {
    id: i64,
    queue: String,
    exception: String,
    failed_at: String,
}

pub async fn dashboard(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage_platform, ()).await?;

    let total_orgs = Organization::query().count().await? as i64;
    let active_orgs = Organization::query()
        .filter(Organization::is_suspended.eq(false))
        .count()
        .await? as i64;
    let active_elections = Election::query().filter(Election::status.eq("active")).count().await? as i64;
    let total_codes = VoterCode::query().count().await? as i64;
    let codes_sent = VoterCode::query()
        .filter(VoterCode::status.eq("sent") | VoterCode::status.eq("used"))
        .count()
        .await? as i64;
    let pending_jobs = db::query!("SELECT COUNT(*)::bigint FROM jobs")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    let failed_jobs = db::query!("SELECT COUNT(*)::bigint FROM failed_jobs")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    let recent_orgs = fetch_org_overviews().await?;
    let recent_elections = db::query!(
        "SELECT e.id, e.title, e.slug, e.status, o.name AS organization_name
         FROM elections e
         JOIN organizations o ON o.id = e.organization_id
         ORDER BY e.id DESC
         LIMIT 6"
    )
    .select_as::<ActiveElectionAdminRow>()
    .await?;

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            stats => props! {
                totalOrgs => total_orgs,
                activeOrgs => active_orgs,
                activeElections => active_elections,
                totalCodes => total_codes,
                codesSent => codes_sent,
                pendingJobs => pending_jobs,
                failedJobs => failed_jobs,
            },
            organizations => recent_orgs,
            elections => recent_elections,
        },
    ))
}

pub async fn organizations(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage_platform, ()).await?;
    let organizations = fetch_org_overviews().await?;

    Ok(inertia::render(
        "Admin/Organizations",
        props! { organizations => organizations },
    ))
}

pub async fn toggle_suspend(
    Authenticated(user): Authenticated<User>,
    mut organization: Organization,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage_platform, ()).await?;

    let next_state = !organization.is_suspended;
    update!(organization {
        is_suspended: next_state,
    })
    .await?;

    let msg = if next_state {
        "Organisasi dinonaktifkan sementara untuk pencegahan spam."
    } else {
        "Organisasi diaktifkan kembali."
    };

    Ok(Redirect::back().with("status", msg))
}

pub async fn jobs(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage_platform, ()).await?;

    let pending_count = db::query!("SELECT COUNT(*)::bigint FROM jobs")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    let failed = db::query!(
        "SELECT id, queue, LEFT(error, 200) AS exception, failed_at::text AS failed_at
         FROM failed_jobs
         ORDER BY id DESC
         LIMIT 30"
    )
    .select_as::<FailedJobRow>()
    .await?;

    Ok(inertia::render(
        "Admin/Jobs",
        props! {
            pendingCount => pending_count,
            failedJobs => failed,
        },
    ))
}

async fn fetch_org_overviews() -> laravel::Result<Vec<OrgOverviewRow>> {
    db::query!(
        "SELECT o.id, o.name, o.slug, o.is_suspended,
                (SELECT COUNT(*)::bigint FROM elections e WHERE e.organization_id = o.id) AS elections_count,
                (SELECT COUNT(*)::bigint FROM organization_members m WHERE m.organization_id = o.id) AS members_count
         FROM organizations o
         ORDER BY o.id DESC
         LIMIT 25"
    )
    .select_as::<OrgOverviewRow>()
    .await
}
