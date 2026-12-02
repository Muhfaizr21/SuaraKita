import { HIGHLIGHT_PILLARS } from './data';

export function DarkBentoSection() {
    return (
        <div className="bg-[#05010d] text-white">
            {/* Dark 5-Card Highlights Row */}
            <section className="overflow-hidden px-4 pt-28 pb-16 sm:px-6">
                <div className="mx-auto flex max-w-[1260px] flex-wrap items-stretch justify-center gap-4 lg:flex-nowrap">
                    {HIGHLIGHT_PILLARS.map((item) => (
                        <div
                            key={item.label}
                            className="group relative flex h-[164px] w-full flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.08] bg-white/[0.05] p-5 transition duration-300 hover:-translate-y-1 sm:w-[243px]"
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                                style={{
                                    background: `radial-gradient(circle at 50% 100%, ${item.glowColor} 0%, transparent 75%)`,
                                }}
                            />
                            <p className="relative z-10 font-serif text-[16px] leading-[1.28] italic text-white/95">
                                {item.quote}
                            </p>
                            <div className="relative z-10 flex items-center justify-between">
                                <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-white/55 uppercase">
                                    {item.label}
                                </span>
                                <span className="flex size-6 items-center justify-center rounded-full bg-white/10 font-mono text-[10px] text-white/75">
                                    ✓
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Dark Bento Feature Section */}
            <section id="keamanan" className="scroll-mt-24 px-4 pt-16 pb-36 sm:px-6">
                <div className="mx-auto max-w-[1000px]">
                    <div className="max-w-[740px] text-left">
                        <h2 className="text-[34px] leading-[1.05] font-bold tracking-[-0.025em] text-white sm:text-[52px]">
                            Semua yang panitia butuhkan untuk menjaga integritas pemilihan.
                        </h2>
                        <p className="mt-5 text-[16.5px] leading-[1.55] text-white/70 sm:text-[18px]">
                            Polling tautan bebas mudah dimanipulasi dengan mode penyamaran atau email palsu. SuaraKita
                            menutup dua celah utama kecurangan voting sejak awal: verifikasi token per email dan
                            penguncian transaksi database.
                        </p>
                    </div>

                    {/* Wide Hero Bento Card */}
                    <div className="mt-16 grid items-center gap-8 overflow-hidden rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-7 sm:p-10 lg:grid-cols-12">
                        <div className="lg:col-span-6">
                            <h3 className="text-[26px] leading-[1.12] font-bold tracking-[-0.02em] text-white sm:text-[34px]">
                                Token sekali pakai dengan kunci transaksi atomik.
                            </h3>
                            <p className="mt-4 text-[15.5px] leading-[1.6] text-white/70">
                                Setiap peserta menerima kode unik di inbox mereka. Database hanya menyimpan hash token,
                                dan ketika pemilih mengirim suara, penukaran token serta pencatatan suara berjalan dalam
                                satu transaksi SQL yang tidak bisa diduplikasi.
                            </p>
                        </div>

                        <div className="flex justify-center lg:col-span-6 lg:justify-end">
                            <div className="w-full max-w-[340px] rounded-t-[36px] border-x-[6px] border-t-[6px] border-[#232329] bg-[#0b0b12] p-5 pb-6 shadow-2xl">
                                <div className="mx-auto mb-4 h-4 w-20 rounded-full bg-black" />
                                <div className="flex items-center justify-between font-mono text-[11px] text-white/60">
                                    <span>ATOMIC LOCK</span>
                                    <span className="text-[#08A85B]">TERLINDUNGI</span>
                                </div>
                                <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 font-mono text-xs">
                                    <div className="text-white/50">Hash Token</div>
                                    <div className="mt-0.5 truncate text-[#34d399]">sha256:9f84c2e1...40b8</div>
                                    <div className="mt-3 rounded-xl bg-[#08A85B]/15 p-2.5 text-[11px] text-emerald-300">
                                        UPDATE voter_tokens SET used_at = NOW() WHERE used_at IS NULL
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2x2 Bento Grid */}
                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                        {/* Card 1 */}
                        <div className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-7 sm:p-8">
                            <div>
                                <p className="text-[16px] leading-[1.55] text-white/70">
                                    <strong className="font-bold text-white">Cegah suara ganda sebelum terjadi.</strong>{' '}
                                    Tautan bebas tanpa verifikasi mudah diisi berulang kali. SuaraKita mengikat satu
                                    alamat email dengan satu kode acak CSPRNG yang langsung hangus begitu dipakai.
                                </p>
                            </div>

                            <div className="mt-8 rounded-2xl border border-white/10 bg-black/50 p-4">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-white">Contoh: pemilih@organisasi.id</span>
                                    <span className="rounded-full bg-[#08A85B]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#34d399]">
                                        1X PAKAI
                                    </span>
                                </div>
                                <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                                    <div className="rounded-lg bg-white/5 py-2">
                                        <div className="text-white/50">DIKIRIM</div>
                                        <div className="mt-0.5 text-white">Email</div>
                                    </div>
                                    <div className="rounded-lg bg-white/5 py-2">
                                        <div className="text-white/50">DIPAKAI</div>
                                        <div className="mt-0.5 text-[#34d399]">1 Suara</div>
                                    </div>
                                    <div className="rounded-lg bg-white/5 py-2">
                                        <div className="text-white/50">ULANG</div>
                                        <div className="mt-0.5 text-rose-400">Ditolak</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Card 2 */}
                        <div className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-7 sm:p-8">
                            <div>
                                <p className="text-[16px] leading-[1.55] text-white/70">
                                    <strong className="font-bold text-white">Perlindungan tebak kode dan spam.</strong>{' '}
                                    Percobaan memasukkan token secara acak terus-menerus ditahan oleh rate limiter agar
                                    halaman bilik suara tetap aman dan responsif.
                                </p>
                            </div>

                            <div className="mt-8 rounded-2xl border border-amber-500/30 bg-[#1a1306] p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-amber-400">Proteksi Bilik Suara</span>
                                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                                        Rate Limit
                                    </span>
                                </div>
                                <div className="mt-1.5 text-sm font-bold text-white">
                                    Permintaan Berulang Ditahan Otomatis
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-white/75">
                                    Percobaan kode tidak valid yang berulang dibatasi sementara tanpa mengganggu peserta
                                    yang memiliki token resmi.
                                </p>
                            </div>
                        </div>

                        {/* Card 3 */}
                        <div className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-7 sm:p-8">
                            <div>
                                <p className="text-[16px] leading-[1.55] text-white/70">
                                    <strong className="font-bold text-white">
                                        Buka dan tutup otomatis sesuai jadwal.
                                    </strong>{' '}
                                    Panitia cukup menentukan waktu mulai dan selesai. Server menolak surat suara sebelum
                                    jam buka maupun setelah masa pemilihan berakhir.
                                </p>
                            </div>

                            <div className="relative mx-auto mt-8 flex size-[210px] items-center justify-center">
                                <div className="absolute inset-0 rounded-full border border-white/10" />
                                <div className="absolute inset-6 rounded-full border border-white/15" />
                                <div className="absolute inset-12 rounded-full border border-[#08A85B]/40" />
                                <span className="absolute top-2 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-[#08A85B]" />
                                <span className="absolute top-1/2 right-5 size-2 rounded-full bg-sky-400" />
                                <span className="absolute bottom-7 left-7 size-2 rounded-full bg-[#F7BE00]" />
                                <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-4 py-3 text-black shadow-lg">
                                    <span className="font-mono text-[10px] font-bold text-[#595959]">
                                        JADWAL SERVER
                                    </span>
                                    <span className="font-mono text-xs font-extrabold">08:00 - 17:00</span>
                                </div>
                            </div>
                        </div>

                        {/* Card 4 */}
                        <div className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-7 sm:p-8">
                            <div>
                                <h3 className="text-[22px] font-bold tracking-[-0.015em] text-white">
                                    Impor daftar pemilih dalam hitungan detik
                                </h3>
                                <p className="mt-2.5 text-[15.5px] leading-[1.55] text-white/70">
                                    Tempel daftar email atau unggah berkas CSV peserta. Antrean asinkron Rust memproses
                                    undangan dan mengirim token unik ke tiap pemilih.
                                </p>
                            </div>

                            <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 font-mono text-xs font-bold">
                                        CSV
                                    </span>
                                    <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 font-mono text-xs font-bold">
                                        MAIL
                                    </span>
                                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#08A85B]/20 font-mono text-xs font-bold text-[#34d399]">
                                        TOKEN
                                    </span>
                                </div>

                                <a
                                    href="#mulai"
                                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-black transition hover:bg-white/90"
                                >
                                    <span>Lihat Alur Impor</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
