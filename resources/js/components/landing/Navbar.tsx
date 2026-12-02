import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const NAV_ITEMS = [
    { label: 'Keamanan', href: '#keamanan' },
    { label: 'Fitur', href: '#fitur' },
    { label: 'Arsip', href: '#passport' },
    { label: 'Pantau Live', href: '#live-board' },
    { label: 'Harga', href: '#harga' },
];

export function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    return (
        <div className="sticky top-4 z-40 flex w-full justify-center px-4 pt-3">
            <nav
                aria-label="Navigasi utama"
                className="flighty-glass-nav flex items-center gap-1 rounded-full border border-black/[0.06] bg-white/92 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)]"
            >
                {/* Left Ballot Mark */}
                <a
                    href="#top"
                    aria-label="SuaraKita Beranda"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-black text-white transition hover:scale-105"
                >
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
                </a>

                {/* Center Compact Links */}
                <div className="hidden items-center gap-1 px-3 md:flex">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            className="inline-flex min-h-[40px] items-center rounded-full px-3 text-[13.5px] font-medium tracking-[-0.01em] text-[#262626] transition hover:bg-black/[0.04] hover:text-black"
                        >
                            {item.label}
                        </a>
                    ))}
                </div>

                {/* Right Black Pill CTA */}
                <Link
                    href="/login"
                    className="inline-flex min-h-[40px] items-center rounded-full bg-black px-4 text-[13px] font-semibold tracking-[-0.01em] text-white transition hover:bg-[#262626]"
                >
                    Buat Pemilihan
                </Link>

                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-expanded={mobileOpen}
                    aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                    className="ml-1 flex size-10 items-center justify-center rounded-full text-black hover:bg-black/5 md:hidden"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="size-4"
                        aria-hidden="true"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h16M4 16h16" />
                    </svg>
                </button>
            </nav>

            {mobileOpen && (
                <div className="flighty-glass-nav absolute top-18 right-4 left-4 mx-auto max-w-sm rounded-2xl border border-black/10 bg-white/95 p-3 shadow-xl md:hidden">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-black hover:bg-black/5"
                        >
                            {item.label}
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
}
