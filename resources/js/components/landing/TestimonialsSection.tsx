import { REVIEW_CARDS, type ReviewCardItem } from './data';

function ScenarioCard({ card }: { card: ReviewCardItem }) {
    return (
        <article className="flighty-shadow-card overflow-hidden rounded-[20px] border border-black/[0.06] bg-white text-left">
            <div className="border-b border-black/[0.06] p-5">
                {card.kind === 'social' && (
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div
                                className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${card.avatarBg}`}
                            >
                                {card.avatarInitials}
                            </div>
                            <div>
                                <div className="text-[14px] font-bold text-black">{card.author}</div>
                                <div className="text-[12px] text-black/55">{card.handle}</div>
                            </div>
                        </div>
                        <span className="font-mono text-[10px] font-semibold text-black/50 uppercase">Skenario</span>
                    </div>
                )}

                {card.kind === 'note' && (
                    <div>
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${card.avatarBg}`}
                                >
                                    {card.avatarInitials}
                                </div>
                                <div>
                                    <div className="text-[14px] font-bold text-black">{card.author}</div>
                                    <div className="text-[11.5px] text-black/55">{card.date}</div>
                                </div>
                            </div>
                        </div>
                        {card.title && <div className="mt-3 text-[14px] font-bold text-black">{card.title}</div>}
                    </div>
                )}

                {card.kind === 'case' && (
                    <div>
                        <div className="text-[14.5px] font-bold text-black">{card.title}</div>
                        <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-black/55">
                            <span className="font-mono font-semibold text-[#08A85B]">TERVERIFIKASI</span>
                            <span>{card.date}</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-5">
                <p className="text-[13.5px] leading-[1.58] text-black/80">{card.body}</p>
            </div>
        </article>
    );
}

export function TestimonialsSection() {
    const col1 = REVIEW_CARDS.filter((c) => c.column === 1);
    const col2 = REVIEW_CARDS.filter((c) => c.column === 2);
    const col3 = REVIEW_CARDS.filter((c) => c.column === 3);

    return (
        <section id="testimoni" className="scroll-mt-24 overflow-hidden bg-white py-24 sm:py-32">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
                <h2 className="mx-auto max-w-2xl text-center text-[32px] leading-[1.08] font-bold tracking-[-0.025em] text-black sm:text-[46px]">
                    Dari pemilihan kelas hingga pemilihan organisasi, setiap skenario tertangani.
                </h2>

                <div className="relative mt-14">
                    <div className="grid items-start gap-5 md:grid-cols-3">
                        <div className="flex flex-col gap-5">
                            {col1.map((card) => (
                                <ScenarioCard key={card.id} card={card} />
                            ))}
                        </div>

                        <div className="flex flex-col gap-5 md:-translate-y-4">
                            {col2.map((card) => (
                                <ScenarioCard key={card.id} card={card} />
                            ))}
                        </div>

                        <div className="flex flex-col gap-5 md:translate-y-4">
                            {col3.map((card) => (
                                <ScenarioCard key={card.id} card={card} />
                            ))}
                        </div>
                    </div>

                    <div
                        aria-hidden="true"
                        className="pointer-events-none inset-x-0 bottom-0 hidden h-32 bg-gradient-to-t from-white via-white/80 to-transparent md:absolute md:block"
                    />
                </div>

                <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#595959]">1 Email = 1 Token = 1 Suara</span>
                    <a
                        href="#mulai"
                        className="inline-flex min-h-[40px] items-center rounded-full border border-black/12 bg-white px-5 text-xs font-semibold text-black shadow-2xs transition hover:bg-[#fafafa]"
                    >
                        Lihat Ringkasan
                    </a>
                </div>
            </div>
        </section>
    );
}
