use laravel::db;
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::Span;

use app::models::{Candidate, Election, Organization, OrganizationMember, User, VoterCode};
use app::services::token_service::hash_voter_code;

async fn setup_org_with_owner_and_committee() -> (Organization, User, User) {
    let owner = User::factory().create().await.unwrap();
    let committee = User::factory().create().await.unwrap();
    let slug = format!("org-{}", laravel::str::random(6).to_lowercase());

    let org = create!(Organization {
        name: "Himpunan Mahasiswa Informatika",
        slug: &slug,
        is_suspended: false,
    })
    .await
    .unwrap();

    create!(OrganizationMember {
        organization_id: org.id,
        user_id: owner.id,
        role: "owner",
    })
    .await
    .unwrap();

    create!(OrganizationMember {
        organization_id: org.id,
        user_id: committee.id,
        role: "committee",
    })
    .await
    .unwrap();

    (org, owner, committee)
}

#[laravel::test]
async fn super_admin_boundary_and_platform_moderation(app: Application) {
    let admin = User::factory().super_admin().create().await.unwrap();
    let (org, owner, committee) = setup_org_with_owner_and_committee().await;

    // Non-super-admins are forbidden from /admin routes
    app.get("/admin").acting_as(&owner).await.assert_forbidden();
    app.get("/admin").acting_as(&committee).await.assert_forbidden();

    // Super admin can view platform overview, organizations, jobs, and suspend org
    app.get("/admin").acting_as(&admin).await.assert_ok();
    app.get("/admin/organizations").acting_as(&admin).await.assert_ok();
    app.get("/admin/jobs").acting_as(&admin).await.assert_ok();

    app.post(format!("/admin/organizations/{}/toggle-suspend", org.id))
        .acting_as(&admin)
        .from("/admin/organizations")
        .await
        .assert_redirect();

    let updated = Organization::find(org.id).await.unwrap().unwrap();
    assert!(updated.is_suspended);
}

#[laravel::test]
async fn owner_vs_committee_permissions_and_settings_isolation(app: Application) {
    let (org, owner, committee) = setup_org_with_owner_and_committee().await;

    // Both Owner and Committee can open their dashboards, elections, history, audit-logs
    app.get("/dashboard").acting_as(&owner).await.assert_ok();
    app.get("/committee").acting_as(&committee).await.assert_ok();
    app.get("/elections").acting_as(&committee).await.assert_ok();
    app.get("/history").acting_as(&committee).await.assert_ok();
    app.get("/audit-logs").acting_as(&committee).await.assert_ok();

    // Only Owner can access /settings; Committee gets 403 Forbidden
    app.get("/settings").acting_as(&owner).await.assert_ok();
    app.get("/settings").acting_as(&committee).await.assert_forbidden();

    app.put("/settings/organization")
        .acting_as(&owner)
        .from("/settings")
        .form([("name", "BEM Informatika Baru")])
        .await
        .assert_redirect();

    let refreshed = Organization::find(org.id).await.unwrap().unwrap();
    assert_eq!(refreshed.name, "BEM Informatika Baru");
}

#[laravel::test]
async fn tenant_isolation_prevents_cross_org_management(app: Application) {
    let (org_a, _owner_a, _) = setup_org_with_owner_and_committee().await;
    let (_org_b, owner_b, _) = setup_org_with_owner_and_committee().await;

    let now = laravel::now();
    let ends = now.checked_add(Span::new().hours(24)).unwrap_or_else(|_| now.clone());
    let slug = format!("pemilihan-{}", laravel::str::random(6).to_lowercase());

    let election_a = create!(Election {
        organization_id: org_a.id,
        title: "Pemilihan Rahasia Org A",
        slug: &slug,
        description: None,
        status: "draft",
        hide_live_results: true,
        allow_public_results: true,
        starts_at: now,
        ends_at: ends,
    })
    .await
    .unwrap();

    // Owner B must not access Org A's candidates, voters, or results (tenant isolation returns 404)
    app.get(format!("/elections/{}/candidates", election_a.id))
        .acting_as(&owner_b)
        .await
        .assert_not_found();
    app.get(format!("/elections/{}/voters", election_a.id))
        .acting_as(&owner_b)
        .await
        .assert_not_found();
    app.get(format!("/elections/{}/results", election_a.id))
        .acting_as(&owner_b)
        .await
        .assert_not_found();
}

#[laravel::test]
async fn public_voter_atomic_single_use_and_double_vote_rejection(app: Application) {
    let (org, owner, _) = setup_org_with_owner_and_committee().await;

    let now = laravel::now();
    let starts_at = now.checked_sub(Span::new().hours(1)).unwrap_or_else(|_| now.clone());
    let ends_at = now.checked_add(Span::new().hours(12)).unwrap_or_else(|_| now.clone());
    let slug = format!("vote-test-{}", laravel::str::random(6).to_lowercase());

    let election = create!(Election {
        organization_id: org.id,
        title: "Pemilihan Uji Atomik",
        slug: &slug,
        description: Some("Uji ketahanan double-voting.".to_string()),
        status: "active",
        hide_live_results: false,
        allow_public_results: true,
        starts_at,
        ends_at,
    })
    .await
    .unwrap();

    let cand1 = create!(Candidate {
        election_id: election.id,
        number: 1,
        name: "Calon Satu",
        tagline: Some("Kandidat Pertama".to_string()),
        vision_mission: None,
    })
    .await
    .unwrap();

    let _cand2 = create!(Candidate {
        election_id: election.id,
        number: 2,
        name: "Calon Dua",
        tagline: Some("Kandidat Kedua".to_string()),
        vision_mission: None,
    })
    .await
    .unwrap();

    let raw_code = "VOTE-TEST-9988";
    create!(VoterCode {
        election_id: election.id,
        email: "pemilih-uji@kampus.ac.id",
        code_hash: Some(hash_voter_code(raw_code)),
        status: "sent",
        sent_at: Some(laravel::now()),
    })
    .await
    .unwrap();

    // Public portal and voting booth render without login
    app.get("/vote").await.assert_ok();
    app.get(format!("/vote/{}", election.slug)).await.assert_ok();

    // First vote succeeds and redirects to results
    let cid_str = cand1.id.to_string();
    app.post(format!("/vote/{}", election.slug))
        .from(&format!("/vote/{}", election.slug))
        .form([("code", raw_code), ("candidate_id", cid_str.as_str())])
        .await
        .assert_redirect_to(format!("/vote/{}/results", election.slug));

    let total_votes = db::query!("SELECT COUNT(*)::bigint FROM votes WHERE election_id = {election.id}")
        .scalar::<i64>()
        .await
        .unwrap()
        .unwrap_or(0);
    assert_eq!(total_votes, 1);

    // Re-using the exact same code fails with validation error on `code`
    app.post(format!("/vote/{}", election.slug))
        .from(&format!("/vote/{}", election.slug))
        .form([("code", raw_code), ("candidate_id", cid_str.as_str())])
        .await
        .assert_redirect_back_with_errors(&["code"]);

    let total_votes_after = db::query!("SELECT COUNT(*)::bigint FROM votes WHERE election_id = {election.id}")
        .scalar::<i64>()
        .await
        .unwrap()
        .unwrap_or(0);
    assert_eq!(total_votes_after, 1);

    // Owner can export CSV results
    app.get(format!("/elections/{}/export/csv", election.id))
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_header_contains("content-type", "text/csv");
}

#[laravel::test]
async fn organization_voter_rooms_are_strictly_isolated(app: Application) {
    let (org_ui, _owner_ui, _) = setup_org_with_owner_and_committee().await;
    let (org_itb, _owner_itb, _) = setup_org_with_owner_and_committee().await;

    let now = laravel::now();
    let starts_at = now.checked_sub(Span::new().hours(1)).unwrap_or_else(|_| now.clone());
    let ends_at = now.checked_add(Span::new().hours(12)).unwrap_or_else(|_| now.clone());

    let ui_slug = format!("pemilu-ui-{}", laravel::str::random(5).to_lowercase());
    let itb_slug = format!("pemilu-itb-{}", laravel::str::random(5).to_lowercase());

    let election_ui = create!(Election {
        organization_id: org_ui.id,
        title: "Pemira Khusus UI Unik",
        slug: &ui_slug,
        description: None,
        status: "active",
        hide_live_results: false,
        allow_public_results: true,
        starts_at: starts_at.clone(),
        ends_at: ends_at.clone(),
    })
    .await
    .unwrap();

    let election_itb = create!(Election {
        organization_id: org_itb.id,
        title: "Pemira Khusus ITB Unik",
        slug: &itb_slug,
        description: None,
        status: "active",
        hide_live_results: false,
        allow_public_results: true,
        starts_at,
        ends_at,
    })
    .await
    .unwrap();

    // Private /vote gate renders without leaking cross-tenant titles
    app.get("/vote")
        .await
        .assert_ok()
        .assert_dont_see(&election_ui.title)
        .assert_dont_see(&election_itb.title);

    // /ruang/{org_ui.slug} displays UI's election ONLY and never ITB's election
    app.get(format!("/ruang/{}", org_ui.slug))
        .await
        .assert_ok()
        .assert_see(&election_ui.title)
        .assert_dont_see(&election_itb.title);

    // /ruang/{org_itb.slug} displays ITB's election ONLY and never UI's election
    app.get(format!("/ruang/{}", org_itb.slug))
        .await
        .assert_ok()
        .assert_see(&election_itb.title)
        .assert_dont_see(&election_ui.title);

    // Lookup by organization slug redirects straight to /ruang/{slug}
    app.post("/vote/lookup")
        .from("/vote")
        .form([("slug", org_ui.slug.as_str())])
        .await
        .assert_redirect_to(format!("/ruang/{}", org_ui.slug));

    // Unknown lookup slug fails cleanly on `slug`
    app.post("/vote/lookup")
        .from("/vote")
        .form([("slug", "ruang-fiktif-xyz")])
        .await
        .assert_redirect_back_with_errors(&["slug"]);
}

#[laravel::test]
async fn voter_gmail_directory_export_and_send_codes_are_tenant_scoped(app: Application) {
    let (org_ui, owner_ui, committee_ui) = setup_org_with_owner_and_committee().await;
    let (org_itb, _owner_itb, _) = setup_org_with_owner_and_committee().await;

    let now = laravel::now();
    let ends = now.checked_add(Span::new().hours(12)).unwrap_or_else(|_| now.clone());

    let election_ui = create!(Election {
        organization_id: org_ui.id,
        title: "Pemilihan Direktori UI",
        slug: format!("dir-ui-{}", laravel::str::random(5).to_lowercase()),
        description: None,
        status: "active",
        hide_live_results: false,
        allow_public_results: true,
        starts_at: now.clone(),
        ends_at: ends.clone(),
    })
    .await
    .unwrap();

    let election_itb = create!(Election {
        organization_id: org_itb.id,
        title: "Pemilihan Direktori ITB",
        slug: format!("dir-itb-{}", laravel::str::random(5).to_lowercase()),
        description: None,
        status: "active",
        hide_live_results: false,
        allow_public_results: true,
        starts_at: now,
        ends_at: ends,
    })
    .await
    .unwrap();

    let ui_voter_email = "budi.ui@gmail.com";
    let itb_voter_email = "siti.itb@gmail.com";

    create!(VoterCode {
        election_id: election_ui.id,
        email: ui_voter_email,
        status: "pending",
    })
    .await
    .unwrap();

    create!(VoterCode {
        election_id: election_itb.id,
        email: itb_voter_email,
        code_hash: Some(hash_voter_code("VOTE-ITB9-1122")),
        status: "used",
        sent_at: Some(laravel::now()),
        used_at: Some(laravel::now()),
    })
    .await
    .unwrap();

    // Committee UI sees UI Gmail voters ONLY, never ITB voters
    app.get("/voters")
        .acting_as(&committee_ui)
        .await
        .assert_ok()
        .assert_see(ui_voter_email)
        .assert_dont_see(itb_voter_email);

    // Owner UI dispatches pending voter code to email queue
    app.post(format!("/elections/{}/voters/send-codes", election_ui.id))
        .acting_as(&owner_ui)
        .from(&format!("/elections/{}/voters", election_ui.id))
        .await
        .assert_redirect();

    let updated_voter = VoterCode::query()
        .filter(VoterCode::election_id.eq(election_ui.id) & VoterCode::email.eq(ui_voter_email))
        .first()
        .await
        .unwrap()
        .unwrap();
    assert_eq!(updated_voter.status, "sent");
    assert!(updated_voter.code_hash.is_some());

    // Owner UI can export attendance CSV containing UI voter Gmail
    app.get(format!("/elections/{}/voters/export/csv", election_ui.id))
        .acting_as(&owner_ui)
        .await
        .assert_ok()
        .assert_header_contains("content-type", "text/csv")
        .assert_see(ui_voter_email);
}
