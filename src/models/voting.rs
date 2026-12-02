use laravel::db::FromRow;
use laravel::model::model;
use laravel::time::Timestamp;
use serde::Serialize;

#[model]
pub struct VoterCode {
    pub id: i64,
    pub election_id: i64,
    pub email: String,
    #[serde(skip)]
    pub code_hash: Option<String>,
    #[default]
    pub status: String,
    pub last_error: Option<String>,
    pub sent_at: Option<Timestamp>,
    pub used_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[derive(Debug, Clone, Serialize, FromRow)]
pub struct AuditLog {
    pub id: i64,
    pub organization_id: Option<i64>,
    pub election_id: Option<i64>,
    pub actor_user_id: Option<i64>,
    pub action: String,
    pub ip_hash: Option<String>,
    pub metadata: String,
    pub created_at: Timestamp,
}
