import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import {
    ActivityColumnChartCard,
    DonutBreakdownCard,
    KpiCardGrid,
    ListCardPanel,
    MiniSlotBarCard,
    StatusBadge,
    WelcomeBanner,
} from '../../components/dashboard/DashboardPrimitives';
import type { ActiveElectionAdminRow, AdminStats, OrgOverviewRow, SharedPageProps } from '../../types/suarakita';

interface AdminDashboardProps extends SharedPageProps {
    stats: AdminStats;
    organizations: OrgOverviewRow[];
    elections: ActiveElectionAdminRow[];
}

export default function AdminDashboard({ stats, organizations, elections }: AdminDashboardProps) {
    const { props } = usePage<SharedPageProps>();
    const [search, setSearch] = useState('');
    const userName = props.auth?.user?.name?.split(' ')[0] ?? 'Admin';

    const filteredOrgs = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return organizations;
        return organizations.filter((org) => org.name.toLowerCase().includes(q) || org.slug.toLowerCase().includes(q));
    }, [organizations, search]);

    const filteredElections = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return elections;
        return elections.filter(
            (item) => item.title.toLowerCase().includes(q) || item.organization_name.toLowerCase().includes(q),
        );
    }, [elections, search]);

    const suspendedCount = organizations.filter((o) => o.is_suspended).length;
    const peakElections = Math.max(...organizations.map((o) => o.elections_count), 1);

    const orgSlotPoints = organizations.slice(0, 7).map((org, idx) => ({
        label: org.slug.slice(0, 4).toUpperCase() || `O${idx + 1}`,
        value: Math.max(1, org.elections_count),
        maxCapacity: peakElections,
        highlight: org.elections_count === peakElections,
    }));

    const fallbackSlots =
        orgSlotPoints.length > 0
            ? orgSlotPoints
            : [
                  { label: 'BEM', value: 2, highlight: true },
                  { label: 'KOP', value: 1 },
                  { label: 'HIM', value: 1 },
              ];

    const platformColumns = [
        { label: 'Org Aktif', value: stats.activeOrgs, maxCapacity: Math.max(stats.totalOrgs, 1) },
        { label: 'Suspended', value: suspendedCount, maxCapacity: Math.max(stats.totalOrgs, 1) },
        {
            label: 'Pemilihan',
            value: stats.activeElections,
            maxCapacity: Math.max(stats.activeElections + 2, 3),
        },
        {
            label: 'Kode Terbit',
            value: stats.totalCodes,
            maxCapacity: Math.max(stats.totalCodes, 1),
        },
        {
            label: 'Terkirim',
            value: stats.codesSent,
            maxCapacity: Math.max(stats.totalCodes, 1),
        },
        {
            label: 'Antrean',
            value: stats.pendingJobs,
            maxCapacity: Math.max(stats.pendingJobs + stats.failedJobs + 1, 5),
        },
    ];

    return (
        <DashboardLayout
            title="Dashboard Super Admin"
            subtitle="Kendali penuh platform SuaraKita: organisasi, kepatuhan anti-spam, dan antrean email."
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari organisasi atau acara..."
            headerActions={
                <span className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-2xs">
                    Platform Gratis • 2026
                </span>
            }
        >
            <Head title="Super Admin — SuaraKita" />

            <WelcomeBanner
                greeting={`Selamat Datang Kembali, ${userName}`}
                subtitle={`${stats.activeElections} acara pemilihan sedang aktif di ${stats.activeOrgs} organisasi terverifikasi (${stats.pendingJobs} antrean email menunggu).`}
                primaryCta={{ label: 'Kelola Organisasi', href: '/admin/organizations' }}
                secondaryCta={{ label: 'Monitor Antrean', href: '/admin/jobs' }}
            />

            <KpiCardGrid
                items={[
                    {
                        label: 'Total Organisasi',
                        value: stats.totalOrgs,
                        caption: `${stats.activeOrgs} organisasi aktif beroperasi`,
                        captionTone: 'positive',
                        icon: 'building',
                        tone: 'coral',
                    },
                    {
                        label: 'Pemilihan Aktif',
                        value: stats.activeElections,
                        caption: 'Pemungutan suara berjalan aman',
                        captionTone: 'positive',
                        icon: 'ballot',
                        tone: 'emerald',
                    },
                    {
                        label: 'Kode Voting Diterbitkan',
                        value: stats.totalCodes,
                        caption: `${stats.codesSent} kode sudah dikirim ke email`,
                        captionTone: 'neutral',
                        icon: 'key',
                        tone: 'amber',
                    },
                    {
                        label: 'Job Gagal / Antrean',
                        value: `${stats.failedJobs} / ${stats.pendingJobs}`,
                        caption:
                            stats.failedJobs > 0
                                ? 'Perlu pengecekan di Monitor Antrean'
                                : 'Antrean pengiriman berjalan lancar',
                        captionTone: stats.failedJobs > 0 ? 'negative' : 'positive',
                        icon: 'queue',
                        tone: 'rose',
                    },
                ]}
            />

            {/* Middle Analytics Row matching CRMS 3-6-3 grid */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-3">
                    <MiniSlotBarCard
                        title="Organisasi Teraktif"
                        badgeLabel="Acara"
                        points={fallbackSlots}
                        footnote={`${stats.totalOrgs} organisasi tercatat di platform`}
                    />
                </div>

                <div className="lg:col-span-6">
                    <ActivityColumnChartCard
                        title="Ringkasan Kapasitas Platform"
                        headlineValue={stats.totalCodes}
                        headlineCaption={`${stats.codesSent} kode voting terdistribusi`}
                        filterLabel="Real-time"
                        legendLabel="Volume Data"
                        points={platformColumns}
                    />
                </div>

                <div className="lg:col-span-3">
                    <DonutBreakdownCard
                        title="Status Organisasi"
                        filterLabel="Platform"
                        centerLabel="Organisasi"
                        segments={[
                            {
                                label: 'Aktif Normal',
                                value: stats.activeOrgs,
                                color: '#2563EB',
                            },
                            {
                                label: 'Ditangguhkan',
                                value: suspendedCount,
                                color: '#E33E2B',
                            },
                            {
                                label: 'Pemilihan Live',
                                value: stats.activeElections,
                                color: '#F59E0B',
                            },
                        ]}
                    />
                </div>
            </section>

            {/* Bottom 3 List Cards */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <ListCardPanel
                    title="Pemilihan Terbaru"
                    viewAllHref="/admin/organizations"
                    isEmpty={filteredElections.length === 0}
                    emptyText="Belum ada acara pemilihan yang cocok."
                >
                    {filteredElections.slice(0, 5).map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                        >
                            <div className="min-w-0">
                                <Link
                                    href={`/vote/${item.slug}`}
                                    className="block truncate text-xs font-bold text-slate-900 hover:text-[#E33E2B]"
                                >
                                    {item.title}
                                </Link>
                                <p className="mt-0.5 truncate text-[11px] text-slate-500">{item.organization_name}</p>
                            </div>
                            <StatusBadge status={item.status} />
                        </div>
                    ))}
                </ListCardPanel>

                <ListCardPanel
                    title="Organisasi Terdaftar"
                    viewAllHref="/admin/organizations"
                    isEmpty={filteredOrgs.length === 0}
                    emptyText="Belum ada organisasi terdaftar."
                >
                    {filteredOrgs.slice(0, 5).map((org) => (
                        <div key={org.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                            <div className="min-w-0">
                                <div className="truncate text-xs font-bold text-slate-900">{org.name}</div>
                                <div className="mt-0.5 text-[11px] text-slate-500">
                                    {org.elections_count} acara • {org.members_count} panitia
                                </div>
                            </div>
                            <StatusBadge status={org.is_suspended ? 'suspended' : 'healthy'} />
                        </div>
                    ))}
                </ListCardPanel>

                <ListCardPanel
                    title="Moderasi & Aksi Cepat"
                    viewAllHref="/admin/jobs"
                    viewAllLabel="Lihat Job"
                    isEmpty={filteredOrgs.length === 0}
                >
                    {filteredOrgs.slice(0, 5).map((org) => (
                        <div key={org.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                            <div className="min-w-0">
                                <div className="truncate text-xs font-bold text-slate-900">{org.name}</div>
                                <div className="mt-0.5 font-mono text-[10.5px] text-slate-400">/{org.slug}</div>
                            </div>
                            <Form action={`/admin/organizations/${org.id}/toggle-suspend`} method="post">
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-50 ${
                                            org.is_suspended
                                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                : 'bg-red-50 text-[#E33E2B] hover:bg-red-100'
                                        }`}
                                    >
                                        {org.is_suspended ? 'Aktifkan' : 'Tangguhkan'}
                                    </button>
                                )}
                            </Form>
                        </div>
                    ))}
                </ListCardPanel>
            </section>
        </DashboardLayout>
    );
}
