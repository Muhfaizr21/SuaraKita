import { Link, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import type {
    AuditLogRow,
    ElectionOverview,
    PendingVoterItem,
    SharedPageProps,
    WorkspaceStats,
} from '../../types/suarakita';
import { DashboardLayout } from './DashboardLayout';
import {
    ActivityColumnChartCard,
    DonutBreakdownCard,
    KpiCardGrid,
    ListCardPanel,
    MiniSlotBarCard,
    StatusBadge,
    WelcomeBanner,
} from './DashboardPrimitives';

export interface WorkspaceOverviewProps {
    roleVariant: 'owner' | 'committee';
    stats: WorkspaceStats;
    elections: ElectionOverview[];
    recentLogs: AuditLogRow[];
    pendingVoters: PendingVoterItem[];
}

export function WorkspaceOverviewContent({
    roleVariant,
    stats,
    elections,
    recentLogs,
    pendingVoters,
}: WorkspaceOverviewProps) {
    const { props } = usePage<SharedPageProps>();
    const [search, setSearch] = useState('');

    const userName = props.auth?.user?.name?.split(' ')[0] ?? 'Panitia';
    const org = props.auth?.organization;
    const orgName = org?.name ?? 'Organisasi Anda';
    const [copiedRoom, setCopiedRoom] = useState(false);

    const copyRoomLink = () => {
        if (!org || typeof window === 'undefined' || !navigator.clipboard) return;
        const url = `${window.location.origin}/ruang/${org.slug}`;
        void navigator.clipboard.writeText(url).then(() => {
            setCopiedRoom(true);
            window.setTimeout(() => setCopiedRoom(false), 2000);
        });
    };
    const turnoutPct = stats.totalVoters > 0 ? Math.round((stats.totalVotes / stats.totalVoters) * 100) : 0;

    const filteredElections = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return elections;
        return elections.filter((e) => e.title.toLowerCase().includes(q) || e.slug.toLowerCase().includes(q));
    }, [elections, search]);

    const filteredPending = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return pendingVoters;
        return pendingVoters.filter(
            (v) => v.email.toLowerCase().includes(q) || v.election_title.toLowerCase().includes(q),
        );
    }, [pendingVoters, search]);

    const peakVotes = Math.max(...elections.map((e) => Math.max(e.votes_cast, e.voters_total)), 1);
    const electionVoteBars =
        elections.length > 0
            ? elections.slice(0, 6).map((item) => ({
                  label: item.title.split(' ').slice(0, 2).join(' '),
                  value: item.votes_cast,
                  maxCapacity: Math.max(item.voters_total, peakVotes),
              }))
            : [{ label: 'Belum Ada', value: 0, maxCapacity: 10 }];

    const codeStageSlots = [
        {
            label: 'Kandidat',
            value: stats.totalCandidates,
            maxCapacity: Math.max(stats.totalCandidates, stats.totalVoters, 1),
        },
        {
            label: 'Pending',
            value: stats.codesPending,
            maxCapacity: Math.max(stats.totalVoters, 1),
        },
        {
            label: 'Terkirim',
            value: stats.codesSent,
            maxCapacity: Math.max(stats.totalVoters, 1),
            highlight: stats.codesSent >= stats.codesUsed && stats.codesSent > 0,
        },
        {
            label: 'Memilih',
            value: stats.codesUsed,
            maxCapacity: Math.max(stats.totalVoters, 1),
            highlight: stats.codesUsed > stats.codesSent,
        },
    ];

    const isOwner = roleVariant === 'owner';

    return (
        <DashboardLayout
            title={isOwner ? 'Dashboard Panitia Owner' : 'Workspace Panitia Anggota'}
            subtitle={`${orgName} — Kelola kandidat, daftar email pemilih, dan pantau suara secara langsung.`}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari pemilihan atau email pemilih..."
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    {org && (
                        <button
                            type="button"
                            onClick={copyRoomLink}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            <span className="font-mono text-[#E33E2B]">/ruang/{org.slug}</span>
                            <span className="text-slate-400">•</span>
                            <span>{copiedRoom ? 'Tersalin!' : 'Salin Link Ruang'}</span>
                        </button>
                    )}
                    <Link
                        href="/elections"
                        className="inline-flex items-center rounded-lg bg-[#E33E2B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#c93322]"
                    >
                        + Buat / Kelola Pemilihan
                    </Link>
                </div>
            }
        >
            <WelcomeBanner
                greeting={`Selamat Datang Kembali, ${userName}`}
                subtitle={
                    isOwner
                        ? `${stats.activeElections} acara aktif saat ini. Anda memiliki akses penuh Owner untuk mengelola acara pemilihan, anggota panitia, dan ekspor berita acara.`
                        : `${stats.activeElections} acara aktif saat ini di ${orgName}. Bantu panitia menyiapkan kandidat dan mengirimkan kode voting email ke peserta.`
                }
                primaryCta={{ label: 'Kelola Pemilihan', href: '/elections' }}
                secondaryCta={
                    isOwner
                        ? { label: 'Organisasi & Tim', href: '/settings' }
                        : { label: 'Arsip Riwayat', href: '/history' }
                }
            />

            <KpiCardGrid
                items={[
                    {
                        label: 'Total Pemilihan',
                        value: stats.totalElections,
                        caption: `${stats.activeElections} sedang berlangsung aktif`,
                        captionTone: 'positive',
                        icon: 'ballot',
                        tone: 'coral',
                    },
                    {
                        label: 'Suara Sah Masuk',
                        value: stats.totalVotes,
                        caption: `Partisipasi ${turnoutPct}% dari ${stats.totalVoters} pemilih`,
                        captionTone: 'positive',
                        icon: 'check',
                        tone: 'emerald',
                    },
                    {
                        label: 'Kode Terkirim / Pending',
                        value: `${stats.codesSent + stats.codesUsed} / ${stats.codesPending}`,
                        caption: `${stats.codesUsed} pemilih telah menggunakan kodenya`,
                        captionTone: 'neutral',
                        icon: 'mail',
                        tone: 'amber',
                    },
                    {
                        label: 'Kandidat Terdaftar',
                        value: stats.totalCandidates,
                        caption: 'Siap dipilih di bilik suara publik',
                        captionTone: 'neutral',
                        icon: 'users',
                        tone: 'rose',
                    },
                ]}
            />

            {/* Middle Analytics Grid (matching CRMS 3-6-3 ratio) */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-3">
                    <MiniSlotBarCard
                        title="Alur Persiapan"
                        badgeLabel="Tahap"
                        points={codeStageSlots}
                        footnote={`${stats.codesPending} email belum dikirim kode`}
                    />
                </div>

                <div className="lg:col-span-6">
                    <ActivityColumnChartCard
                        title="Partisipasi Suara per Pemilihan"
                        headlineValue={stats.totalVotes}
                        headlineCaption={`${turnoutPct}% tingkat partisipasi keseluruhan`}
                        filterLabel="Semua Acara"
                        legendLabel="Suara Sah"
                        points={electionVoteBars}
                    />
                </div>

                <div className="lg:col-span-3">
                    <DonutBreakdownCard
                        title="Status Kode Pemilih"
                        filterLabel="Organisasi"
                        centerLabel="Pemilih"
                        segments={[
                            {
                                label: 'Sudah Memilih',
                                value: stats.codesUsed,
                                color: '#2563EB',
                            },
                            {
                                label: 'Kode Terkirim',
                                value: stats.codesSent,
                                color: '#F59E0B',
                            },
                            {
                                label: 'Belum Dikirim',
                                value: stats.codesPending,
                                color: '#E33E2B',
                            },
                        ]}
                    />
                </div>
            </section>

            {/* Bottom 3 List Cards */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <ListCardPanel
                    title="Acara Pemilihan Organisasi"
                    viewAllHref="/elections"
                    isEmpty={filteredElections.length === 0}
                    emptyText="Belum ada acara pemilihan dibuat."
                >
                    {filteredElections.slice(0, 5).map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                        >
                            <div className="min-w-0">
                                <Link
                                    href={`/elections/${item.id}/results`}
                                    className="block truncate text-xs font-bold text-slate-900 hover:text-[#E33E2B]"
                                >
                                    {item.title}
                                </Link>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                    <span>{item.candidates_count} kandidat</span>
                                    <span>•</span>
                                    <span>
                                        {item.votes_cast}/{item.voters_total} suara
                                    </span>
                                </div>
                            </div>
                            <StatusBadge status={item.status} />
                        </div>
                    ))}
                </ListCardPanel>

                <ListCardPanel
                    title="Antrean Kode Pemilih"
                    viewAllHref="/elections"
                    isEmpty={filteredPending.length === 0}
                    emptyText="Seluruh kode pemilih telah digunakan."
                >
                    {filteredPending.slice(0, 5).map((voter) => (
                        <div
                            key={voter.id}
                            className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                        >
                            <div className="min-w-0">
                                <div className="truncate text-xs font-bold text-slate-900">{voter.email}</div>
                                <div className="mt-0.5 truncate text-[11px] text-slate-500">{voter.election_title}</div>
                            </div>
                            <Link
                                href={`/elections/${voter.election_id}/voters`}
                                className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10.5px] font-semibold text-slate-700 hover:border-[#E33E2B]/40 hover:text-[#E33E2B]"
                            >
                                Kelola
                            </Link>
                        </div>
                    ))}
                </ListCardPanel>

                <ListCardPanel
                    title="Aktivitas Audit Terbaru"
                    viewAllHref="/audit-logs"
                    isEmpty={recentLogs.length === 0}
                    emptyText="Belum ada aktivitas tercatat."
                >
                    {recentLogs.slice(0, 5).map((log) => (
                        <div key={log.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                            <div className="min-w-0">
                                <div className="truncate font-mono text-[11px] font-bold text-slate-900">
                                    {log.action}
                                </div>
                                <div className="mt-0.5 text-[10.5px] text-slate-500">{log.created_at}</div>
                            </div>
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                                #{log.id}
                            </span>
                        </div>
                    ))}
                </ListCardPanel>
            </section>
        </DashboardLayout>
    );
}
