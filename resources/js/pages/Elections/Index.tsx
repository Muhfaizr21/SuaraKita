import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { ElectionListRow, SharedPageProps } from '../../types/suarakita';

interface ElectionsIndexProps extends SharedPageProps {
    elections: ElectionListRow[];
}

export default function ElectionsIndex({ elections }: ElectionsIndexProps) {
    const { props } = usePage<SharedPageProps>();
    const org = props.auth?.organization;
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(elections.length === 0);
    const [copied, setCopied] = useState(false);

    const copyOrgRoom = () => {
        if (!org || typeof window === 'undefined' || !navigator.clipboard) return;
        void navigator.clipboard.writeText(`${window.location.origin}/ruang/${org.slug}`).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        });
    };

    const rows = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return elections;
        return elections.filter((item) => item.title.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q));
    }, [elections, search]);

    return (
        <DashboardLayout
            title="Daftar Acara Pemilihan"
            subtitle="Buat pemilihan baru, atur daftar kandidat, kirim kode email pemilih, dan buka bilik suara."
            breadcrumbLabel="Workspace / Pemilihan"
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari judul atau slug acara..."
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    {org && (
                        <button
                            type="button"
                            onClick={copyOrgRoom}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            {copied ? 'Link Ruang Tersalin!' : `Salin Ruang (/ruang/${org.slug})`}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setShowForm((prev) => !prev)}
                        className="rounded-lg bg-[#E33E2B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#c93322]"
                    >
                        {showForm ? 'Tutup Form' : '+ Buat Pemilihan Baru'}
                    </button>
                </div>
            }
        >
            <Head title="Pemilihan — SuaraKita" />

            {showForm && (
                <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                    <h2 className="text-sm font-bold text-slate-900">Buat Acara Pemilihan Baru (100% Gratis)</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Acara dimulai dalam status Draft agar Anda dapat melengkapi kandidat &amp; pemilih sebelum
                        diaktifkan.
                    </p>

                    <Form
                        action="/elections"
                        method="post"
                        onSuccess={() => setShowForm(false)}
                        className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label
                                        htmlFor="election-title"
                                        className="block text-xs font-semibold text-slate-800"
                                    >
                                        Judul Pemilihan
                                    </label>
                                    <input
                                        id="election-title"
                                        name="title"
                                        type="text"
                                        required
                                        placeholder="Contoh: Pemilihan Ketua BEM 2026"
                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                    />
                                    {errors.title && (
                                        <p className="mt-1 text-[11px] font-medium text-[#E33E2B]">{errors.title}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="election-slug"
                                            className="block text-xs font-semibold text-slate-800"
                                        >
                                            Slug URL (Opsional)
                                        </label>
                                        <input
                                            id="election-slug"
                                            name="slug"
                                            type="text"
                                            placeholder="otomatis-jika-kosong"
                                            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="election-duration"
                                            className="block text-xs font-semibold text-slate-800"
                                        >
                                            Durasi (Jam)
                                        </label>
                                        <input
                                            id="election-duration"
                                            name="duration_hours"
                                            type="number"
                                            min={1}
                                            max={720}
                                            defaultValue={24}
                                            required
                                            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                        />
                                    </div>
                                </div>

                                <div className="sm:col-span-2">
                                    <label
                                        htmlFor="election-desc"
                                        className="block text-xs font-semibold text-slate-800"
                                    >
                                        Deskripsi Singkat
                                    </label>
                                    <textarea
                                        id="election-desc"
                                        name="description"
                                        rows={2}
                                        placeholder="Jelaskan tujuan pemilihan dan tata cara singkat untuk peserta..."
                                        className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                    />
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                                        <input
                                            name="hide_live_results"
                                            type="checkbox"
                                            value="1"
                                            defaultChecked
                                            className="h-4 w-4 rounded border-slate-300 accent-[#E33E2B]"
                                        />
                                        Sembunyikan hitung cepat publik hingga pemilihan selesai
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-lg bg-[#0D0E12] px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan Draft Pemilihan'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                </section>
            )}

            <div className="grid grid-cols-1 gap-4">
                {rows.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                        Belum ada acara pemilihan ditemukan. Klik tombol &ldquo;+ Buat Pemilihan Baru&rdquo; untuk
                        memulai.
                    </div>
                ) : (
                    rows.map((item) => (
                        <article
                            key={item.id}
                            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                        >
                            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <StatusBadge status={item.status} />
                                        <span className="font-mono text-[11px] text-slate-400">/vote/{item.slug}</span>
                                        {item.hide_live_results && (
                                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-medium text-amber-800">
                                                Hasil Sementara Privat
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="mt-2 text-base font-bold text-slate-900">{item.title}</h3>
                                    {item.description && (
                                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.description}</p>
                                    )}
                                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                                        <span>{item.candidates_count} Kandidat</span>
                                        <span>{item.voters_count} Pemilih Terdaftar</span>
                                        <span className="font-bold text-slate-900">{item.votes_count} Suara Masuk</span>
                                    </div>
                                </div>

                                {/* Sub-resource Navigation + State Actions */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                        href={`/elections/${item.id}/candidates`}
                                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Kandidat
                                    </Link>
                                    <Link
                                        href={`/elections/${item.id}/voters`}
                                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Pemilih &amp; Kode
                                    </Link>
                                    <Link
                                        href={`/elections/${item.id}/results`}
                                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Hasil
                                    </Link>
                                    <Link
                                        href={`/vote/${item.slug}`}
                                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#E33E2B]/40 hover:text-[#E33E2B]"
                                    >
                                        Bilik Suara
                                    </Link>

                                    {item.status === 'draft' && (
                                        <>
                                            <Form action={`/elections/${item.id}/activate`} method="post">
                                                {({ processing }) => (
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                                    >
                                                        Aktifkan
                                                    </button>
                                                )}
                                            </Form>
                                            <Form action={`/elections/${item.id}`} method="delete">
                                                {({ processing }) => (
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                                    >
                                                        Hapus
                                                    </button>
                                                )}
                                            </Form>
                                        </>
                                    )}

                                    {item.status === 'active' && (
                                        <Form action={`/elections/${item.id}/close`} method="post">
                                            {({ processing }) => (
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="rounded-lg bg-[#0D0E12] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                                                >
                                                    Tutup Pemilihan
                                                </button>
                                            )}
                                        </Form>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))
                )}
            </div>
        </DashboardLayout>
    );
}
