export type HeroStageId = 'preflight' | 'voting' | 'closed';

export interface FloatingAlert {
    id: string;
    side: 'left' | 'right';
    stage: HeroStageId;
    offsetClass: string;
    iconBg: string;
    iconText: string;
    title: string;
    subtitle: string;
}

export interface PhoneElectionRow {
    countdown: string;
    unit: string;
    code: string;
    status: string;
    statusColor: 'green' | 'red' | 'amber';
    route: string;
    startTag: string;
    endTag: string;
}

export interface HighlightPillar {
    quote: string;
    label: string;
    glowColor: string;
}

export interface ReviewCardItem {
    id: string;
    kind: 'social' | 'note' | 'case';
    column: 1 | 2 | 3;
    author: string;
    handle?: string;
    avatarInitials: string;
    avatarBg: string;
    date?: string;
    title?: string;
    body: string;
}

export const FLOATING_ALERTS: FloatingAlert[] = [
    // Left 5 scattered notifications
    {
        id: 'l1',
        side: 'left',
        stage: 'closed',
        offsetClass: 'translate-x-6',
        iconBg: 'bg-emerald-500/15 text-emerald-700',
        iconText: '✓',
        title: 'Pemilihan ditutup otomatis',
        subtitle: '17:00 WIB: hasil terkunci dan siap diunduh',
    },
    {
        id: 'l2',
        side: 'left',
        stage: 'voting',
        offsetClass: '-translate-x-4',
        iconBg: 'bg-sky-500/15 text-sky-600',
        iconText: '●',
        title: 'Bilik suara sedang dibuka',
        subtitle: 'Pemilih menukar token langsung dari inbox',
    },
    {
        id: 'l3',
        side: 'left',
        stage: 'preflight',
        offsetClass: 'translate-x-10',
        iconBg: 'bg-rose-600 text-white',
        iconText: '!',
        title: 'Token unik diterbitkan',
        subtitle: 'Satu email menerima satu kode acak CSPRNG',
    },
    {
        id: 'l4',
        side: 'left',
        stage: 'closed',
        offsetClass: '-translate-x-8',
        iconBg: 'bg-emerald-500 text-white',
        iconText: '✓',
        title: 'Rekapitulasi suara sah terkunci',
        subtitle: 'Perolehan suara kandidat siap dibuka serentak',
    },
    {
        id: 'l5',
        side: 'left',
        stage: 'closed',
        offsetClass: 'translate-x-8',
        iconBg: 'bg-amber-500/20 text-amber-700',
        iconText: '#',
        title: 'Laporan audit siap diekspor',
        subtitle: 'Unduh berita acara dalam format PDF atau CSV',
    },

    // Right 5 scattered notifications
    {
        id: 'r1',
        side: 'right',
        stage: 'voting',
        offsetClass: '-translate-x-6',
        iconBg: 'bg-amber-500/15 text-amber-700',
        iconText: '×',
        title: 'Percobaan suara ganda ditolak',
        subtitle: 'Token terpakai langsung diblokir di transaksi SQL',
    },
    {
        id: 'r2',
        side: 'right',
        stage: 'preflight',
        offsetClass: 'translate-x-4',
        iconBg: 'bg-[#08A85B] text-white',
        iconText: '✓',
        title: 'Daftar pemilih terverifikasi',
        subtitle: 'Email ganda otomatis disaring sebelum kirim',
    },
    {
        id: 'r3',
        side: 'right',
        stage: 'voting',
        offsetClass: '-translate-x-8',
        iconBg: 'bg-rose-500/15 text-rose-600',
        iconText: '▲',
        title: 'Hasil sementara disembunyikan',
        subtitle: 'Menjaga pilihan pemilih tetap netral sampai tutup',
    },
    {
        id: 'r4',
        side: 'right',
        stage: 'preflight',
        offsetClass: 'translate-x-6',
        iconBg: 'bg-[#F7BE00] text-black',
        iconText: '⏱',
        title: 'Jadwal bilik suara tersimpan',
        subtitle: 'Server membuka dan menutup akses tepat waktu',
    },
    {
        id: 'r5',
        side: 'right',
        stage: 'closed',
        offsetClass: '-translate-x-4',
        iconBg: 'bg-indigo-500/15 text-indigo-600',
        iconText: '■',
        title: 'Arsip pemilihan tersimpan',
        subtitle: 'Riwayat acara masuk ke SuaraKita Passport',
    },
];

export const PHONE_ROWS_BY_STAGE: Record<HeroStageId, PhoneElectionRow[]> = {
    preflight: [
        {
            countdown: '08:00',
            unit: 'JADWAL BUKA',
            code: 'SK-01',
            status: 'Token Siap',
            statusColor: 'green',
            route: 'Pemilihan Ketua BEM',
            startTag: 'EMAIL UNIK',
            endTag: 'HASH SHA-256',
        },
        {
            countdown: '13:00',
            unit: 'JADWAL BUKA',
            code: 'SK-02',
            status: 'Impor CSV',
            statusColor: 'amber',
            route: 'Penghargaan Karyawan',
            startTag: '1X PAKAI',
            endTag: 'TANPA AKUN',
        },
        {
            countdown: '15:30',
            unit: 'JADWAL BUKA',
            code: 'SK-03',
            status: 'Terjadwal',
            statusColor: 'green',
            route: 'Musyawarah Himpunan',
            startTag: 'BUKA AUTO',
            endTag: 'TUTUP AUTO',
        },
    ],
    voting: [
        {
            countdown: 'AKTIF',
            unit: 'BILIK BUKA',
            code: 'SK-01',
            status: 'Atomic Lock',
            statusColor: 'green',
            route: 'Pemilihan Ketua BEM',
            startTag: 'SUARA SAH',
            endTag: '0 DUPLIKAT',
        },
        {
            countdown: 'AKTIF',
            unit: 'BILIK BUKA',
            code: 'SK-02',
            status: 'Tersembunyi',
            statusColor: 'amber',
            route: 'Penghargaan Karyawan',
            startTag: 'NETRAL',
            endTag: 'RATE LIMIT',
        },
        {
            countdown: 'AKTIF',
            unit: 'BILIK BUKA',
            code: 'SK-03',
            status: 'Live Pantau',
            statusColor: 'green',
            route: 'Musyawarah Himpunan',
            startTag: 'AUDIT LOG',
            endTag: 'RAHASIA AMAN',
        },
    ],
    closed: [
        {
            countdown: 'TUTUP',
            unit: 'TERVERIFIKASI',
            code: 'SK-01',
            status: 'Hasil Resmi',
            statusColor: 'green',
            route: 'Pemilihan Ketua BEM',
            startTag: 'PDF SIAP',
            endTag: 'CSV SIAP',
        },
        {
            countdown: 'TUTUP',
            unit: 'TERVERIFIKASI',
            code: 'SK-02',
            status: 'Selesai',
            statusColor: 'green',
            route: 'Penghargaan Karyawan',
            startTag: 'TV MODE',
            endTag: 'ARSIP OK',
        },
        {
            countdown: 'TUTUP',
            unit: 'TERVERIFIKASI',
            code: 'SK-03',
            status: 'Selesai',
            statusColor: 'green',
            route: 'Musyawarah Himpunan',
            startTag: 'SAH',
            endTag: 'PASSPORT',
        },
    ],
};

export const HIGHLIGHT_PILLARS: HighlightPillar[] = [
    {
        quote: '“Satu email resmi menerima satu kode token acak yang langsung hangus setelah dipakai”',
        label: 'TOKEN EMAIL UNIK',
        glowColor: 'rgba(255, 255, 255, 0.14)',
    },
    {
        quote: '“Penukaran token dikunci dalam satu transaksi database agar klik ganda tidak pernah lolos”',
        label: 'ATOMIC LOCK',
        glowColor: 'rgba(201, 26, 26, 0.35)',
    },
    {
        quote: '“Pemilih tidak perlu repot mendaftar akun atau mengingat kata sandi baru”',
        label: 'TANPA REGISTER',
        glowColor: 'rgba(3, 42, 255, 0.35)',
    },
    {
        quote: '“Hasil sementara bisa disembunyikan panitia hingga waktu pemilihan ditutup server”',
        label: 'HASIL NETRAL',
        glowColor: 'rgba(10, 137, 53, 0.35)',
    },
    {
        quote: '“Status keikutsertaan dicatat rapi tanpa membocorkan kandidat yang dipilih peserta”',
        label: 'RAHASIA TERJAGA',
        glowColor: 'rgba(82, 0, 255, 0.35)',
    },
];

export const WORKSPACE_CHIPS = [
    'BEM',
    'KPU',
    'HIMA',
    'OSIS',
    'KOP',
    'AWARD',
    'SENAT',
    'LOMBA',
    'FORUM',
    'MUBES',
    'RAKOR',
    'RAPAT',
    'DIVISI',
    'UKM',
    'ALUMNI',
    'KOMUNITAS',
];

export const REVIEW_CARDS: ReviewCardItem[] = [
    {
        id: 'c1-1',
        kind: 'social',
        column: 1,
        author: 'Pemilihan Kampus',
        handle: 'BEM & Himpunan',
        avatarInitials: 'BK',
        avatarBg: 'bg-sky-600',
        body: 'Panitia mengimpor daftar email mahasiswa aktif, lalu sistem mengirim kode token unik ke inbox masing-masing. Tidak ada mahasiswa yang bisa memilih dua kali.',
    },
    {
        id: 'c1-2',
        kind: 'note',
        column: 1,
        author: 'Rapat Anggota',
        date: 'Skenario Koperasi',
        avatarInitials: 'RA',
        avatarBg: 'bg-violet-600',
        title: 'Kuorum terpantau tanpa membuka rahasia pilihan',
        body: 'Pengurus dan saksi rapat bisa melihat daftar anggota yang sudah menukarkan token untuk memastikan kuorum terpenuhi, sementara pilihan kandidat tetap terpisah dan terjaga kerahasiaannya.',
    },
    {
        id: 'c1-3',
        kind: 'case',
        column: 1,
        author: 'Contoh Alur Resmi',
        date: 'Verifikasi Server',
        avatarInitials: 'VS',
        avatarBg: 'bg-zinc-800',
        title: 'Penegakan Jadwal Otomatis',
        body: 'Saat waktu pemilihan berakhir pada jam yang ditetapkan, server langsung menutup bilik suara sehingga tidak ada suara susulan yang masuk di luar jadwal.',
    },

    {
        id: 'c2-1',
        kind: 'case',
        column: 2,
        author: 'Contoh Alur Kantor',
        date: 'Penghargaan Internal',
        avatarInitials: 'PK',
        avatarBg: 'bg-emerald-600',
        title: 'Best Employee Tanpa Ribet Akun',
        body: 'Karyawan tidak perlu membuat password baru di aplikasi luar. Mereka cukup membuka email kantor, menukar kode token, dan memilih kandidat favorit dalam hitungan detik.',
    },
    {
        id: 'c2-2',
        kind: 'social',
        column: 2,
        author: 'Penyelenggara Lomba',
        handle: 'Juara Favorit',
        avatarInitials: 'JL',
        avatarBg: 'bg-amber-600',
        body: 'Tampilkan grafik perolehan suara di layar proyektor acara saat sesi final berlangsung menggunakan TV Mode tanpa menampilkan identitas pemilih.',
    },
    {
        id: 'c2-3',
        kind: 'case',
        column: 2,
        author: 'Contoh Alur Keamanan',
        date: 'Hash & CSPRNG',
        avatarInitials: 'HK',
        avatarBg: 'bg-indigo-600',
        title: 'Kode Acak Tidak Bisa Ditebak',
        body: 'Setiap token dibuat menggunakan generator acak kriptografis (CSPRNG) dan disimpan sebagai hash di database, bukan teks polos.',
    },

    {
        id: 'c3-1',
        kind: 'social',
        column: 3,
        author: 'Kontrol Saksi',
        handle: 'Sembunyikan Hasil',
        avatarInitials: 'KS',
        avatarBg: 'bg-rose-600',
        body: 'Panitia bisa menyembunyikan perolehan suara sementara selama masa pemungutan suara agar tren awal tidak memengaruhi pemilih yang belum memilih.',
    },
    {
        id: 'c3-2',
        kind: 'note',
        column: 3,
        author: 'Tim Teknis',
        date: 'Transaksi Atomik',
        avatarInitials: 'TT',
        avatarBg: 'bg-teal-600',
        title: 'Mengapa transaksi atomik penting saat jam sibuk?',
        body: 'Ketika ratusan pemilih menekan tombol pilih secara bersamaan, penguncian baris di database memastikan satu token hanya dapat ditukar oleh tepat satu permintaan yang sah.',
    },
    {
        id: 'c3-3',
        kind: 'case',
        column: 3,
        author: 'Arsip Organisasi',
        date: 'Laporan Akhir',
        avatarInitials: 'AO',
        avatarBg: 'bg-blue-600',
        title: 'Rekapitulasi Siap Unduh',
        body: 'Begitu acara ditutup, panitia dapat mengekspor ringkasan perolehan suara ke format PDF dan CSV untuk berita acara dan arsip kepengurusan.',
    },
];

export const FOOTER_LINKS = {
    Produk: ['Harga', 'Passport', 'Token Email', 'Live Board', 'TV Mode'],
    Kegunaan: ['Pemilihan Kampus', 'Penghargaan Kantor', 'Juara Favorit Lomba', 'Rapat Anggota', 'Komunitas'],
    Keamanan: ['CSPRNG Token', 'SHA-256 Hash', 'Atomic Lock', 'Kontrol Jadwal', 'Audit Log'],
    Dukungan: ['Alur Panitia', 'Untuk Organisasi'],
};
