import { Head, Link } from '@inertiajs/react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { KpiCardGrid } from '../../components/dashboard/DashboardPrimitives';
import type { FailedJobRow, SharedPageProps } from '../../types/suarakita';

interface AdminJobsProps extends SharedPageProps {
    pendingCount: number;
    failedJobs: FailedJobRow[];
}

export default function AdminJobs({ pendingCount, failedJobs }: AdminJobsProps) {
    return (
        <DashboardLayout
            title="Monitor Antrean Email & Job"
            subtitle="Pantau status pengiriman kode unik email pemilih dan daftar job yang gagal diproses."
            breadcrumbLabel="Super Admin / Antrean & Job"
            headerActions={
                <Link
                    href="/admin"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                    ← Kembali ke Overview
                </Link>
            }
        >
            <Head title="Monitor Antrean — Super Admin" />

            <KpiCardGrid
                items={[
                    {
                        label: 'Job Menunggu di Antrean',
                        value: pendingCount,
                        caption: 'Diproses oleh background worker Laravel Rust',
                        captionTone: 'neutral',
                        icon: 'queue',
                        tone: 'amber',
                    },
                    {
                        label: 'Job Gagal Tercatat',
                        value: failedJobs.length,
                        caption:
                            failedJobs.length === 0
                                ? 'Tidak ada kegagalan antrean terbaru'
                                : 'Periksa log error di tabel bawah',
                        captionTone: failedJobs.length === 0 ? 'positive' : 'negative',
                        icon: 'alert',
                        tone: 'rose',
                    },
                    {
                        label: 'Status Mail Worker',
                        value: 'Siap',
                        caption: 'Antrean non-blocking aktif',
                        captionTone: 'positive',
                        icon: 'mail',
                        tone: 'emerald',
                    },
                    {
                        label: 'Privasi Token',
                        value: 'Terlindungi',
                        caption: 'Kode unik di-hash SHA-256 + pepper',
                        captionTone: 'positive',
                        icon: 'shield',
                        tone: 'coral',
                    },
                ]}
            />

            <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="border-b border-slate-100 px-5 py-3.5">
                    <h2 className="text-sm font-bold text-slate-900">Riwayat Failed Jobs (30 Terakhir)</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                        <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">Queue</th>
                                <th className="px-4 py-3">Ringkasan Error</th>
                                <th className="px-4 py-3">Waktu Gagal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {failedJobs.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-4 py-10 text-center text-xs text-slate-400">
                                        Seluruh antrean berjalan normal tanpa job yang gagal.
                                    </td>
                                </tr>
                            ) : (
                                failedJobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 font-mono font-bold text-slate-700">#{job.id}</td>
                                        <td className="px-4 py-3 font-medium text-slate-800">{job.queue}</td>
                                        <td className="max-w-xl px-4 py-3 font-mono text-[11px] text-rose-700">
                                            {job.exception}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 tabular-nums">{job.failed_at}</td>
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
