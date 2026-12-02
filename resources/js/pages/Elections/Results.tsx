import { Form, Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { ActivityColumnChartCard, KpiCardGrid, StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { CandidateTally, ElectionModel, SharedPageProps, VoterCodeRow } from '../../types/suarakita';

interface ResultsPageProps extends SharedPageProps {
    election: ElectionModel;
    tallies: CandidateTally[];
    participants: VoterCodeRow[];
    totalVotes: number;
    totalVoters: number;
    turnoutPercent: number;
}

export default function ElectionResults({
    election,
    tallies,
    participants,
    totalVotes,
    totalVoters,
    turnoutPercent,
}: ResultsPageProps) {
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState<'used' | 'pending_or_sent'>('used');

    const leader = tallies.reduce<CandidateTally | null>(
        (best, curr) => (!best || curr.votes > best.votes ? curr : best),
        null,
    );

    const chartPoints = tallies.map((t) => ({
        label: `#${t.number} ${t.name.split(' ')[0]}`,
        value: t.votes,
        maxCapacity: Math.max(totalVotes, 1),
    }));

    const votedList = useMemo(() => participants.filter((p) => p.status === 'used'), [participants]);
    const notVotedList = useMemo(() => participants.filter((p) => p.status !== 'used'), [participants]);

    const visibleParticipants = useMemo(() => {
        const source = tab === 'used' ? votedList : notVotedList;
        const q = search.trim().toLowerCase();
        if (!q) return source;
        return source.filter((p) => p.email.toLowerCase().includes(q));
    }, [tab, votedList, notVotedList, search]);

    return (
        <DashboardLayout
            title={`Rekapitulasi: ${election.title}`}
            subtitle="Perolehan suara resmi serta daftar hadir pemilih (Gmail) dengan jaminan kerahasiaan pilihan."
            breadcrumbLabel={`Pemilihan / ${election.title} / Hasil`}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari Gmail peserta di rekapitulasi..."
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={election.status} />
                    <a
                        href={`/elections/${election.id}/export/csv`}
                        className="rounded-lg bg-[#E33E2B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#c93322]"
                    >
                        Unduh Berita Acara CSV
                    </a>
                    <a
                        href={`/elections/${election.id}/voters/export/csv`}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Unduh Daftar Hadir CSV
                    </a>
                    <Form action={`/elections/${election.id}/toggle-visibility`} method="post">
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                {election.hide_live_results
                                    ? 'Tampilkan Hasil ke Publik'
                                    : 'Sembunyikan Hasil Sementara'}
                            </button>
                        )}
                    </Form>
                    <Link
                        href={`/vote/${election.slug}/results`}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                        Halaman Publik →
                    </Link>
                </div>
            }
        >
            <Head title={`Hasil — ${election.title}`} />

            <KpiCardGrid
                items={[
                    {
                        label: 'Total Suara Sah',
                        value: totalVotes,
                        caption: `Dari total ${totalVoters} pemilih terdaftar`,
                        captionTone: 'positive',
                        icon: 'ballot',
                        tone: 'coral',
                    },
                    {
                        label: 'Tingkat Partisipasi',
                        value: `${turnoutPercent}%`,
                        caption: 'Persentase kode voting yang telah digunakan',
                        captionTone: 'positive',
                        icon: 'chart',
                        tone: 'emerald',
                    },
                    {
                        label: 'Kandidat Unggul Sementara',
                        value: leader && leader.votes > 0 ? `#${leader.number}` : '—',
                        caption:
                            leader && leader.votes > 0
                                ? `${leader.name} (${leader.votes} suara)`
                                : 'Menunggu suara masuk',
                        captionTone: 'neutral',
                        icon: 'sparkles',
                        tone: 'amber',
                    },
                    {
                        label: 'Transparansi Publik',
                        value: election.hide_live_results ? 'Privat' : 'Terbuka',
                        caption: election.hide_live_results
                            ? 'Publik melihat hasil setelah pemilihan ditutup'
                            : 'Publik dapat memantau rekapitulasi real-time',
                        captionTone: 'neutral',
                        icon: 'shield',
                        tone: 'blue',
                    },
                ]}
            />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <ActivityColumnChartCard
                        title="Grafik Perolehan Suara"
                        headlineValue={totalVotes}
                        headlineCaption={`${turnoutPercent}% partisipasi`}
                        filterLabel={election.status.toUpperCase()}
                        legendLabel="Jumlah Suara"
                        points={
                            chartPoints.length > 0 ? chartPoints : [{ label: 'Kandidat', value: 0, maxCapacity: 10 }]
                        }
                    />
                </div>

                <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
                    <h2 className="text-sm font-bold text-slate-900">Rincian Suara per Kandidat</h2>
                    <div className="mt-4 space-y-4">
                        {tallies.length === 0 ? (
                            <p className="py-8 text-center text-xs text-slate-400">
                                Belum ada kandidat pada acara ini.
                            </p>
                        ) : (
                            tallies.map((row) => (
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
                                            style={{ width: `${Math.min(100, row.percentage)}%` }}
                                            className="h-full rounded-full bg-[#E33E2B] transition-all"
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>

            {/* Who Voted (Gmail Attendance List) with Ballot Secrecy Notice */}
            <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-sm font-bold text-slate-900">Daftar Partisipan Pemilih (Gmail)</h2>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                            Menampilkan siapa saja yang sudah menggunakan hak suaranya tanpa menampilkan pilihan
                            kandidatnya (anonim).
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setTab('used')}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                tab === 'used'
                                    ? 'bg-[#E33E2B] text-white'
                                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Sudah Memilih ({votedList.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('pending_or_sent')}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                tab === 'pending_or_sent'
                                    ? 'bg-[#0D0E12] text-white'
                                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Belum Memilih ({notVotedList.length})
                        </button>
                        <Link
                            href={`/elections/${election.id}/voters`}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                            Kelola Kode →
                        </Link>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                        <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Email / Gmail Pemilih</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Waktu Kirim Kode</th>
                                <th className="px-4 py-3">Waktu Memilih</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {visibleParticipants.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-400">
                                        {tab === 'used'
                                            ? 'Belum ada pemilih yang mengirimkan suaranya.'
                                            : 'Seluruh pemilih terdaftar sudah memberikan suara.'}
                                    </td>
                                </tr>
                            ) : (
                                visibleParticipants.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 font-semibold text-slate-900">{p.email}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={p.status} />
                                        </td>
                                        <td className="px-4 py-3 text-[11px] text-slate-500 tabular-nums">
                                            {p.sent_at ?? '—'}
                                        </td>
                                        <td className="px-4 py-3 text-[11px] font-medium text-emerald-700 tabular-nums">
                                            {p.used_at ?? '—'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </DashboardLayout>
    );
}
