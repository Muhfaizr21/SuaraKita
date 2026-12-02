import { Form, Head, Link } from '@inertiajs/react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { CandidateRow, ElectionModel, SharedPageProps } from '../../types/suarakita';

interface CandidatesPageProps extends SharedPageProps {
    election: ElectionModel;
    candidates: CandidateRow[];
}

export default function ElectionCandidates({ election, candidates }: CandidatesPageProps) {
    const nextNumber = candidates.length > 0 ? Math.max(...candidates.map((c) => c.number)) + 1 : 1;

    return (
        <DashboardLayout
            title={`Kandidat: ${election.title}`}
            subtitle="Susun pasangan calon atau kandidat yang akan tampil pada bilik suara pemilih."
            breadcrumbLabel={`Pemilihan / ${election.title} / Kandidat`}
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={election.status} />
                    <Link
                        href={`/elections/${election.id}/voters`}
                        className="rounded-lg bg-[#0D0E12] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                        Lanjut ke Daftar Pemilih →
                    </Link>
                    <Link
                        href="/elections"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        ← Semua Pemilihan
                    </Link>
                </div>
            }
        >
            <Head title={`Kandidat — ${election.title}`} />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left Form */}
                <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4">
                    <h2 className="text-sm font-bold text-slate-900">Tambah Kandidat Baru</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Minimal 2 kandidat dibutuhkan sebelum pemilihan dapat diaktifkan.
                    </p>

                    <Form
                        action={`/elections/${election.id}/candidates`}
                        method="post"
                        resetOnSuccess
                        className="mt-4 space-y-3.5"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="cand-number" className="block text-xs font-semibold text-slate-800">
                                        Nomor Urut
                                    </label>
                                    <input
                                        id="cand-number"
                                        name="number"
                                        type="number"
                                        min={1}
                                        max={999}
                                        defaultValue={nextNumber}
                                        required
                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                    />
                                    {errors.number && (
                                        <p className="mt-1 text-[11px] font-medium text-[#E33E2B]">{errors.number}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="cand-name" className="block text-xs font-semibold text-slate-800">
                                        Nama Kandidat / Paslon
                                    </label>
                                    <input
                                        id="cand-name"
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="Contoh: Andini Putri & Raka Pratama"
                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-[11px] font-medium text-[#E33E2B]">{errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="cand-tagline"
                                        className="block text-xs font-semibold text-slate-800"
                                    >
                                        Slogan / Tagline (Opsional)
                                    </label>
                                    <input
                                        id="cand-tagline"
                                        name="tagline"
                                        type="text"
                                        placeholder="Contoh: Transparansi & Kolaborasi Nyata"
                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="cand-vision" className="block text-xs font-semibold text-slate-800">
                                        Visi &amp; Misi (Opsional)
                                    </label>
                                    <textarea
                                        id="cand-vision"
                                        name="vision_mission"
                                        rows={4}
                                        placeholder="Tuliskan program unggulan kandidat..."
                                        className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-lg bg-[#E33E2B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#c93322] disabled:opacity-60"
                                >
                                    {processing ? 'Menambahkan...' : 'Simpan Kandidat'}
                                </button>
                            </>
                        )}
                    </Form>
                </section>

                {/* Right Candidate Cards */}
                <section className="space-y-3 lg:col-span-8">
                    {candidates.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                            Belum ada kandidat terdaftar pada pemilihan ini.
                        </div>
                    ) : (
                        candidates.map((cand) => (
                            <article
                                key={cand.id}
                                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:flex-row sm:items-start"
                            >
                                <div className="flex items-start gap-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0D0E12] text-base font-extrabold text-white">
                                        {String(cand.number).padStart(2, '0')}
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900">{cand.name}</h3>
                                        {cand.tagline && (
                                            <p className="mt-0.5 text-xs font-semibold text-[#E33E2B]">
                                                {cand.tagline}
                                            </p>
                                        )}
                                        {cand.vision_mission && (
                                            <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                                {cand.vision_mission}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {election.status === 'draft' && (
                                    <Form action={`/elections/${election.id}/candidates/${cand.id}`} method="delete">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="shrink-0 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </Form>
                                )}
                            </article>
                        ))
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
}
