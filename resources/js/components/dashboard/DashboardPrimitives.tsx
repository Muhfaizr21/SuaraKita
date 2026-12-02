import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { DashboardIcon, type IconName } from './Icon';

export type AccentTone = 'coral' | 'emerald' | 'amber' | 'rose' | 'blue';

const TONE_STYLES: Record<AccentTone, { borderTop: string; iconBg: string; iconText: string }> = {
    coral: {
        borderTop: 'border-t-[#E33E2B]',
        iconBg: 'bg-red-50',
        iconText: 'text-[#E33E2B]',
    },
    emerald: {
        borderTop: 'border-t-emerald-500',
        iconBg: 'bg-emerald-50',
        iconText: 'text-emerald-600',
    },
    amber: {
        borderTop: 'border-t-amber-500',
        iconBg: 'bg-amber-50',
        iconText: 'text-amber-600',
    },
    rose: {
        borderTop: 'border-t-rose-500',
        iconBg: 'bg-rose-50',
        iconText: 'text-rose-600',
    },
    blue: {
        borderTop: 'border-t-blue-600',
        iconBg: 'bg-blue-50',
        iconText: 'text-blue-600',
    },
};

export interface StatusBadgeProps {
    status: string;
}

const STATUS_MAP: Record<string, { label: string; classes: string }> = {
    active: {
        label: 'Aktif',
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    draft: {
        label: 'Draft',
        classes: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    closed: {
        label: 'Selesai',
        classes: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    pending: {
        label: 'Menunggu Kirim',
        classes: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    sent: {
        label: 'Kode Terkirim',
        classes: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    used: {
        label: 'Sudah Memilih',
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    bounced: {
        label: 'Email Gagal',
        classes: 'bg-rose-50 text-rose-700 border-rose-200',
    },
    suspended: {
        label: 'Ditangguhkan',
        classes: 'bg-rose-50 text-rose-700 border-rose-200',
    },
    healthy: {
        label: 'Aktif',
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    owner: {
        label: 'Owner',
        classes: 'bg-red-50 text-[#E33E2B] border-red-200',
    },
    committee: {
        label: 'Anggota',
        classes: 'bg-slate-100 text-slate-700 border-slate-200',
    },
};

export function StatusBadge({ status }: StatusBadgeProps) {
    const config = STATUS_MAP[status] ?? {
        label: status,
        classes: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${config.classes}`}
        >
            {config.label}
        </span>
    );
}

export interface WelcomeBannerProps {
    greeting: string;
    subtitle: string;
    primaryCta: { label: string; href: string };
    secondaryCta?: { label: string; href: string };
}

export function WelcomeBanner({ greeting, subtitle, primaryCta, secondaryCta }: WelcomeBannerProps) {
    return (
        <section className="relative overflow-hidden rounded-xl bg-[#0D0E12] px-5 py-5 text-white shadow-sm sm:px-6">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#E33E2B]/15 blur-2xl"
            />
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="max-w-2xl">
                    <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">{greeting}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-[13px]">{subtitle}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                        href={primaryCta.href}
                        className="inline-flex items-center justify-center rounded-lg bg-[#E33E2B] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#c93322]"
                    >
                        {primaryCta.label}
                    </Link>
                    {secondaryCta && (
                        <Link
                            href={secondaryCta.href}
                            className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
                        >
                            {secondaryCta.label}
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
}

export interface KpiCardItem {
    label: string;
    value: string | number;
    caption: string;
    captionTone?: 'positive' | 'negative' | 'neutral';
    icon: IconName;
    tone: AccentTone;
}

export function KpiCardGrid({ items }: { items: KpiCardItem[] }) {
    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => {
                const style = TONE_STYLES[item.tone];
                const captionColor =
                    item.captionTone === 'positive'
                        ? 'text-emerald-600'
                        : item.captionTone === 'negative'
                          ? 'text-rose-600'
                          : 'text-slate-500';

                return (
                    <div
                        key={item.label}
                        className={`rounded-xl border border-slate-200/80 border-t-2 ${style.borderTop} bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]`}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-slate-500">{item.label}</p>
                                <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                                    {item.value}
                                </p>
                            </div>
                            <span
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.iconBg} ${style.iconText}`}
                            >
                                <DashboardIcon name={item.icon} className="h-4.5 w-4.5" />
                            </span>
                        </div>
                        <p className={`mt-2.5 truncate text-[11.5px] font-medium ${captionColor}`}>{item.caption}</p>
                    </div>
                );
            })}
        </section>
    );
}

export interface BarSeriesPoint {
    label: string;
    value: number;
    maxCapacity?: number;
    highlight?: boolean;
}

export function MiniSlotBarCard({
    title,
    badgeLabel,
    points,
    footnote,
}: {
    title: string;
    badgeLabel: string;
    points: BarSeriesPoint[];
    footnote: string;
}) {
    const peak = Math.max(...points.map((p) => p.maxCapacity ?? p.value), 1);

    return (
        <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                    {badgeLabel}
                </span>
            </div>

            <div className="mt-6 flex h-44 items-end justify-between gap-2 px-1">
                {points.map((pt) => {
                    const heightPct = Math.max(8, Math.round((pt.value / peak) * 100));
                    return (
                        <div
                            key={pt.label}
                            className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2"
                        >
                            {pt.highlight && (
                                <span className="rounded bg-[#0D0E12] px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                                    {pt.value}
                                </span>
                            )}
                            <div className="relative flex h-32 w-2.5 items-end overflow-hidden rounded-full bg-slate-100">
                                <div
                                    style={{ height: `${heightPct}%` }}
                                    className={`w-full rounded-full transition-all ${
                                        pt.highlight ? 'bg-[#0D0E12]' : 'bg-[#E33E2B] group-hover:bg-[#c93322]'
                                    }`}
                                />
                            </div>
                            <span className="text-[11px] font-medium text-slate-500">{pt.label}</span>
                        </div>
                    );
                })}
            </div>

            <p className="mt-3 text-[11.5px] font-medium text-emerald-600">{footnote}</p>
        </div>
    );
}

export function ActivityColumnChartCard({
    title,
    headlineValue,
    headlineCaption,
    filterLabel,
    legendLabel,
    points,
}: {
    title: string;
    headlineValue: string | number;
    headlineCaption: string;
    filterLabel: string;
    legendLabel: string;
    points: BarSeriesPoint[];
}) {
    const maxVal = Math.max(...points.map((p) => p.maxCapacity ?? p.value), 1);

    return (
        <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                        <span className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                            {headlineValue}
                        </span>
                        <span className="text-[11.5px] font-medium text-emerald-600">{headlineCaption}</span>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                        {filterLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <span className="h-2 w-2 rounded-full bg-[#E33E2B]" />
                        {legendLabel}
                    </span>
                </div>
            </div>

            <div className="mt-4 flex h-44 items-end gap-2.5 pt-4">
                {points.map((pt) => {
                    const fillPct = Math.max(6, Math.round((pt.value / maxVal) * 100));
                    return (
                        <div
                            key={pt.label}
                            title={`${pt.label}: ${pt.value}`}
                            className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                        >
                            <div className="relative flex h-36 w-full max-w-[22px] items-end overflow-hidden rounded-t-md bg-slate-100">
                                <div
                                    style={{ height: `${fillPct}%` }}
                                    className="w-full rounded-t-md bg-[#E33E2B] transition-all group-hover:bg-[#c93322]"
                                />
                            </div>
                            <span className="max-w-full truncate text-[10.5px] font-medium text-slate-500">
                                {pt.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export interface DonutSegment {
    label: string;
    value: number;
    color: string;
}

export function DonutBreakdownCard({
    title,
    filterLabel,
    segments,
    centerLabel,
}: {
    title: string;
    filterLabel: string;
    segments: DonutSegment[];
    centerLabel?: string;
}) {
    const total = segments.reduce((sum, s) => sum + s.value, 0);
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return (
        <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                    {filterLabel}
                </span>
            </div>

            <div className="my-4 flex items-center justify-center">
                <div className="relative flex h-40 w-40 items-center justify-center">
                    <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                        <circle cx="70" cy="70" r={radius} fill="transparent" stroke="#F1F5F9" strokeWidth="22" />
                        {total > 0 &&
                            segments.map((seg) => {
                                if (seg.value <= 0) return null;
                                const ratio = seg.value / total;
                                const dashLength = ratio * circumference;
                                const dashOffset = -cumulative * circumference;
                                cumulative += ratio;

                                return (
                                    <circle
                                        key={seg.label}
                                        cx="70"
                                        cy="70"
                                        r={radius}
                                        fill="transparent"
                                        stroke={seg.color}
                                        strokeWidth="22"
                                        strokeDasharray={`${dashLength} ${circumference}`}
                                        strokeDashoffset={dashOffset}
                                    />
                                );
                            })}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-bold text-slate-900 tabular-nums">{total}</span>
                        {centerLabel && <span className="text-[10.5px] font-medium text-slate-500">{centerLabel}</span>}
                    </div>
                </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
                {segments.map((seg) => {
                    const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
                    return (
                        <div key={seg.label} className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 font-medium text-slate-700">
                                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                                {seg.label}
                            </span>
                            <span className="font-semibold text-slate-900 tabular-nums">
                                {pct}% ({seg.value})
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function ListCardPanel({
    title,
    viewAllHref,
    viewAllLabel = 'Lihat Semua',
    emptyText = 'Belum ada data untuk ditampilkan.',
    children,
    isEmpty = false,
}: {
    title: string;
    viewAllHref?: string;
    viewAllLabel?: string;
    emptyText?: string;
    children: ReactNode;
    isEmpty?: boolean;
}) {
    return (
        <section className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                {viewAllHref && (
                    <Link
                        href={viewAllHref}
                        className="rounded-md bg-[#E33E2B] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#c93322]"
                    >
                        {viewAllLabel}
                    </Link>
                )}
            </div>

            {isEmpty ? (
                <div className="flex flex-1 items-center justify-center py-8 text-center text-xs text-slate-400">
                    {emptyText}
                </div>
            ) : (
                <div className="divide-y divide-slate-100">{children}</div>
            )}
        </section>
    );
}
