use laravel::auth::Auth;
use laravel::db;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use crate::models::{Organization, OrganizationMember, User};
use crate::services::role_context::{RoleKind, resolve_workspace};

#[laravel::input]
#[validate(anyone)]
pub struct LoginInput {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct RegisterInput {
    #[validate(required, min_length(2), max_length(120))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    email: String,
    #[validate(required, min_length(3), max_length(120))]
    organization_name: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

#[laravel::input]
#[validate(anyone)]
pub struct DemoLoginInput {
    #[validate(required)]
    role: String,
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("Auth/Login", props! {})
}

pub async fn show_register() -> Page {
    inertia::render("Auth/Register", props! {})
}

pub async fn login(auth: Auth<User>, input: ValidRequest<LoginInput>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("login:{}|{}", input.email, input.request().ip());
    rate_limit::check(&key, limit).await??;

    if let Err(err) = auth
        .attempt(&input.email, &input.password)
        .remember(input.remember)
        .await
    {
        rate_limit::hit(&key, limit).await?;
        return Err(err);
    }

    rate_limit::clear(&key).await?;

    let Some(user) = auth.user().await? else {
        return Ok(Redirect::to("/login"));
    };

    let target = home_path_for_user(&user).await?;
    Ok(Redirect::to(&target))
}

pub async fn register(auth: Auth<User>, Valid(form): Valid<RegisterInput>) -> laravel::Result<Redirect> {
    let base_slug = form.organization_name.slug();
    let unique_slug = format!("{}-{}", base_slug, laravel::str::random(4).to_lowercase());

    let user: User = db::transaction(async |_| {
        let user = create!(User {
            name: &form.name,
            email: &form.email,
            password: &form.password,
            is_super_admin: false,
        })
        .await?;

        let org = create!(Organization {
            name: &form.organization_name,
            slug: &unique_slug,
            is_suspended: false,
        })
        .await?;

        create!(OrganizationMember {
            organization_id: org.id,
            user_id: user.id,
            role: "owner",
        })
        .await?;

        Ok(user)
    })
    .await?;

    auth.login(&user).await?;
    Ok(Redirect::to("/dashboard").with("status", "Akun dan organisasi berhasil dibuat."))
}

/// Development-only helper to quickly preview each of the 4 role dashboards in `APP_ENV=local`.
pub async fn demo_login(auth: Auth<User>, Valid(form): Valid<DemoLoginInput>) -> laravel::Result<Redirect> {
    if !laravel::config().app.env.is_local() {
        laravel::abort!(404);
    }

    let email = match form.role.as_str() {
        "super_admin" => "admin@suarakita.id",
        "owner" => "owner@bem-ui.ac.id",
        "committee" => "panitia@bem-ui.ac.id",
        _ => invalid!(role => "Peran demo tidak dikenal."),
    };

    let Some(user) = User::query().filter(User::email.eq(email)).first().await? else {
        invalid!(role => "Data demo belum di-seed. Jalankan `php artisan db:seed`.");
    };

    auth.login(&user).await?;
    let target = match form.role.as_str() {
        "super_admin" => "/admin",
        "owner" => "/dashboard",
        "committee" => "/committee",
        _ => "/dashboard",
    };

    Ok(Redirect::to(target))
}

pub async fn logout(auth: Auth<User>) -> laravel::Result<Redirect> {
    auth.logout().await?;
    Ok(Redirect::to("/login").with("status", "Anda telah keluar dari sesi."))
}

async fn home_path_for_user(user: &User) -> laravel::Result<String> {
    let ctx = resolve_workspace(user).await?;
    Ok(match ctx.role {
        RoleKind::SuperAdmin => "/admin".to_string(),
        RoleKind::Owner => "/dashboard".to_string(),
        RoleKind::Committee => "/committee".to_string(),
    })
}
