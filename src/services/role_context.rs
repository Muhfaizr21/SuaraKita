use serde::Serialize;

use crate::models::{Organization, OrganizationMember, User};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum RoleKind {
    SuperAdmin,
    Owner,
    Committee,
}

#[derive(Debug, Clone, Serialize)]
pub struct WorkspaceContext {
    pub role: RoleKind,
    pub organization: Option<Organization>,
}

/// Resolves the authenticated user's active role and organization once per request.
pub async fn resolve_workspace(user: &User) -> laravel::Result<WorkspaceContext> {
    let membership = OrganizationMember::membership_for_user(user.id).await?;
    let organization = if let Some(ref m) = membership {
        Organization::find(m.organization_id).await?
    } else {
        None
    };

    let role = if user.is_super_admin {
        RoleKind::SuperAdmin
    } else if membership.as_ref().is_some_and(|m| m.role == "owner") {
        RoleKind::Owner
    } else {
        RoleKind::Committee
    };

    Ok(WorkspaceContext { role, organization })
}
