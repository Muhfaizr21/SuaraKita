import { Form, Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { DashboardIcon } from '../../components/dashboard/Icon';
import { KpiCardGrid, StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { ElectionModel, SharedPageProps, VoterCodeRow } from '../../types/suarakita';

interface VotersPageProps extends SharedPageProps {
    election: ElectionModel;
    voters: VoterCodeRow[];
}

export default function ElectionVoters({ election, voters }: VotersPageProps) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'used' | 'sent' | 'pending'>('all');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return voters.filter((v) => {
            const matchSearch = !q || v.email.toLowerCase().includes(q);
            const matchStatus = statusFilter === 'all' || v.status === statusFilter;
            return matchSearch && matchStatus;
        });
    }, [voters, search, statusFilter]);

    const pendingCount = voters.filter((v) => v.status === 'pending').length;
    const sentCount = voters.filter((v) => v.status === 'sent').length;
    const usedCount = voters.filter((v) => v.status === 'used').length;

    return (
        <DashboardLayout
            title={`Pemilih & Kode Unik: ${election.title}`}
            subtitle="Tambahkan Gmail peserta, kirim kode voting sekali pakai via email, dan pantau daftar hadir pemilih."
            breadcrumbLabel={`Pemilihan / ${election.title} / Pemilih`}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari Gmail pemilih..."
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <a
                        href={`/elections/${election.id}/voters/export/csv`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        <DashboardIcon name="download" className="h-3.5 w-3.5" />
                        <span>Unduh Daftar Hadir CSV</span>
                    </a>
                    <Form action={`/elections/${election.id}/voters/send-codes`} method="post">
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing || pendingCount === 0}
                                className="rounded-lg bg-[#E33E2B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#c93322] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Menerbitkan...' : `Terbitkan & Kirim Kode (${pendingCount})`}
                            </button>
                        )}
                    </Form>
                    <Link
                        href={`/elections/${election.id}/results`}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Lihat Hasil →
                    </Link>
                </div>
            }
        >
            <Head title={`Pemilih — ${election.title}`} />

            <KpiCardGrid
                items={[
                    {
                        label: 'Total Email Pemilih',
                        value: voters.length,
                        caption: '1 email hanya berhak 1 kode voting sah',
                        captionTone: 'neutral',
                        icon: 'users',
                        tone: 'coral',
                    },
                    {
                        label: 'Menunggu Kirim Kode',
                        value: pendingCount,
                        caption: 'Klik tombol kirim kode di kanan atas',
                        captionTone: pendingCount > 0 ? 'negative' : 'positive',
                        icon: 'clock',
                        tone: 'amber',
                    },
                    {
                        label: 'Kode Terkirim',
                        value: sentCount,
                        caption: 'Menunggu pemilih masuk bilik suara',
                        captionTone: 'neutral',
                        icon: 'mail',
                        tone: 'blue',
                    },
                    {
                        label: 'Sudah Memilih',
                        value: usedCount,
                        caption: 'Kode otomatis hangus setelah digunakan',
                        captionTone: 'positive',
                        icon: 'check',
                        tone: 'emerald',
                    },
                ]}
            />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Import Emails Box */}
                <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4">
                    <h2 className="text-sm font-bold text-slate-900">Impor Email / Gmail Pemilih</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        Tempelkan daftar email dipisahkan baris baru, koma, atau titik koma. Email duplikat otomatis
                        dilewati.
                    </p>

                    <Form
                        action={`/elections/${election.id}/voters/import-text`}
                        method="post"
                        resetOnSuccess
                        className="mt-4 space-y-3"
                    >
                        {({ errors, processing }) => (
                            <>
                                <textarea
                                    name="emails_text"
                                    rows={7}
                                    required
                                    placeholder={'mahasiswa1@gmail.com\nmahasiswa2@gmail.com\nmahasiswa3@kampus.ac.id'}
                                    className="w-full rounded-lg border border-slate-200 p-3 font-mono text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                />
                                {errors.emails_text && (
                                    <p className="text-[11px] font-medium text-[#E33E2B]">{errors.emails_text}</p>
                                )}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-lg bg-[#0D0E12] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                                >
                                    {processing ? 'Mengimpor...' : 'Tambahkan Daftar Pemilih'}
                                </button>
                            </>
                        )}
                    </Form>
                </section>

                {/* Voters Table */}
                <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
                        <h2 className="text-sm font-bold text-slate-900">Daftar Pemilih ({filtered.length})</h2>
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
                                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                                        statusFilter === key
                                            ? 'bg-[#0D0E12] text-white'
                                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                            <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Email / Gmail Pemilih</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Waktu Kirim</th>
                                    <th className="px-4 py-3">Waktu Memilih</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-400">
                                            Tidak ada pemilih pada filter ini.
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((voter) => (
                                        <tr key={voter.id} className="hover:bg-slate-50/70">
                                            <td className="px-4 py-3 font-medium text-slate-900">{voter.email}</td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={voter.status} />
                                            </td>
                                            <td className="px-4 py-3 text-[11px] text-slate-500 tabular-nums">
                                                {voter.sent_at ?? '—'}
                                            </td>
                                            <td className="px-4 py-3 text-[11px] font-medium text-emerald-700 tabular-nums">
                                                {voter.used_at ?? '—'}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {voter.used_at ? (
                                                    <span className="text-[11px] font-medium text-emerald-700">
                                                        Suara Terkunci
                                                    </span>
                                                ) : (
                                                    <div className="inline-flex items-center gap-2">
                                                        <Form
                                                            action={`/elections/${election.id}/voters/${voter.id}/resend`}
                                                            method="post"
                                                        >
                                                            {({ processing }) => (
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#E33E2B]/40 hover:text-[#E33E2B]"
                                                                >
                                                                    Kirim Ulang
                                                                </button>
                                                            )}
                                                        </Form>
                                                        <Form
                                                            action={`/elections/${election.id}/voters/${voter.id}`}
                                                            method="delete"
                                                        >
                                                            {({ processing }) => (
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                                                                >
                                                                    Hapus
                                                                </button>
                                                            )}
                                                        </Form>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
}
