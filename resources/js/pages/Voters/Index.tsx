import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { DashboardIcon } from '../../components/dashboard/Icon';
import { KpiCardGrid, StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { ElectionFilterOption, SharedPageProps, VoterDirectoryRow } from '../../types/suarakita';

interface VotersDirectoryProps extends SharedPageProps {
    voters: VoterDirectoryRow[];
    elections: ElectionFilterOption[];
    stats: {
        totalVoters: number;
        votedCount: number;
        sentCount: number;
        pendingCount: number;
    };
}

export default function VotersDirectory({ voters, elections, stats }: VotersDirectoryProps) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'used' | 'sent' | 'pending'>('all');
    const [electionFilter, setElectionFilter] = useState<string>('all');

    const rows = useMemo(() => {
        const q = search.trim().toLowerCase();
        return voters.filter((item) => {
            const matchSearch =
                !q || item.email.toLowerCase().includes(q) || item.election_title.toLowerCase().includes(q);
            const matchStatus = statusFilter === 'all' || item.status === statusFilter;
            const matchElection = electionFilter === 'all' || String(item.election_id) === electionFilter;
            return matchSearch && matchStatus && matchElection;
        });
    }, [voters, search, statusFilter, electionFilter]);

    const turnoutPct = stats.totalVoters > 0 ? Math.round((stats.votedCount / stats.totalVoters) * 100) : 0;

    return (
        <DashboardLayout
            title="Daftar Pemilih & Partisipasi Gmail"
            subtitle="Pantau siapa saja peserta yang sudah memilih, waktu keikutsertaannya, dan status pengiriman kode email."
            breadcrumbLabel="Workspace / Pemilih & Gmail"
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari alamat Gmail atau judul acara..."
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    {electionFilter !== 'all' && (
                        <a
                            href={`/elections/${electionFilter}/voters/export/csv`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            <DashboardIcon name="download" className="h-3.5 w-3.5" />
                            <span>Unduh Daftar Hadir CSV</span>
                        </a>
                    )}
                    <Link
                        href="/elections"
                        className="rounded-lg bg-[#E33E2B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#c93322]"
                    >
                        Kelola Acara &amp; Impor Email
                    </Link>
                </div>
            }
        >
            <Head title="Pemilih & Partisipasi Gmail — SuaraKita" />

            <KpiCardGrid
                items={[
                    {
                        label: 'Total Pemilih Terdaftar',
                        value: stats.totalVoters,
                        caption: 'Seluruh Gmail peserta di organisasi ini',
                        captionTone: 'neutral',
                        icon: 'users',
                        tone: 'coral',
                    },
                    {
                        label: 'Sudah Memilih (Sah)',
                        value: stats.votedCount,
                        caption: `${turnoutPct}% partisipasi telah menggunakan hak suara`,
                        captionTone: 'positive',
                        icon: 'check',
                        tone: 'emerald',
                    },
                    {
                        label: 'Kode Terkirim (Menunggu)',
                        value: stats.sentCount,
                        caption: 'Sudah menerima email kode, belum mencoblos',
                        captionTone: 'neutral',
                        icon: 'mail',
                        tone: 'blue',
                    },
                    {
                        label: 'Belum Kirim Kode',
                        value: stats.pendingCount,
                        caption: 'Menunggu panitia mengirim undangan kode',
                        captionTone: stats.pendingCount > 0 ? 'negative' : 'positive',
                        icon: 'clock',
                        tone: 'amber',
                    },
                ]}
            />

            {/* Ballot Secrecy Info Banner */}
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
                <DashboardIcon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p className="leading-relaxed">
                    <strong>Prinsip Luber &amp; Kerahasiaan Suara:</strong> Daftar ini menampilkan{' '}
                    <strong>siapa saja yang sudah memilih (Gmail + waktu memilih)</strong> untuk keperluan absensi dan
                    audit partisipasi. Pilihan kandidat masing-masing pemilih tetap terpisah secara kriptografis dan
                    tidak dapat dilihat oleh panitia.
                </p>
            </div>

            {/* Filter Toolbar + Table */}
            <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-1.5">
                        {(
                            [
                                ['all', 'Semua'],
                                ['used', 'Sudah Memilih'],
                                ['sent', 'Kode Terkirim'],
                                ['pending', 'Belum Kirim'],
                            ] as const
                        ).map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setStatusFilter(key)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                    statusFilter === key
                                        ? 'bg-[#0D0E12] text-white'
                                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <select
                        aria-label="Filter berdasarkan acara pemilihan"
                        value={electionFilter}
                        onChange={(e) => setElectionFilter(e.target.value)}
                        className="h-9 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs font-semibold text-slate-800 focus:border-[#E33E2B] focus:bg-white focus:outline-hidden"
                    >
                        <option value="all">Semua Acara Pemilihan ({elections.length})</option>
                        {elections.map((el) => (
                            <option key={el.id} value={String(el.id)}>
                                {el.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                        <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Email / Gmail Pemilih</th>
                                <th className="px-4 py-3">Acara Pemilihan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Waktu Kirim Kode</th>
                                <th className="px-4 py-3">Waktu Memilih</th>
                                <th className="px-4 py-3 text-right">Kelola</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-400">
                                        Tidak ada data pemilih yang sesuai dengan filter saat ini.
                                    </td>
                                </tr>
                            ) : (
                                rows.map((row) => (
                                    <tr key={row.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3.5 font-semibold text-slate-900">{row.email}</td>
                                        <td className="px-4 py-3.5">
                                            <Link
                                                href={`/elections/${row.election_id}/results`}
                                                className="font-medium text-slate-700 hover:text-[#E33E2B]"
                                            >
                                                {row.election_title}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <StatusBadge status={row.status} />
                                        </td>
                                        <td className="px-4 py-3.5 text-[11px] text-slate-500 tabular-nums">
                                            {row.sent_at ?? '—'}
                                        </td>
                                        <td className="px-4 py-3.5 text-[11px] font-medium text-emerald-700 tabular-nums">
                                            {row.used_at ?? '—'}
                                        </td>
                                        <td className="px-4 py-3.5 text-right">
                                            <Link
                                                href={`/elections/${row.election_id}/voters`}
                                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#E33E2B]/40 hover:text-[#E33E2B]"
                                            >
                                                Detail &amp; Kode
                                            </Link>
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
