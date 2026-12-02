# Blueprint Sistem & Fitur SuaraKita (Spesifikasi Lengkap)

Dokumen ini adalah acuan teknis dan produk (**Single Source of Truth**) untuk membangun platform **SuaraKita** (aplikasi web pemungutan suara gratis berbasis kode unik email) di atas stack **Laravel for Rust + Inertia v3 (React + TypeScript + Tailwind CSS v4) + PostgreSQL**.

Seluruh fitur tersedia **100% gratis tanpa sistem pembayaran atau paket berbayar**. Seluruh aturan arsitektur, sinkronisasi backend-frontend, SOLID, dan keamanan tinggi mengikuti [AGENTS.md](file:///Users/muhfaiizr/Documents/04_Development%20%26%20Projects/Repos%20%26%20Apps/Web%20Project/votesaas/AGENTS.md).

---

## 1. Status Implementasi Saat Ini

| Komponen | Status | Lokasi File |
| :--- | :--- | :--- |
| Landing Page Publik (`/`) | **Selesai** | `resources/js/pages/Welcome.tsx`, `resources/js/components/landing/*` |
| Auth & Register Organisasi (`/login`, `/register`, `/demo-login`, `/logout`) | **Selesai** | `src/http/handlers/auth.rs`, `resources/js/pages/Auth/*` |
| Ruang Organisasi Terisolasi & Bilik Suara (`/vote`, `/ruang/{org_slug}`, `/vote/{slug}`) | **Selesai** | `src/http/handlers/voter_booth.rs`, `resources/js/pages/Voter/*` |
| Dashboard Super Admin, Panitia Owner & Anggota | **Selesai** | `src/http/handlers/admin.rs`, `src/http/handlers/dashboard.rs`, `resources/js/pages/*` |
| Pemilih & Partisipasi Gmail (`/voters`, `/elections/{id}/voters`, CSV Daftar Hadir) | **Selesai** | `src/http/handlers/voters.rs`, `src/mail.rs`, `resources/js/pages/Voters/Index.tsx` |
| Pemilihan, Kandidat, Rekapitulasi & Audit Log | **Selesai** | `src/http/handlers/elections.rs`, `candidates.rs`, `settings.rs`, `src/services/voting_service.rs` |

---

## 2. Peran Pengguna (Roles) & Isolasi Akses

| Role | Mekanisme Autentikasi | Ruang Lingkup Akses | Batasan Keamanan |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Akun `users.is_super_admin = true` (Session `HttpOnly`) | Mengelola seluruh organisasi terdaftar, memantau antrean email (`jobs`, `failed_jobs`), serta menonaktifkan akun penyalahguna spam. | Wajib middleware `AdminOnly`; dilarang mengakses atau mengubah isi surat suara (`votes`) acara milik organisasi. |
| **Panitia Owner** | Akun `users` dengan `organization_members.role = 'owner'` | Akses penuh atas organisasi miliknya: buat/ubah/tutup pemilihan, kelola kandidat, impor email pemilih, kirim kode ke email, lihat hasil, ekspor laporan, undang anggota panitia, dan ubah profil organisasi. | Terisolasi ketat oleh `organization_id` dari session/keanggotaan di server (`#[policy]`). Tidak pernah memercayai `organization_id` dari payload client. |
| **Panitia Anggota (Committee)** | Akun `users` dengan `organization_members.role = 'committee'` | Membuat/mengelola pemilihan, kandidat, impor pemilih, kirim kode email, memantau hasil & ekspor laporan. | Tidak bisa menghapus organisasi atau mencabut akses `owner`. |
| **Pemilih (Voter)** | **Tanpa akun / tanpa login** — menggunakan link publik `/vote/{slug}` + **Kode Unik Email** | Melihat informasi pemilihan publik, profil kandidat, memverifikasi kode unik dari email, dan mengirim tepat **1 suara sah**. | Kode dibuat dengan **CSPRNG**, disimpan sebagai **SHA-256 hash**, dilindungi **Rate Limiter**, dan ditukar dalam **1 transaksi SQL atomik** (`used_at IS NULL`). |

---

## 3. Spesifikasi Lengkap Menu Sidebar & Setiap Halaman

### 3.1 Sidebar Panitia (Dashboard Workspace)

Komponen layout bersama: `resources/js/layouts/DashboardLayout.tsx`
Props global Inertia (`HandleInertiaRequests::share`): `auth.user`, `auth.organization`, `auth.role`, `flash.status`, `flash.error`.

#### Menu 1: Dashboard (`/dashboard`)
- **Tujuan:** Pusat kendali ringkas bagi panitia saat pertama kali masuk.
- **Data yang Ditampilkan:**
  - Kartu status pemilihan aktif saat ini (judul, jadwal buka/tutup, jumlah undangan terkirim vs sudah memilih).
  - Daftar 5 pemilihan terbaru beserta status (`draft`, `active`, `closed`).
  - Aktivitas terbaru organisasi (5 baris terakhir dari `audit_logs`).
  - Pintasan cepat: tombol **Buat Pemilihan Baru** (`/elections/create`) dan **Lihat Riwayat Pemilihan** (`/history`).
- **Empty State:** Jika organisasi belum punya acara, tampilkan ajakan membuat pemilihan pertama dengan CTA langsung ke `/elections/create`.

#### Menu 2: Daftar Pemilihan (`/elections`)
- **Sub-halaman & Route:**
  - `GET /elections` — Daftar semua acara pemilihan milik organisasi (filter status: Semua, Draft, Aktif, Selesai; pencarian judul).
  - `GET /elections/create` — Form buat pemilihan baru.
  - `POST /elections` — Simpan pemilihan baru (`Valid<StoreElectionRequest>`).
  - `GET /elections/{id}` — Ringkasan detail pemilihan (progress bar partisipasi, checklist kesiapan sebelum aktif: minimal 2 kandidat + minimal 1 pemilih terdaftar).
  - `GET /elections/{id}/edit` & `PUT /elections/{id}` — Ubah pengaturan pemilihan (dikunci sebagian jika status sudah `active` dan sudah ada suara masuk).
  - `POST /elections/{id}/activate` — Mengubah status dari `draft` → `active` (validasi wajib punya minimal 2 kandidat dan `ends_at > starts_at`).
  - `POST /elections/{id}/close` — Menutup bilik suara lebih awal (`active` → `closed`), mencatat event ke `audit_logs`.
  - `POST /elections/{id}/toggle-visibility` — Mengubah flag `hide_live_results` (`true`/`false`) secara aman dengan audit log.
  - `DELETE /elections/{id}` — Hapus pemilihan (hanya diizinkan jika status masih `draft` dan belum memiliki `votes`).
- **Field & Validasi:**
  - `title` (string, 5–120 karakter), `slug` (unik global, lowercase alfanumerik + `-`, otomatis dibuat dari judul jika kosong), `description` (opsional, teks aman tanpa HTML mentah), `starts_at` (timestamp wajib), `ends_at` (timestamp wajib > `starts_at`), `hide_live_results` (boolean, default `true`), `allow_public_results` (boolean, default `true`).

#### Menu 3: Kandidat (`/elections/{id}/candidates`)
- **Sub-halaman & Route:**
  - `GET /elections/{id}/candidates` — Daftar kandidat terurut berdasarkan `number` (nomor urut).
  - `POST /elections/{id}/candidates` — Tambah kandidat baru.
  - `PUT /elections/{id}/candidates/{candidate_id}` — Ubah data kandidat.
  - `DELETE /elections/{id}/candidates/{candidate_id}` — Hapus kandidat (ditolak jika pemilihan sudah memiliki `votes`).
  - `POST /elections/{id}/candidates/reorder` — Ubah urutan nomor urut kandidat.
- **Field & Validasi:**
  - `number` (integer >= 1, unik per `election_id`), `name` (string, 2–100 karakter), `tagline` (opsional, maks 160 karakter), `vision_mission` (teks panjang opsional), `photo` (upload JPG/PNG/WebP maks 2 MB, disimpan dengan nama acak UUID di storage publik, dicek MIME type-nya).

#### Menu 4: Pemilih & Partisipasi Gmail (`/voters` & `/elections/{id}/voters`)
- **Sub-halaman & Route:**
  - `GET /voters` — Direktori partisipasi Gmail lintas acara milik organisasi tersebut: menampilkan **siapa saja pemilih yang sudah memilih (`Sudah Memilih`)**, alamat Gmail mereka, waktu kode dikirim (`sent_at`), dan jam memilih (`used_at`), dilengkapi filter acara & status serta pencarian Gmail.
  - `GET /elections/{id}/voters` — Tabel daftar email pemilih per acara beserta status kode (`pending`, `sent`, `used`, `bounced`), `sent_at`, `used_at`, filter status, dan pencarian Gmail.
  - `GET /elections/{id}/voters/export/csv` — Unduh **Daftar Hadir Pemilih CSV** (`Email Pemilih,Status Partisipasi,Waktu Kode Dikirim,Waktu Memilih`) dengan pencatatan audit (`voters.exported`).
  - `POST /elections/{id}/voters/import-text` — Tambah email dari textarea (dipisah baris baru, koma, atau titik koma).
  - `POST /elections/{id}/voters/send-codes` — Menerbitkan kode voting unik CSPRNG dan mengantrekan email undangan (`VoterCodeInvitation`) ke semua pemilih berstatus `pending` via queue worker.
  - `POST /elections/{id}/voters/{voter_id}/resend` — Mengirim ulang email dengan **kode baru** (merotasi `code_hash` lama agar kode lama hangus) khusus untuk pemilih yang belum memilih (`used_at IS NULL`).
  - `DELETE /elections/{id}/voters/{voter_id}` — Menghapus pemilih (hanya jika `used_at IS NULL`).
- **Aturan Ketat Kerahasiaan:**
  - Halaman ini **hanya** menampilkan apakah pemilih sudah memilih (`used_at != null`) beserta jam memilihnya untuk keperluan absensi, **tidak pernah** menampilkan kandidat mana yang dipilih.
  - Kode plaintext **tidak pernah** ditampilkan di dashboard panitia atau disimpan di database.

#### Ruang Pemilih Terisolasi (`/vote` & `/ruang/{org_slug}`)
- `GET /vote` berfungsi sebagai **gerbang pencarian ruang** tanpa memajang daftar acara milik organisasi lain.
- `GET /ruang/{org_slug}` (contoh `/ruang/bem-ui`, `/ruang/bem-itb`) hanya menampilkan acara milik organisasi tersebut sehingga peserta UI dan ITB memiliki ruang terpisah.

#### Menu 5: Hasil & Rekapitulasi (`/elections/{id}/results`)
- **Route:**
  - `GET /elections/{id}/results` — Halaman hasil resmi untuk panitia: grafik perolehan suara per kandidat, persentase suara, total suara sah, total pemilih terdaftar, dan persentase partisipasi.
  - `GET /elections/{id}/export/csv` — Unduh rekapitulasi CSV (metadata pemilihan, daftar kandidat, jumlah suara, persentase, timestamp ekspor).
  - `GET /elections/{id}/export/pdf` — Unduh Berita Acara PDF resmi yang memuat ringkasan hasil, waktu buka/tutup, total partisipasi, dan kolom tanda tangan panitia/saksi.
- **Aturan Visibilitas:**
  - Jika `hide_live_results = true` dan acara masih `active`, rute publik `/vote/{slug}/results` hanya menampilkan total partisipasi tanpa rincian perolehan tiap kandidat hingga acara ditutup.
  - Setiap ekspor laporan wajib dicatat ke `audit_logs` (`report.exported`).

#### Menu 6: Riwayat Pemilihan (`/history`)
- **Route:** `GET /history`
- **Fungsi:** Daftar seluruh pemilihan berstatus `closed` milik organisasi lintas periode, lengkap dengan pemenang perolehan suara terbanyak, persentase partisipasi akhir, dan tombol lihat hasil / unduh berita acara.

#### Menu 7: Log Aktivitas (`/audit-logs`)
- **Route:** `GET /audit-logs`
- **Fungsi:** Tabel read-only (immutable, tidak ada tombol edit/delete) yang mencatat aktivitas organisasi:
  - `election.created`, `election.activated`, `election.closed`, `election.visibility_toggled`
  - `voters.imported`, `codes.dispatched`, `code.resent`
  - `vote.recorded` (hanya mencatat `election_id`, timestamp, dan `ip_hash`, **tanpa** `candidate_id` dan **tanpa** `email`)
  - `vote.rejected_duplicate`, `vote.rejected_invalid_code`, `vote.rejected_outside_window`
  - `report.exported`

#### Menu 8: Pengaturan Organisasi (`/settings`)
- **Route:**
  - `GET /settings` & `PUT /settings/organization` — Ubah nama organisasi, slug, upload logo.
  - `POST /settings/members` & `DELETE /settings/members/{user_id}` — Undang/hapus anggota panitia (`owner` only).

---

### 3.2 Sidebar Khusus Super Admin (`/admin/*`)

| Menu | Route | Fungsi & Aksi |
| :--- | :--- | :--- |
| **Ringkasan Platform** | `/admin` | Total organisasi aktif, total pemilihan berjalan, status antrean email (`jobs` pending & `failed_jobs`). |
| **Daftar Organisasi** | `/admin/organizations` | Melihat semua organisasi terdaftar serta menonaktifkan organisasi jika terbukti melakukan penyalahgunaan/spam email. |
| **Monitor Antrean** | `/admin/jobs` | Melihat daftar pengiriman email yang gagal (`failed_jobs`), detail error SMTP, dan tombol retry job. |

---

## 4. Alur Eksekusi Teknis End-to-End

### Alur A: Registrasi & Login Panitia
1. User mengakses `GET /register` → mengisi `name`, `email`, `password`, `password_confirmation`, `organization_name`.
2. Handler `auth::register` memvalidasi lewat `Valid<RegisterRequest>`, lalu di dalam `DB::transaction`:
   - Buat baris di `users` (`password` di-hash via `bcrypt`).
   - Buat baris di `organizations` (`slug` unik).
   - Buat baris di `organization_members` (`role = 'owner'`).
3. Login otomatis ke session → redirect ke `/dashboard`.
4. Untuk login (`POST /login`), verifikasi email & password dengan constant-time check, terapkan rate limiter (maks 5 gagal / menit per IP+email), regenerate session ID, lalu redirect ke `/dashboard`.

### Alur B: Impor Email & Pengiriman Kode ke Email Pemilih
1. Panitia mengunggah CSV atau paste email di `/elections/{id}/voters`.
2. Backend mem-parsing baris, menormalisasi `trim().to_lowercase()`, membuang baris kosong/format invalid (mengembalikan ringkasan: `berhasil: X`, `duplikat_dilewati: Y`, `format_tidak_valid: Z`).
3. Simpan baris awal ke `voter_codes` dengan `code_hash = NULL`, `sent_at = NULL`.
4. Ketika panitia menekan **Kirim Kode ke Email**, backend men-dispatch `SendVoterCodeJob { voter_code_id }` untuk setiap baris yang `sent_at IS NULL` (seluruh fitur pengiriman massal tersedia gratis untuk semua organisasi).
5. Di dalam `SendVoterCodeJob`:
   - Generate 16-byte random code via CSPRNG → format kode mudah dibaca misal `VOTE-XXXX-XXXX` (huruf kapital & angka tanpa karakter ambigu `0/O/I/1`).
   - Hitung `SHA-256(pepper + plaintext_code)` → simpan ke `voter_codes.code_hash` dan isi `sent_at = NOW()`.
   - Kirim email HTML & teks polos via Mailer berisi: nama pemilihan, jadwal buka–tutup, tombol link `/vote/{slug}`, dan kode voting pribadi.
   - Jangan pernah log `plaintext_code`.

### Alur C: Bilik Suara Publik (`/vote/{slug}`) & Penguncian Atomik
1. Pemilih membuka link `/vote/{slug}` dari email (tanpa login).
2. Backend mengecek status dan jadwal pemilihan:
   - `draft`: tampilkan "Pemilihan belum dibuka oleh panitia."
   - `active` tapi `now < starts_at`: tampilkan halaman tunggu dengan jadwal buka (`starts_at`).
   - `closed` atau `now > ends_at`: tampilkan halaman "Pemungutan suara telah ditutup" (+ tautan ke `/vote/{slug}/results` jika diizinkan).
   - `active` dan `starts_at <= now <= ends_at`: tampilkan form input kode + daftar kandidat.
3. Pemilih memverifikasi kode (`POST /vote/{slug}/verify-code`) atau langsung mengirim pilihan (`POST /vote/{slug}`):
   - Dibatasi rate limiter ketat (maks 10 percobaan per menit per IP).
   - Validasi input `Valid<CastVoteRequest>` (`code: String`, `candidate_id: i64`).
   - Pastikan `candidate_id` benar-benar milik `election_id` tersebut.
   - Jalankan **transaksi atomik**:
     1. Lock & cek `elections` masih `active` dan `starts_at <= NOW() <= ends_at`.
     2. Jalankan `UPDATE voter_codes SET used_at = NOW() WHERE election_id = $1 AND code_hash = $2 AND used_at IS NULL RETURNING id`.
     3. Jika 0 baris ter-update → cek apakah kode ada (jika sudah terpakai → catat `vote.rejected_duplicate` ke `audit_logs` & kembalikan error 422 "Kode ini sudah pernah digunakan"; jika tidak ada → catat `vote.rejected_invalid_code` & kembalikan error 422 "Kode tidak valid").
     4. Jika 1 baris ter-update → `INSERT INTO votes (election_id, candidate_id, created_at) VALUES ($1, $2, NOW())`.
     5. `INSERT INTO audit_logs (..., action = 'vote.recorded', ip_hash = sha256(ip), metadata = '{}')`.
     6. Commit transaksi.
4. Redirect ke halaman konfirmasi `/vote/{slug}/receipt` dengan pesan sukses (tanpa menampilkan pilihan kandidat di URL).

---

## 5. Rancangan Skema Database PostgreSQL Lengkap

1. **`users`** (migrasi tambahan): tambah `is_super_admin BOOLEAN NOT NULL DEFAULT FALSE`.
2. **`organizations`**: `id`, `name`, `slug` (unique), `logo_path`, `is_suspended BOOLEAN NOT NULL DEFAULT FALSE`, `created_at`, `updated_at`.
3. **`organization_members`**: `id`, `organization_id` (FK), `user_id` (FK), `role` (`owner` | `committee`), `created_at`, `updated_at` — UNIQUE `(organization_id, user_id)`.
4. **`elections`**: `id`, `organization_id` (FK), `title`, `slug` (unique), `description`, `status` (`draft` | `active` | `closed`), `hide_live_results` (bool), `allow_public_results` (bool), `starts_at`, `ends_at`, `created_at`, `updated_at` — INDEX `(organization_id, status)`.
5. **`candidates`**: `id`, `election_id` (FK), `number`, `name`, `tagline`, `vision_mission`, `photo_path`, `created_at`, `updated_at` — UNIQUE `(election_id, number)`.
6. **`voter_codes`**: `id`, `election_id` (FK), `email`, `code_hash`, `status` (`pending` | `sent` | `used` | `failed`), `last_error`, `sent_at`, `used_at`, `created_at`, `updated_at` — UNIQUE `(election_id, email)` & UNIQUE `(election_id, code_hash)`.
7. **`votes`**: `id`, `election_id` (FK), `candidate_id` (FK), `created_at` — INDEX `(election_id, candidate_id)`. *(Tidak menyimpan `voter_code_id` atau `email` demi rahasia surat suara).*
8. **`audit_logs`**: `id`, `organization_id` (FK nullable), `election_id` (FK nullable), `actor_user_id` (FK nullable), `action`, `ip_hash`, `metadata` (JSONB), `created_at` — INDEX `(organization_id, created_at DESC)`.

---

## 6. Rencana Eksekusi Bertahap (20 Fase Rinci)

Setiap fase harus melewati `cargo clippy --all-targets`, `cargo test`, `npm run types:check`, dan `npm run check`.

### Tahap I: Fondasi Auth, Organisasi & Layout Sidebar
- **Fase 1:** Migrasi `add_is_super_admin_to_users`, `create_organizations_table`, `create_organization_members_table` + Model `Organization` & `OrganizationMember` + Factory.
- **Fase 2:** Backend Auth lengkap (`POST /login`, `GET /register`, `POST /register`, `POST /logout`, `GET /forgot-password`, `POST /forgot-password`) dengan rate limiting & pembuatan organisasi otomatis saat registrasi.
- **Fase 3:** Middleware `HandleInertiaRequests` mengirim shared props (`auth.user`, `auth.organization`, `auth.role`, `flash`), plus halaman React `Auth/Register.tsx` serasi dengan `Auth/Login.tsx`.
- **Fase 4:** Komponen `DashboardLayout.tsx` (Sidebar responsif desktop + drawer mobile sesuai 8 menu panitia di Bab 3) & halaman awal `Dashboard/Index.tsx` (`GET /dashboard`).
- **Fase 5:** Feature test lengkap untuk Register, Login, Logout, Rate Limit Login, dan proteksi rute tamu (`tests/auth.rs`).

### Tahap II: Manajemen Pemilihan & Kandidat
- **Fase 6:** Migrasi `create_elections_table` & `create_candidates_table` + Model, Factory, dan `#[policy]` isolasi `organization_id`.
- **Fase 7:** Backend CRUD `elections` (`index`, `create`, `store`, `show`, `edit`, `update`, `destroy`) + aksi `activate`, `close`, `toggle-visibility` dengan validasi `Valid<T>`.
- **Fase 8:** Frontend Inertia halaman `Elections/Index.tsx`, `Elections/Create.tsx`, `Elections/Show.tsx`, `Elections/Edit.tsx` lengkap dengan validasi tanggal dan empty/loading/error state.
- **Fase 9:** Backend CRUD `candidates` + upload & validasi MIME foto kandidat + Frontend `Candidates/Index.tsx`.
- **Fase 10:** Feature test isolasi antar-organisasi pada `elections` & `candidates` (`tests/elections.rs`).

### Tahap III: Daftar Pemilih, Kode CSPRNG & Mail Queue
- **Fase 11:** Migrasi `create_voter_codes_table` & `create_audit_logs_table` + Service generator kode CSPRNG + SHA-256 hash.
- **Fase 12:** Backend impor daftar email (input teks & upload CSV dengan deduplikasi + pembatasan spam upload) & penghapusan pemilih yang belum memilih.
- **Fase 13:** Implementasi `SendVoterCodeJob` (queue worker), Mailable HTML/Text undangan pemilihan, aksi `send-codes` dan `resend` (rotasi kode lama).
- **Fase 14:** Frontend halaman `Voters/Index.tsx` + Feature test `mail::fake` & `queue::fake` (`tests/voters.rs`).

### Tahap IV: Bilik Suara Publik & Atomic Voting
- **Fase 15:** Backend bilik suara publik (`GET /vote/{slug}`, `POST /vote/{slug}/verify-code`, `POST /vote/{slug}`, `GET /vote/{slug}/receipt`) + Rate Limiter + validasi jadwal & kepemilikan `candidate_id`.
- **Fase 16:** Migrasi `create_votes_table`, transaksi atomik SQL `UPDATE voter_codes ... WHERE used_at IS NULL`, pencatatan `votes` tanpa `voter_code_id`, dan pencatatan `audit_logs`.
- **Fase 17:** Frontend bilik suara publik (`Public/VoteBooth.tsx`, `Public/VoteClosed.tsx`, `Public/VoteReceipt.tsx`) yang ringan dan mobile-friendly.
- **Fase 18:** Feature test concurrency / double-voting prevention, kode kadaluarsa/salah, dan pemilihan di luar jadwal (`tests/voting.rs`).

### Tahap V: Hasil, Ekspor Laporan, Riwayat, Pengaturan & Super Admin
- **Fase 19:** Halaman hasil panitia (`Elections/Results.tsx`), rute hasil publik (`/vote/{slug}/results` menghormati `hide_live_results`), **Riwayat Pemilihan** (`History/Index.tsx`), dan **Log Aktivitas** (`AuditLogs/Index.tsx`).
- **Fase 20:** Ekspor laporan resmi CSV & Berita Acara PDF (`Elections/Export`), Pengaturan Organisasi & Anggota Tim (`Settings/Index.tsx`), serta Panel **Super Admin** (`/admin/*`: Daftar Organisasi & Monitor Antrean) lengkap dengan test (`tests/admin_and_reports.rs`).

---

## 7. Checklist Kualitas Sebelum Rilis 100%

- [ ] Seluruh query database di handler/action ter-scope oleh `organization_id` milik user yang terautentikasi (`#[policy]`).
- [ ] Tidak ada `unwrap()` / `expect()` di jalur request HTTP.
- [ ] Kode pemilih plaintext tidak pernah masuk database, Inertia props, API response, maupun log.
- [ ] Pengiriman suara ganda secara bersamaan (parallel requests dengan kode sama) terbukti ditolak oleh test otomatis.
- [ ] `cargo clippy --all-targets`, `cargo test`, `npm run types:check`, `npm run check`, dan `npm run build` semuanya lulus tanpa warning atau error.
