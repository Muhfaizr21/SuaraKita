import { Form, Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { OrgOverviewRow, SharedPageProps } from '../../types/suarakita';

interface AdminOrganizationsProps extends SharedPageProps {
    organizations: OrgOverviewRow[];
}

export default function AdminOrganizations({ organizations }: AdminOrganizationsProps) {
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'suspended'>('all');

    const rows = useMemo(() => {
        const q = search.trim().toLowerCase();
        return organizations.filter((org) => {
            const matchesSearch = !q || org.name.toLowerCase().includes(q) || org.slug.toLowerCase().includes(q);
            const matchesStatus =
                filterStatus === 'all' ||
                (filterStatus === 'active' && !org.is_suspended) ||
                (filterStatus === 'suspended' && org.is_suspended);
            return matchesSearch && matchesStatus;
        });
    }, [organizations, search, filterStatus]);

    return (
        <DashboardLayout
            title="Direktori Organisasi"
            subtitle="Pantau seluruh organisasi pengguna SuaraKita dan lakukan moderasi anti-spam bila diperlukan."
            breadcrumbLabel="Super Admin / Organisasi"
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari nama atau slug organisasi..."
            headerActions={
                <div className="flex items-center gap-2">
                    {(['all', 'active', 'suspended'] as const).map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() => setFilterStatus(status)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                filterStatus === status
                                    ? 'bg-[#0D0E12] text-white'
                                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            {status === 'all' ? 'Semua' : status === 'active' ? 'Aktif' : 'Ditangguhkan'}
                        </button>
                    ))}
                    <Link
                        href="/admin"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        ← Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Kelola Organisasi — Super Admin" />

            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                        <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Organisasi</th>
                                <th className="px-4 py-3">Slug</th>
                                <th className="px-4 py-3">Jumlah Acara</th>
                                <th className="px-4 py-3">Anggota Panitia</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Moderasi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-400">
                                        Tidak ada organisasi yang sesuai filter pencarian.
                                    </td>
                                </tr>
                            ) : (
                                rows.map((org) => (
                                    <tr key={org.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3.5 font-bold text-slate-900">{org.name}</td>
                                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500">{org.slug}</td>
                                        <td className="px-4 py-3.5 font-semibold text-slate-800 tabular-nums">
                                            {org.elections_count}
                                        </td>
                                        <td className="px-4 py-3.5 font-semibold text-slate-800 tabular-nums">
                                            {org.members_count}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <StatusBadge status={org.is_suspended ? 'suspended' : 'healthy'} />
                                        </td>
                                        <td className="px-4 py-3.5 text-right">
                                            <Form
                                                action={`/admin/organizations/${org.id}/toggle-suspend`}
                                                method="post"
                                            >
                                                {({ processing }) => (
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition disabled:opacity-50 ${
                                                            org.is_suspended
                                                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                                : 'bg-[#E33E2B] text-white hover:bg-[#c93322]'
                                                        }`}
                                                    >
                                                        {org.is_suspended
                                                            ? 'Aktifkan Kembali'
                                                            : 'Tangguhkan Organisasi'}
                                                    </button>
                                                )}
                                            </Form>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
}
