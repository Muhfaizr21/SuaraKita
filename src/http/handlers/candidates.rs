use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Candidate, Election, ElectionPolicy, User};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreCandidateInput {
    #[validate(required, min_value(1), max_value(999))]
    number: i32,
    #[validate(required, min_length(2), max_length(120))]
    name: String,
    #[validate(max_length(200))]
    tagline: Option<String>,
    vision_mission: Option<String>,
}

pub async fn index(Authenticated(user): Authenticated<User>, election: Election) -> laravel::Result<Page> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let candidates = Candidate::query()
        .filter(Candidate::election_id.eq(election.id))
        .order_by(Candidate::number.asc())
        .get()
        .await?;

    Ok(inertia::render(
        "Elections/Candidates",
        props! {
            election => election,
            candidates => candidates,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    election: Election,
    Valid(form): Valid<StoreCandidateInput>,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    let exists = Candidate::query()
        .filter(Candidate::election_id.eq(election.id) & Candidate::number.eq(form.number))
        .count()
        .await?;
    if exists > 0 {
        invalid!(number => "Nomor urut kandidat sudah dipakai pada pemilihan ini.");
    }

    create!(Candidate {
        election_id: election.id,
        number: form.number,
        name: form.name.trim(),
        tagline: form.tagline,
        vision_mission: form.vision_mission,
    })
    .await?;

    Ok(Redirect::back().with("status", "Kandidat berhasil ditambahkan."))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    election: Election,
    candidate: Candidate,
) -> laravel::Result<Redirect> {
    user.authorize(ElectionPolicy::manage, &election).await?;

    if candidate.election_id != election.id {
        laravel::abort!(404);
    }

    if election.status != "draft" {
        return Ok(Redirect::back().with(
            "status",
            "Kandidat tidak dapat dihapus saat pemilihan sudah aktif atau selesai.",
        ));
    }

    candidate.delete().await?;
    Ok(Redirect::back().with("status", "Kandidat berhasil dihapus."))
}
