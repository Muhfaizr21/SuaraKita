use laravel::auth::{Access, policy};
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Organization {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub logo_path: Option<String>,
    #[default]
    pub is_suspended: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct OrganizationMember {
    pub id: i64,
    pub organization_id: i64,
    pub user_id: i64,
    #[default]
    pub role: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

pub struct OrganizationPolicy;

#[policy]
impl OrganizationPolicy {
    pub async fn view(user: &User, organization: &Organization) -> laravel::Result<Access> {
        if OrganizationMember::is_member(user.id, organization.id).await? {
            Ok(Access::allow())
        } else {
            Ok(Access::deny_as_not_found())
        }
    }

    pub async fn manage_settings(user: &User, organization: &Organization) -> laravel::Result<Access> {
        if OrganizationMember::is_owner(user.id, organization.id).await? {
            Ok(Access::allow())
        } else {
            Ok(Access::deny(
                "Hanya Panitia Owner yang dapat mengubah pengaturan organisasi.",
            ))
        }
    }
}

impl OrganizationMember {
    pub async fn membership_for_user(user_id: i64) -> laravel::Result<Option<Self>> {
        Self::query()
            .filter(Self::user_id.eq(user_id))
            .order_by(Self::id.asc())
            .first()
            .await
    }

    pub async fn is_member(user_id: i64, organization_id: i64) -> laravel::Result<bool> {
        let count = Self::query()
            .filter(Self::user_id.eq(user_id) & Self::organization_id.eq(organization_id))
            .count()
            .await?;

        Ok(count > 0)
    }

    pub async fn is_owner(user_id: i64, organization_id: i64) -> laravel::Result<bool> {
        let count = Self::query()
            .filter(Self::user_id.eq(user_id) & Self::organization_id.eq(organization_id) & Self::role.eq("owner"))
            .count()
            .await?;

        Ok(count > 0)
    }
}

#[factory(Organization)]
pub struct OrganizationFactory;

impl OrganizationFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Organization> {
        let name = fake.company();
        create!(Organization {
            name: &name,
            slug: format!(
                "{}-{}",
                name.to_lowercase().replace(' ', "-"),
                laravel::str::random(4).to_lowercase()
            ),
            is_suspended: false,
        })
    }
}
