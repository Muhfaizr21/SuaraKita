import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardIcon } from '../../components/dashboard/Icon';
import { KpiCardGrid, StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { OrganizationSummary, PublicElectionSummary, SharedPageProps } from '../../types/suarakita';

interface OrganizationSpaceProps extends SharedPageProps {
    organization: OrganizationSummary;
    elections: PublicElectionSummary[];
}

export default function OrganizationSpace({ organization, elections }: OrganizationSpaceProps) {
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return elections;
        return elections.filter(
            (e) =>
                e.title.toLowerCase().includes(q) ||
                e.slug.toLowerCase().includes(q) ||
                (e.description ?? '').toLowerCase().includes(q),
        );
    }, [elections, search]);

    const activeCount = elections.filter((e) => e.status === 'active').length;
    const closedCount = elections.filter((e) => e.status === 'closed').length;

    const orgInitials = organization.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');

    return (
        <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-slate-900 antialiased">
            <Head title={`Ruang Pemilih: ${organization.name} — SuaraKita`} />

            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/vote"
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E33E2B] text-white shadow-xs"
                            title="Ganti Ruang Organisasi"
                        >
                            <DashboardIcon name="ballot" className="h-4.5 w-4.5" />
                        </Link>
                        <div>
                            <div className="text-sm font-bold tracking-tight text-slate-900">{organization.name}</div>
                            <div className="font-mono text-[10.5px] font-medium text-slate-500">
                                /ruang/{organization.slug}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/vote"
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Ganti Ruang
                        </Link>
                        <Link
                            href="/login"
                            className="rounded-lg bg-[#0D0E12] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                            Masuk Panitia
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
                {/* Branded Organization Banner */}
                <section className="relative overflow-hidden rounded-2xl bg-[#0D0E12] px-6 py-7 text-white shadow-sm">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 -right-10 h-52 w-52 rounded-full bg-[#E33E2B]/20 blur-3xl"
                    />
                    <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E33E2B] text-base font-extrabold text-white shadow-sm">
                                {orgInitials || 'SK'}
                            </div>
                            <div>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                                    Ruang Pemilihan Resmi • Terisolasi
                                </span>
                                <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                                    {organization.name}
                                </h1>
                                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                                    Halaman ini hanya menampilkan acara pemilihan resmi milik{' '}
                                    <strong className="text-white">{organization.name}</strong>. Pilih bilik suara Anda
                                    dan masukkan kode voting dari email resmi peserta.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <KpiCardGrid
                    items={[
                        {
                            label: 'Pemilihan Berlangsung',
                            value: activeCount,
                            caption: 'Siap menerima suara dengan kode unik email',
                            captionTone: activeCount > 0 ? 'positive' : 'neutral',
                            icon: 'ballot',
                            tone: 'coral',
                        },
                        {
                            label: 'Pemilihan Selesai',
                            value: closedCount,
                            caption: 'Tersedia arsip rekapitulasi resmi',
                            captionTone: 'neutral',
                            icon: 'history',
                            tone: 'blue',
                        },
                        {
                            label: 'Ruang Organisasi',
                            value: organization.slug.toUpperCase(),
                            caption: 'Terisolasi penuh dari organisasi lain',
                            captionTone: 'positive',
                            icon: 'shield',
                            tone: 'emerald',
                        },
                        {
                            label: 'Sistem Verifikasi',
                            value: 'CSPRNG',
                            caption: '1 Kode Email = 1 Suara Sah (Anonim)',
                            captionTone: 'neutral',
                            icon: 'key',
                            tone: 'amber',
                        },
                    ]}
                />

                {/* Search & Title */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-base font-bold text-slate-900">
                        Daftar Pemilihan {organization.name} ({filtered.length})
                    </h2>
                    <div className="relative w-full sm:max-w-xs">
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                            <DashboardIcon name="search" className="h-4 w-4" />
                        </span>
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul pemilihan..."
                            className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#E33E2B] focus:outline-hidden"
                        />
                    </div>
                </div>

                {/* Elections List */}
                {filtered.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                        Belum ada acara pemilihan aktif atau selesai di ruang {organization.name}.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {filtered.map((item) => (
                            <article
                                key={item.id}
                                className="flex flex-col justify-between rounded-xl border border-slate-200/80 border-t-2 border-t-[#E33E2B] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:shadow-sm"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-[11px] font-medium text-slate-400">
                                            /vote/{item.slug}
                                        </span>
                                        <StatusBadge status={item.status} />
                                    </div>
                                    <h3 className="mt-2 text-lg font-bold text-slate-900">{item.title}</h3>
                                    {item.description && (
                                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                            {item.description}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                                    {item.status === 'active' ? (
                                        <Link
                                            href={`/vote/${item.slug}`}
                                            className="rounded-lg bg-[#E33E2B] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#c93322]"
                                        >
                                            Masuk Bilik Suara →
                                        </Link>
                                    ) : (
                                        <Link
                                            href={`/vote/${item.slug}`}
                                            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                        >
                                            Detail Bilik
                                        </Link>
                                    )}
                                    <Link
                                        href={`/vote/${item.slug}/results`}
                                        className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Rekapitulasi Hasil
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>

            <footer className="border-t border-slate-200/80 bg-white py-4 text-center text-xs text-slate-500">
                Ruang Resmi {organization.name} • Ditenagai oleh SuaraKita (100% Gratis)
            </footer>
        </div>
    );
}
