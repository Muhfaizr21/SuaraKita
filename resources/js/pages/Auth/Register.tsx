import { Form, Head, Link } from '@inertiajs/react';

import loginHero from '../../../images/login-hero.jpg';

export default function Register() {
    return (
        <>
            <Head title="Daftar Organisasi Gratis: SuaraKita" />

            <div className="flex min-h-screen w-full bg-white">
                <div className="flex min-h-screen w-full overflow-hidden bg-white">
                    {/* Left Form Column */}
                    <div className="flex w-full flex-col justify-between px-6 py-8 sm:px-12 sm:py-10 lg:w-[44%]">
                        <div>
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

                            <h1 className="mt-6 text-[26px] font-bold tracking-tight text-[#111827]">
                                Buat Organisasi Gratis
                            </h1>
                            <p className="mt-1.5 text-sm text-[#595959]">
                                Sudah terdaftar sebagai panitia?{' '}
                                <Link
                                    href="/login"
                                    className="font-semibold text-[#111827] underline underline-offset-4 hover:text-[#06332D]"
                                >
                                    Masuk Sekarang
                                </Link>
                            </p>

                            <Form action="/register" method="post" className="mt-5 space-y-3.5">
                                {({ errors, processing }) => (
                                    <>
                                        <div>
                                            <label
                                                htmlFor="reg-name"
                                                className="block text-xs font-semibold text-[#111827]"
                                            >
                                                Nama Lengkap Anda
                                            </label>
                                            <input
                                                id="reg-name"
                                                name="name"
                                                type="text"
                                                required
                                                placeholder="Contoh: Adrian Pratama"
                                                className="mt-1 min-h-[42px] w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-black placeholder:text-[#9CA3AF] focus:border-[#06332D] focus:outline-hidden"
                                            />
                                            {errors.name && (
                                                <p className="mt-1 text-xs font-medium text-[#E33E2B]">{errors.name}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="reg-org"
                                                className="block text-xs font-semibold text-[#111827]"
                                            >
                                                Nama Organisasi / Komunitas
                                            </label>
                                            <input
                                                id="reg-org"
                                                name="organization_name"
                                                type="text"
                                                required
                                                placeholder="Contoh: BEM Universitas Nusantara"
                                                className="mt-1 min-h-[42px] w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-black placeholder:text-[#9CA3AF] focus:border-[#06332D] focus:outline-hidden"
                                            />
                                            {errors.organization_name && (
                                                <p className="mt-1 text-xs font-medium text-[#E33E2B]">
                                                    {errors.organization_name}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="reg-email"
                                                className="block text-xs font-semibold text-[#111827]"
                                            >
                                                Email Panitia Owner
                                            </label>
                                            <input
                                                id="reg-email"
                                                name="email"
                                                type="email"
                                                required
                                                autoComplete="email"
                                                placeholder="ketua@organisasi.id"
                                                className="mt-1 min-h-[42px] w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-black placeholder:text-[#9CA3AF] focus:border-[#06332D] focus:outline-hidden"
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-xs font-medium text-[#E33E2B]">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            <div>
                                                <label
                                                    htmlFor="reg-password"
                                                    className="block text-xs font-semibold text-[#111827]"
                                                >
                                                    Kata Sandi
                                                </label>
                                                <input
                                                    id="reg-password"
                                                    name="password"
                                                    type="password"
                                                    required
                                                    autoComplete="new-password"
                                                    placeholder="Minimal 8 karakter"
                                                    className="mt-1 min-h-[42px] w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-black placeholder:text-[#9CA3AF] focus:border-[#06332D] focus:outline-hidden"
                                                />
                                                {errors.password && (
                                                    <p className="mt-1 text-xs font-medium text-[#E33E2B]">
                                                        {errors.password}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="reg-password-confirm"
                                                    className="block text-xs font-semibold text-[#111827]"
                                                >
                                                    Ulangi Kata Sandi
                                                </label>
                                                <input
                                                    id="reg-password-confirm"
                                                    name="password_confirmation"
                                                    type="password"
                                                    required
                                                    autoComplete="new-password"
                                                    placeholder="Konfirmasi sandi"
                                                    className="mt-1 min-h-[42px] w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-black placeholder:text-[#9CA3AF] focus:border-[#06332D] focus:outline-hidden"
                                                />
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="mt-2 min-h-[46px] w-full rounded-full bg-[#06332D] px-5 text-sm font-semibold text-white transition hover:bg-[#08463e] disabled:opacity-60"
                                        >
                                            {processing ? 'Membuat Workspace...' : 'Daftar Organisasi Gratis'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        </div>

                        <p className="mt-8 text-center text-[11px] leading-relaxed text-[#6B7280]">
                            Seluruh fitur pemilihan SuaraKita gratis tanpa batasan berbayar.
                        </p>
                    </div>

                    {/* Right Column: Visual Highlight */}
                    <div className="relative hidden overflow-hidden bg-[#062925] lg:block lg:w-[56%]">
                        <img
                            src={loginHero}
                            alt="Tim panitia mempersiapkan pemilihan di SuaraKita"
                            className="absolute inset-0 size-full object-cover object-center"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-br from-[#041f1c]/90 via-[#041f1c]/45 to-transparent"
                        />
                        <div className="relative z-10 max-w-md p-10 text-white">
                            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold">
                                100% Gratis • Tanpa Kartu Kredit
                            </span>
                            <h2 className="mt-4 text-[26px] leading-[1.2] font-bold tracking-tight">
                                Aktifkan workspace panitia dalam hitungan detik.
                            </h2>
                            <p className="mt-2.5 text-sm leading-relaxed text-white/85">
                                Setelah mendaftar sebagai Panitia Owner, Anda dapat langsung membuat acara pemilihan,
                                mengundang panitia anggota, dan mengirimkan kode voting unik ke email pemilih.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
