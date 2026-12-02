use laravel::db::{self, seeder};
use laravel::model::create;
use laravel::time::Span;

use crate::models::{Candidate, Election, Organization, OrganizationMember, User, VoterCode};
use crate::services::token_service::hash_voter_code;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let _admin = ensure_user("Super Admin SuaraKita", "admin@suarakita.id", true).await?;
    let owner = ensure_user("Adrian Pratama", "owner@bem-ui.ac.id", false).await?;
    let committee = ensure_user("Rina Kusuma", "panitia@bem-ui.ac.id", false).await?;

    let org = if let Some(existing) = Organization::query()
        .filter(Organization::slug.eq("bem-ui"))
        .first()
        .await?
    {
        existing
    } else {
        create!(Organization {
            name: "BEM Universitas Indonesia",
            slug: "bem-ui",
            is_suspended: false,
        })
        .await?
    };

    ensure_member(org.id, owner.id, "owner").await?;
    ensure_member(org.id, committee.id, "committee").await?;

    // Secondary isolated university organization (ITB) so UI vs ITB multi-tenancy is concrete
    let owner_itb = ensure_user("Fajar Nugraha", "owner@itb.ac.id", false).await?;
    let org_itb = if let Some(existing) = Organization::query()
        .filter(Organization::slug.eq("bem-itb"))
        .first()
        .await?
    {
        existing
    } else {
        create!(Organization {
            name: "KM Institut Teknologi Bandung",
            slug: "bem-itb",
            is_suspended: false,
        })
        .await?
    };
    ensure_member(org_itb.id, owner_itb.id, "owner").await?;

    let now = laravel::now();
    let active_start = now.checked_sub(Span::new().hours(2)).unwrap_or_else(|_| now.clone());
    let active_end = now.checked_add(Span::new().hours(24)).unwrap_or_else(|_| now.clone());

    let election_itb = if let Some(existing) = Election::query()
        .filter(Election::slug.eq("pemira-itb-2026"))
        .first()
        .await?
    {
        existing
    } else {
        create!(Election {
            organization_id: org_itb.id,
            title: "Pemira Presiden KM ITB 2026",
            slug: "pemira-itb-2026",
            description: Some("Pemilihan umum mahasiswa khusus ruang KM ITB 2026.".to_string()),
            status: "active",
            hide_live_results: false,
            allow_public_results: true,
            starts_at: active_start.clone(),
            ends_at: active_end.clone(),
        })
        .await?
    };

    ensure_candidate(
        election_itb.id,
        1,
        "Naufal Hakim",
        "Karya Teknologi untuk Negeri",
        "Menggerakkan kolaborasi himpunan berbasis riset terapan.",
    )
    .await?;
    ensure_candidate(
        election_itb.id,
        2,
        "Salsabila Zahra",
        "KM ITB Inklusif & Progresif",
        "Transparansi kaderisasi dan kesejahteraan mahasiswa Ganesha.",
    )
    .await?;
    ensure_voter_code(
        election_itb.id,
        "mahasiswa1@itb.ac.id",
        Some("VOTE-ITB1-2026"),
        "sent",
        false,
    )
    .await?;

    let election_active = if let Some(existing) = Election::query()
        .filter(Election::slug.eq("bem-ui-2026"))
        .first()
        .await?
    {
        existing
    } else {
        create!(Election {
            organization_id: org.id,
            title: "Pemilihan Ketua BEM 2026",
            slug: "bem-ui-2026",
            description: Some(
                "Pemilihan raya mahasiswa periode 2026 berbasis verifikasi kode unik email."
                    .to_string(),
            ),
            status: "active",
            hide_live_results: false,
            allow_public_results: true,
            starts_at: active_start,
            ends_at: active_end,
        })
        .await?
    };

    ensure_candidate(
        election_active.id,
        1,
        "Andini Putri & Raka Pratama",
        "Transparansi Anggaran & Layanan Digital",
        "Membangun sistem informasi kemahasiswaan terbuka dan kolaborasi riset lintas fakultas.",
    )
    .await?;
    ensure_candidate(
        election_active.id,
        2,
        "Bagas Wijaya & Nadia Larasati",
        "Advokasi Aktif & Inkubasi Karier",
        "Memperkuat pendampingan beasiswa, magang industri, serta ruang aspirasi terbuka.",
    )
    .await?;
    ensure_candidate(
        election_active.id,
        3,
        "Dimas Saputra & Citra Ayu",
        "Kampus Inklusif & Aksi Sosial",
        "Fokus pengabdian masyarakat, akses fasilitas difabel, dan kegiatan seni budaya.",
    )
    .await?;

    // Known demo voter code so Voter Booth (/vote/bem-ui-2026) can be tested immediately
    ensure_voter_code(
        election_active.id,
        "pemilih1@kampus.ac.id",
        Some("VOTE-DEMO-2026"),
        "sent",
        false,
    )
    .await?;
    ensure_voter_code(
        election_active.id,
        "pemilih2@kampus.ac.id",
        Some("VOTE-KMP2-2026"),
        "used",
        true,
    )
    .await?;
    ensure_voter_code(election_active.id, "pemilih3@kampus.ac.id", None, "pending", false).await?;

    let past_start = now.checked_sub(Span::new().hours(240)).unwrap_or_else(|_| now.clone());
    let past_end = now.checked_sub(Span::new().hours(216)).unwrap_or_else(|_| now.clone());
    let election_closed = if let Some(existing) = Election::query()
        .filter(Election::slug.eq("musyawarah-hima-2025"))
        .first()
        .await?
    {
        existing
    } else {
        create!(Election {
            organization_id: org.id,
            title: "Musyawarah Besar Himpunan 2025",
            slug: "musyawarah-hima-2025",
            description: Some("Pemilihan ketua himpunan jurusan periode sebelumnya.".to_string()),
            status: "closed",
            hide_live_results: false,
            allow_public_results: true,
            starts_at: past_start,
            ends_at: past_end.clone(),
        })
        .await?
    };

    ensure_candidate(
        election_closed.id,
        1,
        "Fajar Ramadhan",
        "Sinergi Akademik & Komunitas",
        "Meningkatkan kegiatan belajar bersama dan kompetisi teknologi.",
    )
    .await?;
    ensure_candidate(
        election_closed.id,
        2,
        "Siti Nurhaliza",
        "Pengembangan Minat & Bakat",
        "Memperluas jejaring alumni dan program mentoring.",
    )
    .await?;

    // Seed initial votes on closed election if none exist yet
    let vote_count = db::query!("SELECT COUNT(*)::bigint FROM votes WHERE election_id = {election_closed.id}")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    if vote_count == 0 {
        let cands = Candidate::query()
            .filter(Candidate::election_id.eq(election_closed.id))
            .order_by(Candidate::number.asc())
            .get()
            .await?;

        if let (Some(c1), Some(c2)) = (cands.first(), cands.get(1)) {
            for _ in 0..14 {
                let vote_ts = past_end.clone();
                db::query!("INSERT INTO votes (election_id, candidate_id, created_at) VALUES ({election_closed.id}, {c1.id}, {vote_ts})")
                    .insert()
                    .await?;
            }
            for _ in 0..9 {
                let vote_ts = past_end.clone();
                db::query!("INSERT INTO votes (election_id, candidate_id, created_at) VALUES ({election_closed.id}, {c2.id}, {vote_ts})")
                    .insert()
                    .await?;
            }
        }
    }

    Ok(())
}

async fn ensure_user(name: &str, email: &str, is_super_admin: bool) -> laravel::Result<User> {
    if let Some(user) = User::query().filter(User::email.eq(email)).first().await? {
        return Ok(user);
    }

    create!(User {
        name,
        email,
        email_verified_at: laravel::now(),
        password: "password",
        is_super_admin,
    })
    .await
}

async fn ensure_member(organization_id: i64, user_id: i64, role: &str) -> laravel::Result<()> {
    let existing = OrganizationMember::query()
        .filter(OrganizationMember::organization_id.eq(organization_id) & OrganizationMember::user_id.eq(user_id))
        .first()
        .await?;

    if existing.is_none() {
        create!(OrganizationMember {
            organization_id,
            user_id,
            role,
        })
        .await?;
    }

    Ok(())
}

async fn ensure_candidate(
    election_id: i64,
    number: i32,
    name: &str,
    tagline: &str,
    vision_mission: &str,
) -> laravel::Result<()> {
    let existing = Candidate::query()
        .filter(Candidate::election_id.eq(election_id) & Candidate::number.eq(number))
        .first()
        .await?;

    if existing.is_none() {
        create!(Candidate {
            election_id,
            number,
            name,
            tagline: Some(tagline.to_string()),
            vision_mission: Some(vision_mission.to_string()),
        })
        .await?;
    }

    Ok(())
}

async fn ensure_voter_code(
    election_id: i64,
    email: &str,
    plaintext: Option<&str>,
    status: &str,
    used: bool,
) -> laravel::Result<()> {
    let existing = VoterCode::query()
        .filter(VoterCode::election_id.eq(election_id) & VoterCode::email.eq(email))
        .first()
        .await?;

    if existing.is_none() {
        let now = laravel::now();
        let code_hash = plaintext.map(hash_voter_code);
        let sent_at = if plaintext.is_some() { Some(now.clone()) } else { None };
        let used_at = if used { Some(now) } else { None };

        create!(VoterCode {
            election_id,
            email,
            code_hash,
            status,
            sent_at,
            used_at,
        })
        .await?;
    }

    Ok(())
}
