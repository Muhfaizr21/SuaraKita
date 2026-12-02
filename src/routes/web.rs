use laravel::auth::Authenticate;
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{admin, auth, candidates, dashboard, elections, settings, voter_booth, voters, welcome};
use crate::http::middleware::roles::{ensure_organization_owner, ensure_super_admin};

pub fn routes(route: &mut Router) {
    // Public landing & isolated organization voter rooms
    route.get("/", welcome::show);
    route.get("/vote", voter_booth::portal);
    route
        .post("/vote/lookup", voter_booth::lookup)
        .middleware(Throttle::per_minute(20).bucket("vote-lookup"));
    route.get("/ruang/{org_slug}", voter_booth::organization_space);
    route.get("/vote/{slug}", voter_booth::show);
    route
        .post("/vote/{slug}", voter_booth::cast)
        .middleware(Throttle::per_minute(12).bucket("vote-cast"));
    route.get("/vote/{slug}/results", voter_booth::results);

    // Authentication routes
    route.get("/login", auth::show_login);
    route.post("/login", auth::login);
    route.get("/register", auth::show_register);
    route.post("/register", auth::register);
    route.post("/demo-login", auth::demo_login);
    route.post("/logout", auth::logout);

    // Authenticated Panitia routes (Owner & Committee)
    route.middleware(Authenticate).group(|route| {
        route.get("/dashboard", dashboard::owner_dashboard);
        route.get("/committee", dashboard::committee_dashboard);
        route.get("/voters", voters::directory);
        route.get("/history", dashboard::history);
        route.get("/audit-logs", dashboard::audit_logs);

        route.get("/elections", elections::index);
        route.post("/elections", elections::store);
        route.post("/elections/{election}/activate", elections::activate);
        route.post("/elections/{election}/close", elections::close);
        route.post("/elections/{election}/toggle-visibility", elections::toggle_visibility);
        route.delete("/elections/{election}", elections::destroy);
        route.get("/elections/{election}/results", elections::results);
        route.get("/elections/{election}/export/csv", elections::export_csv);

        route.get("/elections/{election}/candidates", candidates::index);
        route.post("/elections/{election}/candidates", candidates::store);
        route.delete("/elections/{election}/candidates/{candidate}", candidates::destroy);

        route.get("/elections/{election}/voters", voters::index);
        route.get("/elections/{election}/voters/export/csv", voters::export_csv);
        route.post("/elections/{election}/voters/import-text", voters::import_text);
        route.post("/elections/{election}/voters/send-codes", voters::send_codes);
        route.post("/elections/{election}/voters/{voter}/resend", voters::resend);
        route.delete("/elections/{election}/voters/{voter}", voters::destroy);

        // Owner-only organization settings
        route.middleware(ensure_organization_owner).group(|route| {
            route.get("/settings", settings::index);
            route.put("/settings/organization", settings::update_organization);
            route.post("/settings/members", settings::add_member);
            route.delete("/settings/members/{member}", settings::remove_member);
        });

        // Super Admin-only platform routes
        route.prefix("/admin").middleware(ensure_super_admin).group(|route| {
            route.get("/", admin::dashboard);
            route.get("/organizations", admin::organizations);
            route.post("/organizations/{organization}/toggle-suspend", admin::toggle_suspend);
            route.get("/jobs", admin::jobs);
        });
    });

    route.fallback(async || laravel::abort(404));
}
