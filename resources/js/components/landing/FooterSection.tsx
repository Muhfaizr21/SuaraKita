import { FOOTER_LINKS } from './data';

interface FooterSectionProps {
    laravelVersion: string;
}

export function FooterSection({ laravelVersion }: FooterSectionProps) {
    return (
        <div className="bg-white text-black">
            {/* Final Left-Aligned CTA Section */}
            <section id="mulai" className="mx-auto max-w-[1000px] scroll-mt-24 px-4 pt-16 pb-12 sm:px-6">
                <div className="max-w-lg text-left">
                    <h2 className="text-[36px] leading-[1.06] font-bold tracking-[-0.025em] text-black sm:text-[48px]">
                        Siap menggelar pemilihan yang jujur dan rapi?
                    </h2>
                    <p className="mt-3.5 text-[16.5px] leading-[1.55] text-[#595959]">
                        Kami tangani pembuatan kode token, pengiriman ke email peserta, kunci suara ganda, dan rekap
                        hasil akhir. Anda fokus pada kelancaran acara.
                    </p>
                    <div className="mt-6">
                        <a
                            href="#harga"
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-black px-5 text-[13.5px] font-semibold text-white transition hover:bg-[#262626]"
                        >
                            <span>Lihat Rencana Paket</span>
                        </a>
                    </div>
                </div>
            </section>

            {/* Clean Ballot Verification Horizon Band (replacing airplane tailfin) */}
            <div className="mx-auto max-w-[1000px] px-4 pb-16 sm:px-6">
                <div className="overflow-hidden rounded-[24px] border border-black/[0.08] bg-[#fafafa] p-6 sm:p-8">
                    <div className="grid items-center gap-6 sm:grid-cols-3">
                        <div className="rounded-2xl border border-black/8 bg-white p-4">
                            <div className="font-mono text-[10px] font-bold text-[#737373] uppercase">LANGKAH 01</div>
                            <div className="mt-1 text-sm font-bold text-black">Kirim Token Email</div>
                            <div className="mt-1 text-xs text-[#595959]">
                                Kode unik acak dikirim ke tiap email terdaftar.
                            </div>
                        </div>
                        <div className="rounded-2xl border border-black/8 bg-white p-4">
                            <div className="font-mono text-[10px] font-bold text-[#737373] uppercase">LANGKAH 02</div>
                            <div className="mt-1 text-sm font-bold text-black">Kunci Transaksi Atomik</div>
                            <div className="mt-1 text-xs text-[#595959]">
                                Satu token langsung hangus saat suara dikirim.
                            </div>
                        </div>
                        <div className="rounded-2xl border border-[#08A85B]/30 bg-white p-4">
                            <div className="font-mono text-[10px] font-bold text-[#08A85B] uppercase">LANGKAH 03</div>
                            <div className="mt-1 text-sm font-bold text-black">Rekap Resmi Siap</div>
                            <div className="mt-1 text-xs text-[#595959]">
                                Hasil terkunci otomatis dan siap diekspor saksi.
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Columns */}
            <footer className="bg-black/[0.02] pt-16 pb-10">
                <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
                    <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
                        {Object.entries(FOOTER_LINKS).map(([heading, items]) => (
                            <div key={heading}>
                                <h3 className="text-[13px] font-bold tracking-[-0.01em] text-black">{heading}</h3>
                                <ul className="mt-4 space-y-2.5 text-[13px] text-[#595959]">
                                    {items.map((label) => (
                                        <li key={label}>
                                            <a
                                                href="#top"
                                                className="inline-flex min-h-[32px] items-center transition hover:text-black"
                                            >
                                                {label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-black/[0.06] pt-6 text-xs text-[#737373] sm:flex-row sm:items-center">
                        <p>SuaraKita: Platform Voting SaaS Berbasis Token Email • Laravel for Rust v{laravelVersion}</p>
                        <div className="flex items-center gap-4 text-black/60">
                            <a
                                href="https://github.com/Muhfaizr21/SuaraKita"
                                target="_blank"
                                rel="noreferrer"
                                className="hover:text-black"
                            >
                                GitHub
                            </a>
                            <a href="#keamanan" className="hover:text-black">
                                Keamanan
                            </a>
                            <a href="#harga" className="hover:text-black">
                                Rencana Paket
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
