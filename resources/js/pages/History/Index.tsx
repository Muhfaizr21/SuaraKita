import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import type { HistorySummary, SharedPageProps } from '../../types/suarakita';

interface HistoryIndexProps extends SharedPageProps {
    history: HistorySummary[];
}

export default function HistoryIndex({ history }: HistoryIndexProps) {
    const [search, setSearch] = useState('');

    const rows = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return history;
        return history.filter(
            (item) => item.title.toLowerCase().includes(q) || item.winner_name.toLowerCase().includes(q),
        );
    }, [history, search]);

    return (
        <DashboardLayout
            title="Arsip Riwayat Pemilihan"
            subtitle="Daftar acara pemilihan yang telah ditutup resmi beserta pemenang dan rekapitulasi akhir."
            breadcrumbLabel="Workspace / Arsip Riwayat"
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari acara selesai atau pemenang..."
            headerActions={
                <Link
                    href="/elections"
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                    Lihat Acara Aktif →
                </Link>
            }
        >
            <Head title="Arsip Riwayat — SuaraKita" />

            {rows.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                    Belum ada pemilihan yang telah selesai.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {rows.map((item) => (
                        <article
                            key={item.id}
                            className="flex flex-col justify-between rounded-xl border border-slate-200/80 border-t-2 border-t-[#E33E2B] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                                        Selesai Resmi
                                    </span>
                                    <span className="font-mono text-[11px] text-slate-400">{item.ends_at}</span>
                                </div>
                                <h3 className="mt-2.5 text-base font-bold text-slate-900">{item.title}</h3>
                                <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50/80 p-3">
                                    <div className="text-[11px] font-medium text-slate-500">Peraih Suara Terbanyak</div>
                                    <div className="mt-0.5 text-sm font-bold text-slate-900">{item.winner_name}</div>
                                    <div className="mt-1 text-xs font-semibold text-[#E33E2B]">
                                        {item.winner_votes} suara dari {item.total_votes} suara sah (
                                        {item.turnout_percent}% partisipasi)
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                                <Link
                                    href={`/elections/${item.id}/results`}
                                    className="rounded-lg bg-[#0D0E12] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                                >
                                    Detail Rekapitulasi
                                </Link>
                                <a
                                    href={`/elections/${item.id}/export/csv`}
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Unduh CSV
                                </a>
                                <Link
                                    href={`/vote/${item.slug}/results`}
                                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                    Hasil Publik
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
}
