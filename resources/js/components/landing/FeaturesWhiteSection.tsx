import { WORKSPACE_CHIPS } from './data';

export function FeaturesWhiteSection() {
    return (
        <div className="bg-white py-28 text-black sm:py-36">
            <div className="mx-auto flex max-w-[1000px] flex-col gap-36 px-4 sm:px-6">
                {/* 1. Share Progress & Results */}
                <section id="fitur" className="scroll-mt-24">
                    <div className="max-w-[720px] text-left">
                        <h2 className="text-[34px] leading-[1.05] font-bold tracking-[-0.025em] text-black sm:text-[52px]">
                            Bagikan progres pemilihan ke saksi dan anggota.
                        </h2>
                        <p className="mt-5 text-[16.5px] leading-[1.55] text-[#595959] sm:text-[18px]">
                            SuaraKita memudahkan panitia membagikan status partisipasi secara transparan kepada saksi
                            kandidat dan pengurus, lengkap dengan kontrol kapan hasil suara boleh dibuka ke publik.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-6 md:grid-cols-2">
                        <div className="flex flex-col justify-between rounded-[24px] bg-[#fafafa] p-7 sm:p-8">
                            <p className="text-[17px] leading-snug font-semibold tracking-[-0.01em] text-black">
                                Pembaruan status di setiap tahap pemilihan.
                            </p>

                            <div className="mt-8 space-y-3">
                                <div className="flighty-shadow-card flex items-center gap-3 rounded-[16px] bg-white p-3.5">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-xs font-bold text-sky-700">
                                        01
                                    </span>
                                    <div>
                                        <div className="text-[13px] font-bold text-black">
                                            Undangan token dikirim ke peserta
                                        </div>
                                        <div className="text-xs text-[#595959]">
                                            Setiap pemilih menerima tautan dan kode pribadi
                                        </div>
                                    </div>
                                </div>

                                <div className="flighty-shadow-card flex items-center gap-3 rounded-[16px] bg-white p-3.5">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 font-mono text-xs font-bold text-amber-700">
                                        02
                                    </span>
                                    <div>
                                        <div className="text-[13px] font-bold text-black">
                                            Kuorum terpantau tanpa buka pilihan
                                        </div>
                                        <div className="text-xs text-[#595959]">
                                            Hasil sementara tetap tertutup selama bilik aktif
                                        </div>
                                    </div>
                                </div>

                                <div className="flighty-shadow-card flex items-center gap-3 rounded-[16px] bg-white p-3.5">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-mono text-xs font-bold text-[#08A85B]">
                                        03
                                    </span>
                                    <div>
                                        <div className="text-[13px] font-bold text-black">
                                            Rekap resmi terkunci saat tutup
                                        </div>
                                        <div className="text-xs text-[#595959]">
                                            Laporan PDF dan CSV siap ditandatangani saksi
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col justify-between rounded-[24px] bg-[#fafafa] p-7 sm:p-8">
                            <p className="text-[17px] leading-snug font-semibold tracking-[-0.01em] text-black">
                                Ringkasan hasil yang rapi dan siap dipublikasikan.
                            </p>

                            <div className="mx-auto mt-8 w-full max-w-[260px] rounded-[24px] bg-[#0b0b10] p-5 text-white shadow-xl">
                                <div className="flex items-center justify-between font-mono text-[10px] text-white/55">
                                    <span>PRATINJAU HASIL</span>
                                    <span className="text-[#34d399]">SAH</span>
                                </div>
                                <div className="mt-3 text-lg font-bold tracking-tight">Contoh Rekap Acara</div>
                                <div className="mt-4 space-y-2.5">
                                    <div>
                                        <div className="flex justify-between text-xs">
                                            <span>Kandidat 01</span>
                                            <span className="font-mono font-bold">Contoh</span>
                                        </div>
                                        <div className="mt-1 h-2 rounded-full bg-white/10">
                                            <div className="h-full w-[58%] rounded-full bg-[#08A85B]" />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-xs text-white/75">
                                            <span>Kandidat 02</span>
                                            <span className="font-mono">Contoh</span>
                                        </div>
                                        <div className="mt-1 h-2 rounded-full bg-white/10">
                                            <div className="h-full w-[42%] rounded-full bg-white/40" />
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 border-t border-white/10 pt-2.5 font-mono text-[10px] text-white/55">
                                    TOKEN TERVERIFIKASI • AUDIT LOG
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. SuaraKita Passport */}
                <section id="passport" className="scroll-mt-24">
                    <div className="max-w-[760px] text-left">
                        <h2 className="text-[34px] leading-[1.05] font-bold tracking-[-0.025em] text-black sm:text-[52px]">
                            Simpan arsip pemilihan organisasi di SuaraKita Passport
                        </h2>
                        <p className="mt-5 text-[16.5px] leading-[1.55] text-[#595959] sm:text-[18px]">
                            Baik organisasi Anda menggelar pemilihan setahun sekali maupun berkala tiap periode,
                            SuaraKita Passport menyimpan berita acara, tingkat partisipasi, dan pemenang terpilih agar
                            mudah diaudit kepengurusan berikutnya.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-5 lg:grid-cols-12">
                        <div className="flex flex-col justify-between rounded-[20px] bg-[#fafafa] p-7 sm:p-8 lg:col-span-7">
                            <div>
                                <h3 className="text-xl font-bold tracking-tight text-black">
                                    Arsip terstruktur untuk setiap periode kepengurusan.
                                </h3>
                                <p className="mt-2 text-[15px] leading-relaxed text-[#595959]">
                                    Simpan seluruh riwayat pemilihan dalam satu ruang kerja organisasi lengkap dengan
                                    status penutupan dan dokumen hasil.
                                </p>
                            </div>

                            <div className="mt-8 rounded-[20px] border border-black/8 bg-white p-5 shadow-xs">
                                <div className="flex items-center justify-between border-b border-black/8 pb-3">
                                    <div>
                                        <div className="font-mono text-[10px] font-bold tracking-widest text-[#737373] uppercase">
                                            CONTOH ARSIP PASSPORT
                                        </div>
                                        <div className="text-lg font-extrabold tracking-tight">
                                            ORGANISASI • LINTAS PERIODE
                                        </div>
                                    </div>
                                    <span className="rounded-lg bg-black px-2.5 py-1 font-mono text-xs font-bold text-white">
                                        ARSIP
                                    </span>
                                </div>
                                <div className="mt-4 grid grid-cols-3 gap-4">
                                    <div>
                                        <div className="font-mono text-[10px] text-[#737373]">STATUS</div>
                                        <div className="text-sm font-extrabold">Terkunci</div>
                                    </div>
                                    <div>
                                        <div className="font-mono text-[10px] text-[#737373]">VERIFIKASI</div>
                                        <div className="text-sm font-extrabold">Token Email</div>
                                    </div>
                                    <div>
                                        <div className="font-mono text-[10px] text-[#737373]">EKSPOR</div>
                                        <div className="text-sm font-extrabold text-[#08A85B]">PDF &amp; CSV</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-5 lg:col-span-5">
                            <div className="rounded-[20px] bg-[#fafafa] p-7">
                                <p className="text-[15.5px] leading-relaxed text-[#595959]">
                                    <strong className="font-bold text-black">
                                        Kelola banyak acara dalam satu organisasi.
                                    </strong>{' '}
                                    Pisahkan pemilihan ketua, wakil, atau kategori penghargaan tanpa membuat akun
                                    panitia terpisah.
                                </p>
                                <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
                                    <span className="rounded-lg bg-black px-3 py-1.5 text-white">KETUA</span>
                                    <span className="rounded-lg bg-black/6 px-3 py-1.5 text-black">SENAT</span>
                                    <span className="rounded-lg bg-black/6 px-3 py-1.5 text-black">AWARD</span>
                                </div>
                            </div>

                            <div
                                className="flex flex-1 flex-col justify-between rounded-[20px] p-7 text-white"
                                style={{
                                    background: 'linear-gradient(#120036 0%, #250160 51.0241%, #120036 100%)',
                                }}
                            >
                                <p className="text-[16px] font-semibold text-white/90">
                                    Hitung suara otomatis begitu bilik ditutup.
                                </p>
                                <div className="mt-6">
                                    <div className="font-mono text-xs tracking-wider text-purple-200/75 uppercase">
                                        Rekapitulasi Digital
                                    </div>
                                    <div className="mt-1 text-2xl font-extrabold tracking-tight">
                                        Tanpa hitung manual
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Live Board + TV Mode */}
                <section id="live-board" className="scroll-mt-24 text-center">
                    <div className="mx-auto max-w-[740px]">
                        <h2 className="text-[34px] leading-[1.05] font-bold tracking-[-0.025em] text-black sm:text-[52px]">
                            Pantau kondisi setiap bilik pemilihan secara langsung.
                        </h2>
                        <p className="mt-5 text-[16.5px] leading-[1.55] text-[#595959] sm:text-[18px]">
                            Cocok untuk pemilihan serentak di banyak divisi, fakultas, atau cabang komunitas menggunakan{' '}
                            <strong className="font-semibold text-black">SuaraKita Live Board</strong>.
                        </p>
                    </div>

                    <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
                        {WORKSPACE_CHIPS.map((code, idx) => {
                            const dotColor =
                                idx % 5 === 3 ? 'bg-[#F7BE00]' : idx % 7 === 6 ? 'bg-rose-600' : 'bg-[#08A85B]';
                            return (
                                <span
                                    key={code}
                                    className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3.5 py-1.5 font-mono text-xs font-bold tracking-wider text-black shadow-2xs"
                                >
                                    <span className={`size-2 rounded-full ${dotColor}`} />
                                    {code}
                                </span>
                            );
                        })}
                    </div>

                    <div className="mt-12 rounded-[24px] border border-black/[0.08] bg-[#0a0e0c] p-8 text-white sm:p-10">
                        <div className="mx-auto max-w-xl">
                            <h3 className="text-[26px] leading-tight font-bold tracking-[-0.02em] sm:text-[32px]">
                                Siarkan penghitungan suara ke layar proyektor
                            </h3>
                            <p className="mt-3 text-[15px] leading-relaxed text-white/75">
                                Tampilkan persentase partisipasi dan hasil resmi di layar aula atau rapat anggota dengan{' '}
                                <strong className="font-semibold text-white">TV Mode</strong> tanpa memperlihatkan data
                                pribadi pemilih.
                            </p>
                            <div className="mt-6">
                                <a
                                    href="#mulai"
                                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#08A85B] px-5 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-[#08A85B]/90"
                                >
                                    <span>Pelajari TV Mode</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 4. More Reasons + Pricing */}
                <section id="harga" className="scroll-mt-24">
                    <h3 className="mx-auto max-w-xl text-center text-[28px] leading-[1.12] font-bold tracking-[-0.02em] text-black sm:text-[38px]">
                        Dirancang untuk kebutuhan panitia dan keamanan pemilih
                    </h3>

                    <div className="mt-12 grid gap-6 md:grid-cols-2">
                        <div className="rounded-[20px] bg-[#fafafa] p-7">
                            <p className="text-[16px] leading-relaxed text-[#595959]">
                                <strong className="font-bold text-black">Kolaborasi tim panitia.</strong> Kelola
                                beberapa acara dalam satu ruang kerja dengan pembatasan hak akses di sisi server.
                            </p>
                        </div>
                        <div className="rounded-[20px] bg-[#fafafa] p-7">
                            <p className="text-[16px] leading-relaxed text-[#595959]">
                                <strong className="font-bold text-black">Kerahasiaan suara terjaga.</strong> Pilihan
                                kandidat dipisahkan dari identitas email agar peserta bebas memilih tanpa tekanan.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                        <div className="flex items-center justify-between gap-4 rounded-[20px] border border-black/[0.08] bg-white p-6">
                            <div>
                                <div className="text-sm font-bold text-black">Uji Coba &amp; Komunitas Kecil</div>
                                <div className="mt-0.5 text-xs text-[#595959]">
                                    Rencana paket awal untuk pemilihan kelas atau himpunan kecil
                                </div>
                            </div>
                            <span className="shrink-0 font-mono text-sm font-bold text-black">Gratis</span>
                        </div>

                        <div className="flex items-center justify-between gap-4 rounded-[20px] bg-black p-6 text-white">
                            <div>
                                <div className="flex items-center gap-2 text-sm font-bold">
                                    <span>Organisasi &amp; Acara Besar</span>
                                    <span className="rounded-full bg-[#F7BE00] px-2 py-0.5 text-[10px] font-bold text-black">
                                        ROADMAP
                                    </span>
                                </div>
                                <div className="mt-0.5 text-xs text-white/75">
                                    Impor CSV massal, logo organisasi, TV Mode, dan ekspor PDF/CSV
                                </div>
                            </div>
                            <span className="shrink-0 font-mono text-xs font-bold text-[#F7BE00]">Segera Hadir</span>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
