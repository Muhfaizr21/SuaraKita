use laravel::auth::{Access, policy};
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::Str;
use laravel::time::Timestamp;

use crate::models::{OrganizationMember, User};

#[model]
pub struct Election {
    pub id: i64,
    pub organization_id: i64,
    pub title: String,
    pub slug: String,
    pub description: Option<String>,
    #[default]
    pub status: String,
    #[default]
    pub hide_live_results: bool,
    #[default]
    pub allow_public_results: bool,
    pub starts_at: Timestamp,
    pub ends_at: Timestamp,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct Candidate {
    pub id: i64,
    pub election_id: i64,
    pub number: i32,
    pub name: String,
    pub tagline: Option<String>,
    pub vision_mission: Option<String>,
    pub photo_path: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

pub struct ElectionPolicy;

#[policy]
impl ElectionPolicy {
    pub async fn manage(user: &User, election: &Election) -> laravel::Result<Access> {
        if OrganizationMember::is_member(user.id, election.organization_id).await? {
            Ok(Access::allow())
        } else {
            Ok(Access::deny_as_not_found())
        }
    }
}

#[factory(Election)]
pub struct ElectionFactory;

impl ElectionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Election> {
        let title = format!("Pemilihan {}", fake.words(2));
        let now = laravel::now();
        let ends = now
            .checked_add(laravel::time::Span::new().hours(24))
            .unwrap_or_else(|_| now.clone());

        create!(Election {
            organization_id: 1_i64,
            title: &title,
            slug: format!("{}-{}", title.slug(), laravel::str::random(4).to_lowercase()),
            description: Some("Pemilihan resmi berbasis kode verifikasi email.".to_string()),
            status: "draft",
            hide_live_results: true,
            allow_public_results: true,
            starts_at: now,
            ends_at: ends,
        })
    }
}
