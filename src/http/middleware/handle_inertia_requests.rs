use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::models::User;
use crate::services::role_context::resolve_workspace;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let workspace = match user {
            Some(ref u) => Some(resolve_workspace(u).await?),
            None => None,
        };

        let status = request
            .session()
            .ok()
            .and_then(|session| session.get::<String>("status"));

        let is_local = laravel::config().app.env.is_local();

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => status,
            isLocal => is_local,
            auth => props! {
                user => user,
                role => workspace.as_ref().map(|w| w.role),
                organization => workspace.and_then(|w| w.organization),
            },
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
