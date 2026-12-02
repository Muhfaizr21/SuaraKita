# SuaraKita

**SuaraKita** adalah platform **Vote SaaS** modern untuk penyelenggaraan pemilihan, acara, dan kompetisi (seperti pemilihan organisasi/kampus, penghargaan *Best Employee*, hingga *Juara Favorit* lomba) dengan sistem verifikasi **token unik berbasis email** yang aman, cepat, dan transparan.

---

## Fitur Utama (Planned & Core)

- **Multi-Tenant Organization / Workspace** — Setiap panitia atau organisasi memiliki ruang kerja, pengaturan kampanye, dan branding masing-masing.
- **Event & Candidate Management** — Kelola daftar pemilihan, jadwal buka/tutup otomatis, serta profil kandidat lengkap dengan foto dan deskripsi.
- **Email Token Verification** — Panitia mengimpor/memasukkan daftar email pemilih; sistem men-generate kode token unik dan mengirimkannya ke masing-masing email (`1 email = 1 token = 1 suara`).
- **Real-Time Results & Visibility Control** — Pantau perolehan suara secara langsung, atau sembunyikan hasil sementara hingga periode voting berakhir.
- **Public Voting Page** — Halaman voting ringan, responsif, dan ramah perangkat seluler.
- **Audit & Export** — Pencatatan waktu & status penggunaan token serta ekspor laporan hasil pemilihan.

---

## Tech Stack

- **Backend:** [Laravel for Rust](https://laravel.com/rust) (`laravel-rust`) — Tokio + Axum
- **Frontend:** [Inertia.js](https://inertiajs.com/) + React + TypeScript + Tailwind CSS
- **Build Tool:** Vite
- **Toolchain:** Rust & Cargo, Node.js, Laravel CLI

---

## Prasyarat

Pastikan perangkat Anda sudah terpasang:

- **Rust & Cargo** (`rustc >= 1.99`)
- **Node.js** (`>= 20`)
- **Laravel CLI** (`curl -fsSL https://laravel.com/install.sh | sh`)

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
   Sesuaikan konfigurasi database dan mail server pada file `.env`.

3. **Install dependencies**
   ```bash
   npm install
   cargo build
   ```

4. **Jalankan migrasi database**
   ```bash
   laravel migrate
   ```

5. **Jalankan development server**
   ```bash
   laravel dev
   ```

---

## Perintah Penting

| Perintah | Kegunaan |
| :--- | :--- |
| `laravel dev` | Menjalankan Rust server, queue worker, dan Vite secara bersamaan |
| `laravel migrate` | Menjalankan migrasi database |
| `cargo test` | Menjalankan test suite Rust |
| `cargo clippy --all-targets` | Linting kode Rust |
| `npm run types:check` | Type-checking TypeScript |
| `npm run build` | Build aset frontend untuk production |

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](LICENSE.md).
