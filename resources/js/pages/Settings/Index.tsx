import { Form, Head } from '@inertiajs/react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { StatusBadge } from '../../components/dashboard/DashboardPrimitives';
import type { MemberRow, OrganizationSummary, SharedPageProps } from '../../types/suarakita';

interface SettingsIndexProps extends SharedPageProps {
    organization: OrganizationSummary;
    members: MemberRow[];
}

export default function SettingsIndex({ organization, members }: SettingsIndexProps) {
    return (
        <DashboardLayout
            title="Pengaturan Organisasi & Tim Panitia"
            subtitle="Halaman khusus Panitia Owner untuk memperbarui identitas organisasi dan menambahkan Panitia Anggota."
            breadcrumbLabel="Panitia Owner / Pengaturan"
        >
            <Head title="Pengaturan Organisasi — SuaraKita" />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left Column: Organization Profile & Invite Form */}
                <div className="space-y-5 lg:col-span-5">
                    <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                        <h2 className="text-sm font-bold text-slate-900">Profil Organisasi</h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Nama ini ditampilkan di portal pemilih dan arsip berita acara.
                        </p>

                        <Form action="/settings/organization" method="put" className="mt-4 space-y-3">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label
                                            htmlFor="org-name"
                                            className="block text-xs font-semibold text-slate-800"
                                        >
                                            Nama Organisasi
                                        </label>
                                        <input
                                            id="org-name"
                                            name="name"
                                            type="text"
                                            defaultValue={organization.name}
                                            required
                                            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-[11px] font-medium text-[#E33E2B]">{errors.name}</p>
                                        )}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                        Slug:{' '}
                                        <span className="font-mono font-semibold text-slate-700">
                                            {organization.slug}
                                        </span>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-lg bg-[#0D0E12] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan Profil'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </section>

                    <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                        <h2 className="text-sm font-bold text-slate-900">Tambah Panitia Anggota</h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Anggota baru dapat membantu mengelola kandidat, daftar pemilih, dan memantau hasil tanpa
                            akses pengaturan Owner.
                        </p>

                        <Form action="/settings/members" method="post" resetOnSuccess className="mt-4 space-y-3">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label
                                            htmlFor="member-name"
                                            className="block text-xs font-semibold text-slate-800"
                                        >
                                            Nama Anggota
                                        </label>
                                        <input
                                            id="member-name"
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="Contoh: Rina Kusuma"
                                            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-[11px] font-medium text-[#E33E2B]">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="member-email"
                                            className="block text-xs font-semibold text-slate-800"
                                        >
                                            Email Anggota
                                        </label>
                                        <input
                                            id="member-email"
                                            name="email"
                                            type="email"
                                            required
                                            placeholder="panitia@organisasi.id"
                                            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#E33E2B] focus:outline-hidden"
                                        />
                                        {errors.email && (
                                            <p className="mt-1 text-[11px] font-medium text-[#E33E2B]">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-lg bg-[#E33E2B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#c93322] disabled:opacity-60"
                                    >
                                        {processing ? 'Menambahkan...' : '+ Tambah Panitia Anggota'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </section>
                </div>

                {/* Right Column: Team Members Table */}
                <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
                    <div className="border-b border-slate-100 px-5 py-3.5">
                        <h2 className="text-sm font-bold text-slate-900">Daftar Tim Panitia ({members.length})</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                            <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Nama</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Peran</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {members.map((m) => (
                                    <tr key={m.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3.5 font-bold text-slate-900">{m.name}</td>
                                        <td className="px-4 py-3.5 text-slate-600">{m.email}</td>
                                        <td className="px-4 py-3.5">
                                            <StatusBadge status={m.role} />
                                        </td>
                                        <td className="px-4 py-3.5 text-right">
                                            {m.role === 'owner' ? (
                                                <span className="text-[11px] text-slate-400">Pemilik Utama</span>
                                            ) : (
                                                <Form action={`/settings/members/${m.id}`} method="delete">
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
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
}
