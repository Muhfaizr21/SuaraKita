use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};
use laravel::prelude::*;

use crate::models::User;
use crate::services::role_context::{RoleKind, resolve_workspace};

/// Restricts platform administration routes strictly to Super Admin accounts.
#[middleware]
pub async fn ensure_super_admin(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let Some(user) = auth.user().await? else {
        return Ok(Redirect::to("/login").into_response());
    };

    if !user.is_super_admin {
        laravel::abort!(403, "Halaman ini hanya dapat diakses oleh Super Admin.");
    }

    Ok(next.run(request).await)
}

/// Restricts organization settings and team member management strictly to Panitia Owner.
#[middleware]
pub async fn ensure_organization_owner(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let Some(user) = auth.user().await? else {
        return Ok(Redirect::to("/login").into_response());
    };

    let ctx = resolve_workspace(&user).await?;
    if ctx.role != RoleKind::Owner {
        laravel::abort!(403, "Hanya Panitia Owner yang dapat mengelola pengaturan organisasi.");
    }

    Ok(next.run(request).await)
}
