use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{OrganizationMember, OrganizationPolicy, User};
use crate::services::role_context::resolve_workspace;

#[derive(Debug, Serialize, db::FromRow)]
struct MemberRow {
    id: i64,
    user_id: i64,
    name: String,
    email: String,
    role: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateOrgInput {
    #[validate(required, min_length(3), max_length(120))]
    name: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AddMemberInput {
    #[validate(required, min_length(2), max_length(120))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let ctx = resolve_workspace(&user).await?;
    let Some(org) = ctx.organization else {
        laravel::abort!(404);
    };
    user.authorize(OrganizationPolicy::manage_settings, &org).await?;

    let members = db::query!(
        "SELECT om.id, om.user_id, u.name, u.email, om.role
         FROM organization_members om
         JOIN users u ON u.id = om.user_id
         WHERE om.organization_id = {org.id}
         ORDER BY om.id ASC"
    )
    .select_as::<MemberRow>()
    .await?;

    Ok(inertia::render(
        "Settings/Index",
        props! {
            organization => org,
            members => members,
        },
    ))
}

pub async fn update_organization(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<UpdateOrgInput>,
) -> laravel::Result<Redirect> {
    let ctx = resolve_workspace(&user).await?;
    let Some(mut org) = ctx.organization else {
        laravel::abort!(404);
    };
    user.authorize(OrganizationPolicy::manage_settings, &org).await?;

    update!(org { name: form.name.trim() }).await?;

    Ok(Redirect::back().with("status", "Profil organisasi berhasil diperbarui."))
}

pub async fn add_member(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<AddMemberInput>,
) -> laravel::Result<Redirect> {
    let ctx = resolve_workspace(&user).await?;
    let Some(org) = ctx.organization else {
        laravel::abort!(404);
    };
    user.authorize(OrganizationPolicy::manage_settings, &org).await?;

    let target_user = if let Some(existing) = User::query().filter(User::email.eq(&form.email)).first().await? {
        existing
    } else {
        let initial_password = laravel::str::password(16);
        create!(User {
            name: form.name.trim(),
            email: &form.email,
            password: &initial_password,
            is_super_admin: false,
        })
        .await?
    };

    if OrganizationMember::is_member(target_user.id, org.id).await? {
        invalid!(email => "Pengguna ini sudah terdaftar sebagai anggota panitia.");
    }

    create!(OrganizationMember {
        organization_id: org.id,
        user_id: target_user.id,
        role: "committee",
    })
    .await?;

    Ok(Redirect::back().with("status", "Panitia Anggota berhasil ditambahkan ke organisasi."))
}

pub async fn remove_member(
    Authenticated(user): Authenticated<User>,
    member: OrganizationMember,
) -> laravel::Result<Redirect> {
    let ctx = resolve_workspace(&user).await?;
    let Some(org) = ctx.organization else {
        laravel::abort!(404);
    };
    user.authorize(OrganizationPolicy::manage_settings, &org).await?;

    if member.organization_id != org.id {
        laravel::abort!(404);
    }

    if member.role == "owner" {
        return Ok(Redirect::back().with("status", "Panitia Owner tidak dapat dihapus."));
    }

    member.delete().await?;
    Ok(Redirect::back().with("status", "Anggota panitia berhasil dihapus."))
}
