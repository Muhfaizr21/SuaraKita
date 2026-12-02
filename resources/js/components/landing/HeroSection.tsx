import { useState } from 'react';
import { FLOATING_ALERTS, type FloatingAlert, type HeroStageId, PHONE_ROWS_BY_STAGE } from './data';

const DOCK_TABS: { id: HeroStageId; label: string; step: string }[] = [
    { id: 'preflight', label: 'Persiapan', step: '01' },
    { id: 'voting', label: 'Saat Pemilihan', step: '02' },
    { id: 'closed', label: 'Pasca Pemilihan', step: '03' },
];

function LaurelWreathLeft() {
    return (
        <svg viewBox="0 0 16 24" fill="currentColor" className="h-4 w-3 text-[#8c8c8c]" aria-hidden="true">
            <path d="M13.5 21.5c-4.2-2.1-6.8-6.2-6.8-10.8 0-3.6 1.8-6.9 4.8-8.7.4-.2.2-.8-.3-.7C5.8 2.8 2.5 7.2 2.5 12.2c0 5.1 3.5 9.3 10.6 10.1.5.1.8-.5.4-.8Z" />
        </svg>
    );
}

function LaurelWreathRight() {
    return (
        <svg viewBox="0 0 16 24" fill="currentColor" className="h-4 w-3 -scale-x-100 text-[#8c8c8c]" aria-hidden="true">
            <path d="M13.5 21.5c-4.2-2.1-6.8-6.2-6.8-10.8 0-3.6 1.8-6.9 4.8-8.7.4-.2.2-.8-.3-.7C5.8 2.8 2.5 7.2 2.5 12.2c0 5.1 3.5 9.3 10.6 10.1.5.1.8-.5.4-.8Z" />
        </svg>
    );
}

function NotificationPill({ alert, active }: { alert: FloatingAlert; active: boolean }) {
    return (
        <div
            className={`flex w-[265px] items-center gap-3 rounded-[16px] border border-black/[0.06] bg-white px-3.5 py-2.5 text-left transition-all duration-500 xl:w-[290px] ${alert.offsetClass} ${
                active
                    ? 'scale-100 opacity-100 shadow-[0_10px_28px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.05)]'
                    : 'scale-[0.96] opacity-22 blur-[0.4px]'
            }`}
        >
            <div
                className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${alert.iconBg}`}
            >
                {alert.iconText}
            </div>
            <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-bold tracking-[-0.01em] text-black">{alert.title}</div>
                <div className="truncate text-[11px] font-normal text-[#595959]">{alert.subtitle}</div>
            </div>
        </div>
    );
}

export function HeroSection() {
    const [stage, setStage] = useState<HeroStageId>('preflight');
    const leftAlerts = FLOATING_ALERTS.filter((a) => a.side === 'left');
    const rightAlerts = FLOATING_ALERTS.filter((a) => a.side === 'right');
    const phoneRows = PHONE_ROWS_BY_STAGE[stage];

    return (
        <section id="top" className="relative overflow-hidden bg-white pt-10 pb-20 sm:pt-14">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
                {/* Centered Hero Headline + Subtitle + 2 Borderless Trust Laurels */}
                <div className="mx-auto max-w-4xl text-center">
                    <h1 className="text-[38px] leading-[1.04] font-bold tracking-[-0.028em] text-black sm:text-[54px] lg:text-[65px]">
                        Jaga kejujuran di setiap suara
                    </h1>

                    <p className="mx-auto mt-5 max-w-[660px] text-[16px] leading-[1.52] font-normal text-[#595959] sm:text-[18px]">
                        Platform pemilihan berbasis token email untuk kampus, organisasi, kantor, dan lomba. Panitia
                        mengirim kode unik ke inbox peserta, suara ganda ditolak secara atomik, dan hasil bisa dipantau
                        sesuai jadwal.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-8 sm:gap-12">
                        <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-b from-zinc-100 to-zinc-300 shadow-inner">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    className="size-5 text-zinc-700"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
                                    />
                                </svg>
                            </div>
                            <div className="text-left">
                                <div className="text-[13px] font-bold tracking-[-0.01em] text-black">
                                    Kunci Suara Ganda
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[11.5px] font-medium text-[#737373]">
                                    <LaurelWreathLeft />
                                    <span>Transaksi Atomik SQL</span>
                                    <LaurelWreathRight />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-[10px] bg-gradient-to-b from-[#2CA8FF] to-[#0066E6] text-white shadow-xs">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    className="size-5"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                    />
                                </svg>
                            </div>
                            <div className="text-left">
                                <div className="text-[13px] font-bold tracking-[-0.01em] text-black">
                                    Satu Email Satu Token
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[11.5px] font-medium text-[#737373]">
                                    <LaurelWreathLeft />
                                    <span>CSPRNG &amp; SHA-256 Hash</span>
                                    <LaurelWreathRight />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Centerpiece: Left 5 Floating Notifications + Centered Phone Preview + Right 5 Floating Notifications */}
                <div className="relative mx-auto mt-12 flex max-w-[1160px] flex-col items-center justify-center">
                    <div className="relative flex w-full items-center justify-center gap-4 lg:gap-8">
                        <div className="hidden flex-col gap-6 lg:flex">
                            {leftAlerts.map((item) => (
                                <NotificationPill key={item.id} alert={item} active={item.stage === stage} />
                            ))}
                        </div>

                        {/* Centered Web Browser Mockup */}
                        <div className="relative z-10 flex w-full max-w-[440px] flex-col items-center">
                            <div className="w-full overflow-hidden rounded-[24px] border border-black/15 bg-white shadow-[0_32px_70px_-15px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.06)]">
                                {/* Browser Top Chrome */}
                                <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#fafafa] px-4 py-3">
                                    <div className="flex items-center gap-1.5">
                                        <span className="size-2.5 rounded-full bg-rose-400" />
                                        <span className="size-2.5 rounded-full bg-amber-400" />
                                        <span className="size-2.5 rounded-full bg-emerald-400" />
                                    </div>
                                    <div className="rounded-md border border-black/[0.06] bg-white px-3 py-1 font-mono text-[10.5px] text-[#595959]">
                                        app.suarakita.id/acara
                                    </div>
                                    <div className="w-8" />
                                </div>

                                {/* Top Live Web Banner */}
                                <div
                                    className="relative h-[160px] w-full overflow-hidden p-5 text-left"
                                    style={{
                                        background:
                                            'radial-gradient(circle at 25% 25%, #b8f397 0%, #8de084 36%, #57c4e5 75%, #3b9be8 100%)',
                                    }}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-black">
                                            WEB DASHBOARD
                                        </span>
                                        <span className="rounded-full bg-black/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                                            HTTPS • TOKEN
                                        </span>
                                    </div>
                                    <div className="mt-6 text-lg font-extrabold tracking-tight text-black">
                                        Pratinjau Bilik Suara Web
                                    </div>
                                    <p className="mt-0.5 text-xs font-medium text-black/70">
                                        Diakses langsung dari browser desktop maupun ponsel tanpa instalasi.
                                    </p>
                                </div>

                                {/* Web App Content ("Daftar Acara Aktif") */}
                                <div className="bg-white px-5 pt-4 pb-6 text-left">
                                    <div className="flex items-center justify-between">
                                        <div className="text-[16px] font-bold tracking-tight text-black">
                                            Daftar Acara Aktif
                                        </div>
                                        <span className="rounded-full bg-black/5 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#595959]">
                                            3 ACARA
                                        </span>
                                    </div>

                                    <div className="mt-3 divide-y divide-black/[0.06]">
                                        {phoneRows.map((row) => (
                                            <div key={row.code} className="flex items-center gap-3 py-2.5">
                                                <div className="w-14 shrink-0">
                                                    <div className="font-mono text-[13px] leading-none font-bold tracking-tight text-black">
                                                        {row.countdown}
                                                    </div>
                                                    <div className="mt-1 font-mono text-[8px] font-semibold text-[#737373]">
                                                        {row.unit}
                                                    </div>
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between text-[10px]">
                                                        <span className="font-mono font-semibold text-[#737373]">
                                                            {row.code}
                                                        </span>
                                                        <span
                                                            className={`font-semibold ${
                                                                row.statusColor === 'green'
                                                                    ? 'text-[#08A85B]'
                                                                    : row.statusColor === 'red'
                                                                      ? 'text-rose-600'
                                                                      : 'text-amber-600'
                                                            }`}
                                                        >
                                                            {row.status}
                                                        </span>
                                                    </div>
                                                    <div className="truncate text-[12.5px] font-bold text-black">
                                                        {row.route}
                                                    </div>
                                                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[9.5px] text-[#595959]">
                                                        <span className="inline-flex items-center gap-1">
                                                            <span className="size-1.5 rounded-full bg-[#08A85B]" />
                                                            {row.startTag}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <span className="size-1.5 rounded-full bg-sky-500" />
                                                            {row.endTag}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="hidden flex-col gap-6 lg:flex">
                            {rightAlerts.map((item) => (
                                <NotificationPill key={item.id} alert={item} active={item.stage === stage} />
                            ))}
                        </div>
                    </div>

                    {/* Mobile fallback active notifications */}
                    <div className="mt-6 grid w-full max-w-md gap-2.5 lg:hidden">
                        {FLOATING_ALERTS.filter((a) => a.stage === stage)
                            .slice(0, 3)
                            .map((item) => (
                                <div
                                    key={item.id}
                                    className="flighty-shadow-card flex items-center gap-3 rounded-2xl border border-black/8 bg-white p-3"
                                >
                                    <div
                                        className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${item.iconBg}`}
                                    >
                                        {item.iconText}
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-black">{item.title}</div>
                                        <div className="text-[11px] text-[#595959]">{item.subtitle}</div>
                                    </div>
                                </div>
                            ))}
                    </div>

                    {/* Floating Dark Bottom Dock with Golden-Yellow Active Pill (#F7BE00) */}
                    <div
                        role="tablist"
                        aria-label="Tahapan pemilihan"
                        className="relative z-30 -mt-7 inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-[#18181b]/92 p-1.5 text-white shadow-[0_20px_40px_rgba(0,0,0,0.28)] backdrop-blur-md"
                    >
                        {DOCK_TABS.map((tab) => {
                            const selected = tab.id === stage;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => setStage(tab.id)}
                                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-semibold transition ${
                                        selected
                                            ? 'bg-[#F7BE00] text-black shadow-xs'
                                            : 'text-white/80 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <span className="font-mono text-[11px] opacity-75">{tab.step}</span>
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}

                        <a
                            href="#mulai"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold text-white/85 transition hover:bg-white/10 hover:text-white"
                        >
                            <span>Buat Acara</span>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
