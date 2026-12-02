import { Head, Link, usePage } from '@inertiajs/react';
import { DashboardIcon } from '../../components/dashboard/Icon';
import { ActivityColumnChartCard, KpiCardGrid, StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { CandidateTally, ElectionModel, OrganizationSummary, SharedPageProps } from '../../types/suarakita';

interface VoterResultsProps extends SharedPageProps {
    organization: OrganizationSummary;
    election: ElectionModel;
    canViewTallies: boolean;
    tallies: CandidateTally[];
    totalVotes: number;
    totalVoters: number;
}

export default function VoterResults({
    organization,
    election,
    canViewTallies,
    tallies,
    totalVotes,
    totalVoters,
}: VoterResultsProps) {
    const { props } = usePage<SharedPageProps>();
    const turnoutPercent = totalVoters > 0 ? Math.round((totalVotes / totalVoters) * 1000) / 10 : 0;

    const leader = tallies.reduce<CandidateTally | null>(
        (best, curr) => (!best || curr.votes > best.votes ? curr : best),
        null,
    );

    const chartPoints = tallies.map((row) => ({
        label: `#${row.number} ${row.name.split(' ')[0]}`,
        value: row.votes,
        maxCapacity: Math.max(totalVotes, 1),
    }));

    return (
        <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-slate-900 antialiased">
            <Head title={`Hasil: ${election.title} — ${organization.name}`} />

            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
                    <Link href={`/ruang/${organization.slug}`} className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E33E2B] text-white shadow-xs">
                            <DashboardIcon name="ballot" className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-slate-900">← Ruang {organization.name}</div>
                            <div className="truncate font-mono text-[10.5px] text-slate-500">
                                /ruang/{organization.slug}
                            </div>
                        </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-2">
                        <StatusBadge status={election.status} />
                        <Link
                            href={`/vote/${election.slug}`}
                            className="rounded-lg bg-[#0D0E12] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                            Bilik Suara
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
                {props.status && (
                    <div
                        role="status"
                        className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
                    >
                        <DashboardIcon name="check" className="h-4 w-4 text-emerald-600" />
                        <span>{props.status}</span>
                    </div>
                )}

                <section className="rounded-2xl bg-[#0D0E12] px-6 py-6 text-white shadow-sm">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                        Rekapitulasi Resmi • {organization.name}
                    </p>
                    <h1 className="mt-1 text-xl font-bold sm:text-2xl">{election.title}</h1>
                    <p className="mt-1 text-xs text-slate-300">
                        Penghitungan otomatis langsung dari suara sah tanpa keterlibatan akun pribadi.
                    </p>
                </section>

                <KpiCardGrid
                    items={[
                        {
                            label: 'Total Suara Masuk',
                            value: totalVotes,
                            caption: `Dari ${totalVoters} pemilih terdaftar`,
                            captionTone: 'positive',
                            icon: 'ballot',
                            tone: 'coral',
                        },
                        {
                            label: 'Partisipasi Pemilih',
                            value: `${turnoutPercent}%`,
                            caption: 'Persentase partisipasi aktual',
                            captionTone: 'positive',
                            icon: 'chart',
                            tone: 'emerald',
                        },
                        {
                            label: 'Status Publikasi',
                            value: canViewTallies ? 'Terbuka' : 'Terkunci',
                            caption: canViewTallies
                                ? 'Perolehan suara ditampilkan penuh'
                                : 'Menunggu pemilihan ditutup oleh panitia',
                            captionTone: 'neutral',
                            icon: 'shield',
                            tone: 'amber',
                        },
                        {
                            label: 'Pimpinan Suara',
                            value: canViewTallies && leader && leader.votes > 0 ? `#${leader.number}` : 'Privat',
                            caption:
                                canViewTallies && leader && leader.votes > 0
                                    ? leader.name
                                    : 'Akan muncul saat hasil dibuka',
                            captionTone: 'neutral',
                            icon: 'sparkles',
                            tone: 'blue',
                        },
                    ]}
                />

                {!canViewTallies ? (
                    <section className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-2xs">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                            <DashboardIcon name="shield" className="h-6 w-6" />
                        </div>
                        <h2 className="mt-3 text-base font-bold text-slate-900">Hasil Sementara Disembunyikan</h2>
                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                            Untuk menjaga netralitas selama pemungutan suara berlangsung, panitia menonaktifkan tampilan
                            perolehan suara sementara hingga pemilihan resmi ditutup.
                        </p>
                    </section>
                ) : (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <ActivityColumnChartCard
                                title="Grafik Perolehan Suara"
                                headlineValue={totalVotes}
                                headlineCaption={`${turnoutPercent}% partisipasi`}
                                filterLabel={election.status.toUpperCase()}
                                legendLabel="Suara Sah"
                                points={
                                    chartPoints.length > 0
                                        ? chartPoints
                                        : [{ label: 'Belum Ada', value: 0, maxCapacity: 10 }]
                                }
                            />
                        </div>

                        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
                            <h2 className="text-sm font-bold text-slate-900">Perolehan Resmi per Kandidat</h2>
                            <div className="mt-4 space-y-4">
                                {tallies.map((row) => (
                                    <div key={row.candidate_id} className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <div className="min-w-0">
                                                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded bg-[#0D0E12] text-[10px] font-bold text-white">
                                                    {row.number}
                                                </span>
                                                <span className="font-bold text-slate-900">{row.name}</span>
                                            </div>
                                            <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                                                {row.votes} suara ({row.percentage.toFixed(1)}%)
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                style={{
                                                    width: `${Math.min(100, row.percentage)}%`,
                                                }}
                                                className="h-full rounded-full bg-[#E33E2B] transition-all"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}
