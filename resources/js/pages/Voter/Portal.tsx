import { Form, Head, Link, usePage } from '@inertiajs/react';
import { DashboardIcon } from '../../components/dashboard/Icon';
import type { SharedPageProps } from '../../types/suarakita';

export default function VoterPortal() {
    const { props } = usePage<SharedPageProps>();
    const isLocal = Boolean(props.isLocal);

    return (
        <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-slate-900 antialiased">
            <Head title="Gerbang Pemilih — SuaraKita" />

            {/* Clean Sticky Header */}
            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E33E2B] text-white shadow-xs shadow-[#E33E2B]/25">
                            <DashboardIcon name="ballot" className="h-4.5 w-4.5" />
                        </span>
                        <div>
                            <div className="text-sm font-bold tracking-tight text-slate-900">SuaraKita</div>
                            <div className="text-[10.5px] font-medium text-slate-500">Gerbang Ruang Pemilih</div>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/"
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Beranda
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

            <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-10 sm:px-6">
                {/* Dark Hero Banner matching CRMS style */}
                <section className="relative overflow-hidden rounded-2xl bg-[#0D0E12] px-6 py-7 text-white shadow-sm sm:px-8">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 -right-12 h-52 w-52 rounded-full bg-[#E33E2B]/20 blur-3xl"
                    />
                    <div className="relative">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                            <DashboardIcon name="shield" className="h-3.5 w-3.5" />
                            Setiap Organisasi Punya Ruang Terpisah
                        </span>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                            Masuk ke Ruang Pemilihan Organisasi Anda
                        </h1>
                        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                            Untuk menjaga privasi antar lembaga, daftar pemilihan tidak ditampilkan secara terbuka
                            lintas organisasi. Masukkan slug ruang organisasi (misal{' '}
                            <span className="font-mono text-white">bem-ui</span>) atau slug acara yang dibagikan panitia
                            Anda.
                        </p>
                    </div>
                </section>

                {/* Lookup Gate Card */}
                <section className="rounded-2xl border border-slate-200/90 border-t-2 border-t-[#E33E2B] bg-white p-6 shadow-xs sm:p-8">
                    <Form action="/vote/lookup" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="space-slug" className="block text-xs font-bold text-slate-900">
                                        Slug Ruang Organisasi atau Acara Pemilihan
                                    </label>
                                    <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
                                        <div className="relative flex-1">
                                            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-xs text-slate-400">
                                                /ruang/
                                            </span>
                                            <input
                                                id="space-slug"
                                                name="slug"
                                                type="text"
                                                required
                                                autoComplete="off"
                                                placeholder="bem-ui atau bem-itb"
                                                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 pr-3.5 pl-16 font-mono text-sm font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#E33E2B] focus:bg-white focus:outline-hidden"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#E33E2B] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#c93322] disabled:opacity-60"
                                        >
                                            {processing ? 'Mencari Ruang...' : 'Buka Ruang →'}
                                        </button>
                                    </div>
                                    {errors.slug && (
                                        <p className="mt-2 text-xs font-semibold text-[#E33E2B]">{errors.slug}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-[11.5px] text-slate-500 sm:grid-cols-3">
                                    <div className="flex items-center gap-2">
                                        <DashboardIcon name="shield" className="h-4 w-4 shrink-0 text-emerald-600" />
                                        <span>Terisolasi per Organisasi</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DashboardIcon name="key" className="h-4 w-4 shrink-0 text-[#E33E2B]" />
                                        <span>1 Kode Email = 1 Suara</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DashboardIcon name="check" className="h-4 w-4 shrink-0 text-blue-600" />
                                        <span>Pemilih Tanpa Akun</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </Form>
                </section>

                {/* Local Development Demo Spaces */}
                {isLocal && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Uji Isolasi Antar Ruang (Mode Lokal)
                            </span>
                            <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                                ISOLATED SPACES
                            </span>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Link
                                href="/ruang/bem-ui"
                                className="group rounded-xl border border-slate-200 p-3.5 transition hover:border-[#E33E2B]/60 hover:bg-red-50/30"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-900">
                                        Ruang BEM Universitas Indonesia
                                    </span>
                                    <span className="font-mono text-[10px] font-bold text-[#E33E2B]">
                                        /ruang/bem-ui
                                    </span>
                                </div>
                                <p className="mt-1 text-[11px] text-slate-500">
                                    Hanya menampilkan pemilihan UI • Kode demo: VOTE-DEMO-2026
                                </p>
                            </Link>

                            <Link
                                href="/ruang/bem-itb"
                                className="group rounded-xl border border-slate-200 p-3.5 transition hover:border-blue-500/60 hover:bg-blue-50/30"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-900">
                                        Ruang KM Institut Teknologi Bandung
                                    </span>
                                    <span className="font-mono text-[10px] font-bold text-blue-700">
                                        /ruang/bem-itb
                                    </span>
                                </div>
                                <p className="mt-1 text-[11px] text-slate-500">
                                    Hanya menampilkan pemilihan ITB • Kode demo: VOTE-ITB1-2026
                                </p>
                            </Link>
                        </div>
                    </section>
                )}
            </main>

            <footer className="border-t border-slate-200/80 bg-white py-4 text-center text-xs text-slate-500">
                SuaraKita — 100% Gratis • Ruang Terisolasi per Organisasi
            </footer>
        </div>
    );
}
