# SuaraKita

**SuaraKita** adalah platform **voting digital 100% gratis** berbasis kode unik email untuk organisasi, kampus, komunitas, dan perusahaan. Setiap organisasi memiliki ruang kerja panitia dan portal ruang pemilihnya masing-masing secara terisolasi, aman, cepat, dan transparan — tanpa sistem berbayar atau langganan.

> Dokumentasi alur teknis & spesifikasi lengkap tersedia di [fitur.md](fitur.md).

---

## Fitur Utama

- **Isolasi Ruang Organisasi (`UI` vs `ITB` Tanpa Kebocoran)** — Setiap organisasi memiliki workspace panitia yang dijaga `#[policy]` server-side (`404` untuk akses lintas organisasi) dan ruang pemilih publik tersendiri (`/ruang/{org_slug}`).
- **Gerbang Pemilih Privat (`/vote`)** — Halaman `/vote` tidak memajang direktori acara organisasi lain; pemilih masuk langsung lewat slug ruang organisasinya (`/ruang/bem-ui`, `/ruang/bem-itb`) atau tautan bilik suara resmi.
- **Kode Voting CSPRNG & Antrean Email** — Panitia mengimpor daftar email/Gmail peserta; sistem men-generate kode unik sekali pakai (`VOTE-XXXX-XXXX`), menyimpan hash SHA-256 + `APP_KEY` pepper, lalu mengantrekan email undangan HTML (`VoterCodeInvitation`).
- **Transaksi Atomik Anti Double-Voting** — Verifikasi kode dan pencatatan suara dieksekusi dalam satu transaksi PostgreSQL atomik (`WHERE used_at IS NULL`), dilindungi *rate limiter*.
- **Daftar Pemilih & Partisipasi Gmail (`/voters`)** — Panitia dapat memantau siapa saja yang sudah menggunakan hak suaranya (`Gmail` + `used_at`) beserta ekspor CSV daftar hadir, **tanpa** menautkan pilihan kandidat (*ballot secrecy* tetap terjaga).
- **Rekapitulasi, Kontrol Visibilitas & Ekspor CSV** — Grafik perolehan suara langsung, opsi menyembunyikan hasil sementara hingga pemilihan selesai, ekspor Berita Acara CSV, arsip riwayat, serta audit log dengan IP ter-hash.

---

## Pembagian 4 Role & Rute Utama

| Role | Akses Masuk | Rute Utama | Wewenang |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Sesi login (`is_super_admin = true`) | `/admin`, `/admin/organizations`, `/admin/jobs` | Overview platform, moderasi/tangguhkan organisasi penyalahguna spam, monitor antrean email & `failed_jobs` |
| **Panitia Owner** | Sesi login (`role = owner`) | `/dashboard`, `/elections*`, `/voters`, `/history`, `/audit-logs`, `/settings` | Akses penuh acara pemilihan, kandidat, impor & kirim kode Gmail, hasil, ekspor CSV, serta profil & anggota tim organisasi |
| **Panitia Anggota** | Sesi login (`role = committee`) | `/committee`, `/elections*`, `/voters`, `/history`, `/audit-logs` | Operasional acara, kandidat, impor & kirim kode Gmail, hasil & ekspor (tanpa akses `/settings` Owner) |
| **Pemilih (Tanpa Akun)** | Kode unik email | `/vote`, `/ruang/{org_slug}`, `/vote/{slug}`, `/vote/{slug}/results` | Memilih kandidat secara anonim di ruang organisasinya menggunakan 1 kode unik sekali pakai |

---

## Tech Stack

- **Backend:** [Laravel for Rust](https://laravel.com/rust) (`laravel-rust` 0.1) — Tokio + Axum
- **Frontend:** [Inertia.js v3](https://inertiajs.com/) + React 19 + TypeScript + Tailwind CSS v4
- **Database & Queue:** PostgreSQL (`sqlx` / ORM + Database Sessions + Database Queue)
- **Mailer:** `laravel::mail` (`log` untuk lokal, `resend` / `ses` untuk produksi)
- **Build & Tooling:** Vite Plus (`vp`), `tsc`, Cargo, Laravel CLI

---

## Prasyarat

Pastikan perangkat Anda sudah terpasang:

- **Rust & Cargo** (`rustc >= 1.99`)
- **Node.js** (`>= 22`)
- **PostgreSQL** (berjalan aktif di lokal / server)
- **Laravel CLI** (`curl -fsSL https://laravel.com/install.sh | sh`) — atau gunakan `cargo run -- <perintah>`

---

## Instalasi & Menjalankan Secara Lokal

1. **Clone repository**
   ```bash
   git clone https://github.com/Muhfaizr21/SuaraKita.git
   cd SuaraKita
   ```

2. **Siapkan environment**
   ```bash
   cp .env.example .env
   ```
   Sesuaikan `DATABASE_URL`, `APP_KEY`, dan konfigurasi mail (`MAIL_MAILER=log` untuk lokal atau `resend` untuk produksi) di `.env`.

3. **Install dependencies**
   ```bash
   npm install
   cargo build
   ```

4. **Jalankan migrasi & seeder demo**
   ```bash
   laravel migrate
   laravel db:seed
   ```
   *(Atau via Cargo: `cargo run -- migrate && cargo run -- db:seed`)*

5. **Jalankan development server**
   ```bash
   laravel dev
   ```
   *(Atau jalankan server Rust, queue worker, dan Vite sekaligus dengan `npm run dev`)*

---

## Data Demo Seeder (`APP_ENV=local`)

Setelah menjalankan `laravel db:seed`, Anda dapat langsung menguji seluruh 4 role melalui tombol cepat di `/login` atau kredensial berikut (kata sandi semua akun demo: `password`):

- **Super Admin:** `admin@suarakita.id` → `/admin`
- **Panitia Owner (BEM UI):** `owner@bem-ui.ac.id` → `/dashboard` (Ruang pemilih: `/ruang/bem-ui`)
- **Panitia Anggota (BEM UI):** `panitia@bem-ui.ac.id` → `/committee`
- **Panitia Owner (KM ITB):** `owner@itb.ac.id` → `/dashboard` (Ruang pemilih: `/ruang/bem-itb`)
- **Bilik Suara Pemilih Demo:**
  - Ruang UI (`/vote/bem-ui-2026`): kode **`VOTE-DEMO-2026`**
  - Ruang ITB (`/vote/pemira-itb-2026`): kode **`VOTE-ITB1-2026`**

---

## Perintah Pengembangan & Verifikasi

| Perintah | Kegunaan |
| :--- | :--- |
| `laravel dev` / `npm run dev` | Menjalankan Rust server, queue worker, dan Vite HMR bersamaan |
| `laravel route:list` | Melihat seluruh rute web dan handler terdaftar |
| `laravel migrate` | Menjalankan migrasi database PostgreSQL |
| `laravel db:seed` | Mengisi data awal 4 role dan dua ruang kampus (`bem-ui` & `bem-itb`) |
| `cargo fmt` | Memformat kode Rust |
| `cargo clippy --all-targets` | Linting menyeluruh kode Rust & tes |
| `cargo test` | Menjalankan feature & integration tests (`tests/*.rs`) |
| `npm run types:check` | Type-checking TypeScript (`tsc --noEmit`) |
| `npm run check` | Formatting & lint check frontend via Vite Plus |
| `npm run build` | Build aset frontend produksi ke `public/build/` |

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](LICENSE.md).
