import { Form, Head, Link, usePage } from '@inertiajs/react';

import loginHero from '../../../images/login-hero.jpg';
import type { SharedPageProps } from '../../types/suarakita';

const DEMO_ROLES = [
    {
        role: 'super_admin',
        label: 'Super Admin',
        caption: 'Moderasi platform & monitor antrean',
    },
    {
        role: 'owner',
        label: 'Panitia Owner',
        caption: 'Kelola acara, kandidat, tim & audit',
    },
    {
        role: 'committee',
        label: 'Panitia Anggota',
        caption: 'Operasional pemilih & kirim kode',
    },
] as const;

export default function Login() {
    const { props } = usePage<SharedPageProps>();
    const isLocal = Boolean(props.isLocal);

    return (
        <>
            <Head title="Masuk: SuaraKita" />

            <div className="flex min-h-screen w-full bg-white">
                <div className="flex min-h-screen w-full overflow-hidden bg-white">
                    {/* Left Column: Clean White Login Form */}
                    <div className="flex w-full flex-col justify-between px-6 py-8 sm:px-12 sm:py-10 lg:w-[42%]">
                        <div>
                            {/* Brand */}
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#0A0F1A]"
                            >
                                <span className="flex size-8 items-center justify-center rounded-lg bg-[#06332D] text-white">
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        className="size-4.5"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M9 12.75 11.25 15 15 9.75M5.25 19.5h13.5A1.5 1.5 0 0 0 20.25 18V6a1.5 1.5 0 0 0-1.5-1.5H5.25A1.5 1.5 0 0 0 3.75 6v12a1.5 1.5 0 0 0 1.5 1.5Z"
                                        />
                                    </svg>
                                </span>
                                <span>SuaraKita</span>
                            </Link>

                            {/* Heading */}
                            <h1 className="mt-7 text-[26px] font-bold tracking-tight text-[#111827]">Masuk Panitia</h1>
                            <p className="mt-1.5 text-sm text-[#595959]">
                                Belum punya akun organisasi?{' '}
                                <Link
                                    href="/register"
                                    className="font-semibold text-[#111827] underline underline-offset-4 hover:text-[#06332D]"
                                >
                                    Daftar Gratis
                                </Link>
                            </p>

                            {props.status && (
                                <div
                                    role="status"
                                    className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
                                >
                                    {props.status}
                                </div>
                            )}

                            {/* Real Inertia Form */}
                            <Form action="/login" method="post" className="mt-5 space-y-4">
                                {({ errors, processing }) => (
                                    <>
                                        <div>
                                            <label
                                                htmlFor="login-email"
                                                className="block text-xs font-semibold text-[#111827]"
                                            >
                                                Email
                                            </label>
                                            <input
                                                id="login-email"
                                                name="email"
                                                type="email"
                                                required
                                                autoComplete="email"
                                                placeholder="panitia@organisasi.id"
                                                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-black placeholder:text-[#9CA3AF] focus:border-[#06332D] focus:outline-hidden"
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-xs font-medium text-[#E33E2B]">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="login-password"
                                                className="block text-xs font-semibold text-[#111827]"
                                            >
                                                Kata Sandi
                                            </label>
                                            <input
                                                id="login-password"
                                                name="password"
                                                type="password"
                                                required
                                                autoComplete="current-password"
                                                placeholder="Masukkan kata sandi"
                                                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-black placeholder:text-[#9CA3AF] focus:border-[#06332D] focus:outline-hidden"
                                            />
                                            {errors.password && (
                                                <p className="mt-1 text-xs font-medium text-[#E33E2B]">
                                                    {errors.password}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between pt-0.5">
                                            <label
                                                htmlFor="login-remember"
                                                className="inline-flex items-center gap-2 text-xs font-medium text-[#374151]"
                                            >
                                                <input
                                                    id="login-remember"
                                                    name="remember"
                                                    type="checkbox"
                                                    value="1"
                                                    className="size-4 rounded border-black/20 accent-[#06332D]"
                                                />
                                                Ingat saya
                                            </label>

                                            <Link
                                                href="/vote"
                                                className="text-xs font-semibold text-[#06332D] hover:underline"
                                            >
                                                Pemilih? Masuk Bilik Suara →
                                            </Link>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="min-h-[46px] w-full rounded-full bg-[#06332D] px-5 text-sm font-semibold text-white transition hover:bg-[#08463e] disabled:opacity-60"
                                        >
                                            {processing ? 'Memverifikasi...' : 'Masuk'}
                                        </button>
                                    </>
                                )}
                            </Form>

                            {/* Local-only Demo Role Switcher */}
                            {isLocal && (
                                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            Akses Cepat 4 Role (Mode Lokal)
                                        </span>
                                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                                            LOCAL
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        {DEMO_ROLES.map((item) => (
                                            <Form key={item.role} action="/demo-login" method="post">
                                                {({ processing }) => (
                                                    <>
                                                        <input type="hidden" name="role" value={item.role} />
                                                        <button
                                                            type="submit"
                                                            disabled={processing}
                                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-[#E33E2B]/50 hover:bg-red-50/30 disabled:opacity-60"
                                                        >
                                                            <div className="text-xs font-bold text-slate-900">
                                                                {item.label}
                                                            </div>
                                                            <div className="truncate text-[10.5px] text-slate-500">
                                                                {item.caption}
                                                            </div>
                                                        </button>
                                                    </>
                                                )}
                                            </Form>
                                        ))}

                                        <Link
                                            href="/vote/bem-ui-2026"
                                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-emerald-500/60 hover:bg-emerald-50/40"
                                        >
                                            <div className="text-xs font-bold text-slate-900">
                                                Pemilih (Bilik Suara)
                                            </div>
                                            <div className="truncate text-[10.5px] text-slate-500">
                                                Kode demo: VOTE-DEMO-2026
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        <p className="mt-8 text-center text-[11px] leading-relaxed text-[#6B7280]">
                            Copyright &copy; 2026 SuaraKita. Seluruh hak cipta dilindungi.
                        </p>
                    </div>

                    {/* Right Column: Full-Bleed Editorial Photo + Floating Ballot Card */}
                    <div className="relative hidden overflow-hidden bg-[#062925] lg:block lg:w-[58%]">
                        <img
                            src={loginHero}
                            alt="Penyelenggara pemilihan mengelola acara di SuaraKita"
                            className="absolute inset-0 size-full object-cover object-center"
                        />

                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-br from-[#041f1c]/85 via-[#041f1c]/35 to-transparent"
                        />

                        <div className="relative z-10 max-w-md p-10 text-white">
                            <h2 className="text-[26px] leading-[1.2] font-bold tracking-tight">
                                Pemilihan digital yang menjaga setiap suara.
                            </h2>
                            <p className="mt-2.5 text-sm leading-relaxed text-white/85">
                                Kelola daftar kandidat, kirim kode voting unik ke email peserta, dan pantau partisipasi
                                secara transparan — 100% gratis.
                            </p>
                            <Link
                                href="/vote"
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
                            >
                                Lihat Pemilihan Aktif <span aria-hidden="true">›</span>
                            </Link>
                        </div>

                        <div className="absolute right-8 bottom-24 z-10 w-[236px] rounded-2xl border border-white/25 bg-white/95 p-4 shadow-2xl backdrop-blur-md">
                            <div className="font-mono text-[10px] font-bold tracking-wider text-[#08A85B] uppercase">
                                Verifikasi Kode Email
                            </div>
                            <div className="mt-1.5 rounded-lg border border-black/10 bg-[#fafafa] px-3 py-2 font-mono text-xs font-bold text-black">
                                VOTE-DEMO-2026
                            </div>
                            <div className="mt-2 rounded-lg border border-black/10 bg-[#fafafa] px-3 py-2 text-[11px] font-medium text-[#374151]">
                                1 Email = 1 Suara Sah (Atomik)
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
