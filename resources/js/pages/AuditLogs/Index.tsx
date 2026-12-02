import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import type { AuditLogRow, SharedPageProps } from '../../types/suarakita';

interface AuditLogsProps extends SharedPageProps {
    logs: AuditLogRow[];
}

export default function AuditLogsIndex({ logs }: AuditLogsProps) {
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return logs;
        return logs.filter(
            (log) => log.action.toLowerCase().includes(q) || (log.ip_hash ?? '').toLowerCase().includes(q),
        );
    }, [logs, search]);

    return (
        <DashboardLayout
            title="Audit Log & Jejak Integritas"
            subtitle="Catatan kronologis setiap aksi penting tanpa menyimpan pilihan suara maupun alamat IP mentah."
            breadcrumbLabel="Workspace / Audit Log"
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Filter jenis aktivitas audit..."
        >
            <Head title="Audit Log — SuaraKita" />

            <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="border-b border-slate-100 px-5 py-3.5">
                    <h2 className="text-sm font-bold text-slate-900">50 Aktivitas Terbaru Organisasi</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                        <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">Aktivitas</th>
                                <th className="px-4 py-3">Acara ID</th>
                                <th className="px-4 py-3">IP Hash (SHA-256)</th>
                                <th className="px-4 py-3">Waktu</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-400">
                                        Belum ada jejak audit tercatat.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 font-mono text-slate-500">#{log.id}</td>
                                        <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                                            {log.action}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600 tabular-nums">
                                            {log.election_id ? `#${log.election_id}` : '—'}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                                            {log.ip_hash ? `${log.ip_hash.slice(0, 14)}…` : '—'}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 tabular-nums">{log.created_at}</td>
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
