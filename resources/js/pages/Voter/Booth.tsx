import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { DashboardIcon } from '../../components/dashboard/Icon';
import { StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { CandidateRow, ElectionModel, OrganizationSummary, SharedPageProps } from '../../types/suarakita';

interface VoterBoothProps extends SharedPageProps {
    organization: OrganizationSummary;
    election: ElectionModel;
    candidates: CandidateRow[];
    boothState: 'open' | 'closed' | 'scheduled' | 'draft';
    totalVoters: number;
    votesCount: number;
}

export default function VoterBooth({
    organization,
    election,
    candidates,
    boothState,
    totalVoters,
    votesCount,
}: VoterBoothProps) {
    const { props } = usePage<SharedPageProps>();
    const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(candidates[0]?.id ?? null);

    const turnoutPct = totalVoters > 0 ? Math.round((votesCount / totalVoters) * 100) : 0;
    const isOpen = boothState === 'open';
    const roomUrl = `/ruang/${organization.slug}`;

    return (
        <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-slate-900 antialiased">
            <Head title={`Bilik Suara: ${election.title} — ${organization.name}`} />

            {/* Sticky Organization-Branded Header */}
            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
                    <Link href={roomUrl} className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E33E2B] text-white shadow-xs">
                            <DashboardIcon name="ballot" className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-slate-900">← Ruang {organization.name}</div>
                            <div className="truncate font-mono text-[10.5px] text-slate-500">
                                /ruang/{organization.slug}
                            </div>
                        </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-2">
                        <StatusBadge status={election.status} />
                        <Link
                            href={`/vote/${election.slug}/results`}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Lihat Hasil
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
                {/* Step Indicator Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs shadow-2xs">
                    <div className="flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E33E2B] text-[10px] font-bold text-white">
                                1
                            </span>
                            Pilih Kandidat
                        </span>
                        <span className="text-slate-300">→</span>
                        <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0D0E12] text-[10px] font-bold text-white">
                                2
                            </span>
                            Verifikasi Kode Email
                        </span>
                        <span className="text-slate-300">→</span>
                        <span className="inline-flex items-center gap-2 font-medium text-slate-500">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-700">
                                3
                            </span>
                            Suara Sah Tercatat
                        </span>
                    </div>
                    <span className="hidden items-center gap-1.5 font-medium text-emerald-700 sm:inline-flex">
                        <DashboardIcon name="shield" className="h-3.5 w-3.5" />
                        Kerahasiaan Terjamin
                    </span>
                </div>

                {/* Election Banner */}
                <section className="relative overflow-hidden rounded-2xl bg-[#0D0E12] px-6 py-6 text-white shadow-sm">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-14 -right-10 h-44 w-44 rounded-full bg-[#E33E2B]/15 blur-2xl"
                    />
                    <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-emerald-300">
                                    {organization.name}
                                </span>
                                <span className="text-[11px] text-slate-400">Bilik Suara Terisolasi</span>
                            </div>
                            <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{election.title}</h1>
                            {election.description && (
                                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300">
                                    {election.description}
                                </p>
                            )}
                        </div>
                        <div className="shrink-0 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-left sm:text-right">
                            <div className="text-[11px] text-slate-300">Partisipasi Masuk</div>
                            <div className="text-xl font-bold tabular-nums">
                                {votesCount} / {totalVoters}
                            </div>
                            <div className="text-[11px] font-semibold text-emerald-400">
                                {turnoutPct}% suara tercatat
                            </div>
                        </div>
                    </div>
                </section>

                {props.status && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
                    >
                        {props.status}
                    </div>
                )}

                {!isOpen && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-xs text-amber-900">
                        <strong className="font-bold">Bilik suara belum/tidak menerima suara:</strong>{' '}
                        {boothState === 'closed'
                            ? 'Waktu pemilihan telah berakhir. Anda dapat melihat hasil resmi pada halaman rekapitulasi.'
                            : boothState === 'scheduled'
                              ? 'Pemilihan belum memasuki jadwal mulai.'
                              : 'Acara masih berstatus Draft oleh panitia.'}
                    </div>
                )}

                <Form
                    action={`/vote/${election.slug}`}
                    method="post"
                    className="grid grid-cols-1 gap-5 lg:grid-cols-12"
                >
                    {({ errors, processing }) => (
                        <>
                            {/* Left: Candidate Cards */}
                            <section className="space-y-3 lg:col-span-8">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-sm font-bold text-slate-900">
                                        1. Pilih Salah Satu Kandidat ({candidates.length})
                                    </h2>
                                    <span className="text-[11px] text-slate-500">
                                        Klik kartu kandidat untuk memilih
                                    </span>
                                </div>
                                {errors.candidate_id && (
                                    <p className="text-xs font-semibold text-[#E33E2B]">{errors.candidate_id}</p>
                                )}

                                {candidates.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                                        Belum ada kandidat yang ditetapkan panitia.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {candidates.map((cand) => {
                                            const checked = selectedCandidateId === cand.id;
                                            return (
                                                <label
                                                    key={cand.id}
                                                    onClick={() => setSelectedCandidateId(cand.id)}
                                                    className={`block cursor-pointer rounded-2xl border p-4.5 transition-all sm:p-5 ${
                                                        checked
                                                            ? 'border-[#E33E2B] bg-white shadow-sm ring-2 ring-[#E33E2B]/15'
                                                            : 'border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-2xs'
                                                    }`}
                                                >
                                                    <div className="flex items-start gap-4">
                                                        <input
                                                            type="radio"
                                                            name="candidate_id"
                                                            value={cand.id}
                                                            checked={checked}
                                                            onChange={() => setSelectedCandidateId(cand.id)}
                                                            className="mt-1.5 h-4 w-4 accent-[#E33E2B]"
                                                        />
                                                        <span
                                                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition ${
                                                                checked
                                                                    ? 'bg-[#E33E2B] text-white shadow-xs shadow-[#E33E2B]/30'
                                                                    : 'bg-[#0D0E12] text-white'
                                                            }`}
                                                        >
                                                            {String(cand.number).padStart(2, '0')}
                                                        </span>
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                <span className="text-sm font-bold text-slate-900 sm:text-[15px]">
                                                                    {cand.name}
                                                                </span>
                                                                {checked && (
                                                                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[10.5px] font-bold text-[#E33E2B]">
                                                                        Dipilih
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {cand.tagline && (
                                                                <div className="mt-0.5 text-xs font-semibold text-[#E33E2B]">
                                                                    {cand.tagline}
                                                                </div>
                                                            )}
                                                            {cand.vision_mission && (
                                                                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                                                    {cand.vision_mission}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>

                            {/* Right: Verification Code & Atomic Submit */}
                            <aside className="lg:col-span-4">
                                <div className="sticky top-24 rounded-2xl border border-slate-200/90 border-t-2 border-t-[#E33E2B] bg-white p-5 shadow-xs">
                                    <h2 className="text-sm font-bold text-slate-900">2. Verifikasi Kode Email</h2>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                        Masukkan kode unik dari email peserta{' '}
                                        <strong className="text-slate-700">{organization.name}</strong>. Pilihan
                                        disimpan anonim tanpa tertaut ke email Anda.
                                    </p>

                                    {props.isLocal && isOpen && (
                                        <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 font-mono text-[11px] font-semibold text-emerald-900">
                                            {organization.slug === 'bem-itb'
                                                ? 'Demo ITB: VOTE-ITB1-2026'
                                                : 'Demo UI: VOTE-DEMO-2026'}
                                        </div>
                                    )}

                                    <div className="mt-4">
                                        <label
                                            htmlFor="voter-code"
                                            className="block text-xs font-semibold text-slate-800"
                                        >
                                            Kode Voting Unik
                                        </label>
                                        <input
                                            id="voter-code"
                                            name="code"
                                            type="text"
                                            required
                                            disabled={!isOpen}
                                            placeholder="VOTE-XXXX-XXXX"
                                            className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-center font-mono text-sm font-bold uppercase tracking-[0.16em] text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#E33E2B] focus:bg-white focus:outline-hidden disabled:bg-slate-100"
                                        />
                                        {errors.code && (
                                            <p className="mt-1.5 text-xs font-semibold text-[#E33E2B]">{errors.code}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={!isOpen || processing || candidates.length === 0}
                                        className="mt-4 w-full rounded-xl bg-[#E33E2B] px-4 py-3 text-sm font-bold text-white shadow-xs shadow-[#E33E2B]/25 transition hover:bg-[#c93322] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {processing ? 'Mengirim Suara...' : 'Kirim Suara Sah'}
                                    </button>

                                    <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-[11px] leading-relaxed text-slate-500">
                                        <strong className="text-slate-700">Perlindungan Atomik:</strong> Kode langsung
                                        hangus dalam 1 transaksi database setelah suara masuk.
                                    </div>
                                </div>
                            </aside>
                        </>
                    )}
                </Form>
            </main>
        </div>
    );
}
