import { Form, Link, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import type { SharedPageProps } from '../../types/suarakita';
import { DashboardIcon } from './Icon';
import { getNavigationSections, ROLE_HOME, ROLE_LABELS } from './navigation';

const SIDEBAR_STORAGE_KEY = 'suarakita:sidebar-collapsed';

interface DashboardLayoutProps {
    title: string;
    subtitle?: string;
    breadcrumbLabel?: string;
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    searchPlaceholder?: string;
    headerActions?: ReactNode;
    children: ReactNode;
}

export function DashboardLayout({
    title,
    subtitle,
    breadcrumbLabel,
    searchValue,
    onSearchChange,
    searchPlaceholder = 'Cari acara, organisasi, atau kode...',
    headerActions,
    children,
}: DashboardLayoutProps) {
    const { url, props } = usePage<SharedPageProps>();
    const [collapsed, setCollapsed] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    });
    const [mobileOpen, setMobileOpen] = useState(false);
    const [localSearch, setLocalSearch] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
        }
    }, [collapsed]);

    const auth = props.auth;
    const role = auth?.role ?? null;
    const user = auth?.user ?? null;
    const organization = auth?.organization ?? null;
    const sections = useMemo(() => getNavigationSections(role), [role]);

    const currentPath = url.split('?')[0] || '/';
    const activeSearch = searchValue !== undefined ? searchValue : localSearch;
    const handleSearchInput = (value: string) => {
        if (onSearchChange) {
            onSearchChange(value);
        } else {
            setLocalSearch(value);
        }
    };

    const isItemActive = (href: string, matchPrefix?: string) => {
        if (href === currentPath) return true;
        if (matchPrefix && matchPrefix !== '/' && currentPath.startsWith(matchPrefix)) {
            return true;
        }
        return false;
    };

    const initials = (user?.name ?? 'SK')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    const orgRoomHref = organization ? `/ruang/${organization.slug}` : '/vote';

    const renderSidebarContent = (isMobile: boolean) => {
        const isCompact = collapsed && !isMobile;

        return (
            <div className="relative flex h-full flex-col bg-white">
                {/* Floating Desktop Collapse Handle — zero overlap in both states */}
                {!isMobile && (
                    <button
                        type="button"
                        onClick={() => setCollapsed((prev) => !prev)}
                        className="absolute top-[18px] -right-3.5 z-20 hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-[#E33E2B]/50 hover:text-[#E33E2B] lg:inline-flex"
                        aria-label={isCompact ? 'Lebarkan sidebar' : 'Perkecil sidebar'}
                        title={isCompact ? 'Lebarkan sidebar' : 'Perkecil sidebar'}
                    >
                        <DashboardIcon
                            name="collapse"
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${isCompact ? 'rotate-180' : ''}`}
                        />
                    </button>
                )}

                {/* Brand Header */}
                <div
                    className={`flex h-16 shrink-0 items-center border-b border-slate-200/80 ${
                        isCompact ? 'justify-center px-2' : 'justify-between px-4'
                    }`}
                >
                    <Link
                        href={role ? ROLE_HOME[role] : '/'}
                        title="SuaraKita"
                        className="flex items-center gap-2.5 overflow-hidden"
                    >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E33E2B] text-white shadow-xs shadow-[#E33E2B]/25">
                            <DashboardIcon name="ballot" className="h-4.5 w-4.5" />
                        </span>
                        {!isCompact && (
                            <div className="min-w-0">
                                <div className="truncate text-[15px] font-bold tracking-tight text-slate-900">
                                    SuaraKita
                                </div>
                                <div className="truncate text-[11px] font-medium text-slate-500">
                                    100% Gratis &amp; Terisolasi
                                </div>
                            </div>
                        )}
                    </Link>

                    {isMobile && (
                        <button
                            type="button"
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
                            aria-label="Tutup menu"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Active Workspace Card */}
                {!isCompact && (
                    <div className="border-b border-slate-100 px-3.5 py-3">
                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    {role ? ROLE_LABELS[role] : 'Workspace'}
                                </span>
                                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                            </div>
                            <div className="mt-0.5 truncate text-xs font-bold text-slate-900">
                                {organization?.name ?? 'Platform Pusat SuaraKita'}
                            </div>
                            {organization && (
                                <Link
                                    href={orgRoomHref}
                                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold text-[#E33E2B] hover:underline"
                                >
                                    <span>/ruang/{organization.slug}</span>
                                    <DashboardIcon name="external" className="h-3 w-3" />
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                {/* Navigation Sections */}
                <nav
                    className={`flex-1 overflow-y-auto py-4 ${isCompact ? 'space-y-3 px-2' : 'space-y-5 px-3'}`}
                    aria-label="Menu utama"
                >
                    {sections.map((section, sectionIdx) => (
                        <div key={section.title}>
                            {!isCompact ? (
                                <p className="mb-2 px-2.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                                    {section.title}
                                </p>
                            ) : (
                                sectionIdx > 0 && <div className="mx-auto mb-2.5 w-7 border-t border-slate-200/80" />
                            )}
                            <ul className="space-y-1">
                                {section.items.map((item) => {
                                    const active = isItemActive(item.href, item.matchPrefix);
                                    const resolvedHref =
                                        item.href === '/vote' && organization ? orgRoomHref : item.href;

                                    return (
                                        <li key={item.href}>
                                            <Link
                                                href={resolvedHref}
                                                onClick={() => isMobile && setMobileOpen(false)}
                                                title={isCompact ? item.label : undefined}
                                                aria-label={isCompact ? item.label : undefined}
                                                className={`group flex items-center text-[13.5px] font-medium transition-all ${
                                                    isCompact
                                                        ? 'mx-auto h-10 w-10 justify-center rounded-xl'
                                                        : 'gap-3 rounded-lg px-2.5 py-2'
                                                } ${
                                                    active
                                                        ? 'bg-[#E33E2B] text-white shadow-xs shadow-[#E33E2B]/25'
                                                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                                                }`}
                                            >
                                                <DashboardIcon
                                                    name={item.icon}
                                                    className={`h-[17px] w-[17px] shrink-0 ${
                                                        active
                                                            ? 'text-white'
                                                            : 'text-slate-400 group-hover:text-slate-700'
                                                    }`}
                                                />
                                                {!isCompact && <span className="flex-1 truncate">{item.label}</span>}
                                                {!isCompact && item.badge && (
                                                    <span
                                                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                                                            active
                                                                ? 'bg-white/20 text-white'
                                                                : 'bg-slate-100 text-slate-600'
                                                        }`}
                                                    >
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                {/* Bottom Account & Logout */}
                <div className="shrink-0 border-t border-slate-200/80 p-3">
                    <Form action="/logout" method="post">
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                title={isCompact ? 'Keluar Sesi' : undefined}
                                aria-label="Keluar Sesi"
                                className={`flex items-center rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#E33E2B] disabled:opacity-60 ${
                                    isCompact ? 'mx-auto h-10 w-10 justify-center' : 'w-full gap-2.5 px-3 py-2'
                                }`}
                            >
                                <DashboardIcon name="logout" className="h-4 w-4 shrink-0" />
                                {!isCompact && <span>{processing ? 'Keluar...' : 'Keluar Sesi'}</span>}
                            </button>
                        )}
                    </Form>
                </div>
            </div>
        );
    };

    return (
        <div className="flex min-h-screen bg-[#F8F9FA] text-slate-900 antialiased">
            {/* Desktop Fixed Sidebar */}
            <aside
                className={`hidden shrink-0 border-r border-slate-200/80 bg-white transition-[width] duration-200 lg:block ${
                    collapsed ? 'w-[72px]' : 'w-64'
                }`}
            >
                <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <button
                        type="button"
                        aria-label="Tutup menu navigasi"
                        onClick={() => setMobileOpen(false)}
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
                    />
                    <aside className="relative z-10 h-full w-72 max-w-[82vw] shadow-xl">
                        {renderSidebarContent(true)}
                    </aside>
                </div>
            )}

            {/* Main Content Shell */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Top Header */}
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
                            aria-label="Buka menu navigasi"
                        >
                            <DashboardIcon name="menu" className="h-4 w-4" />
                        </button>

                        <div className="relative hidden w-full max-w-xs sm:block">
                            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                                <DashboardIcon name="search" className="h-4 w-4" />
                            </span>
                            <input
                                type="search"
                                value={activeSearch}
                                onChange={(e) => handleSearchInput(e.target.value)}
                                placeholder={searchPlaceholder}
                                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-10 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#E33E2B] focus:bg-white focus:outline-hidden"
                            />
                            <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
                                <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                                    ⌘K
                                </kbd>
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-2.5">
                        {role !== 'super_admin' && (
                            <Link
                                href="/elections"
                                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
                            >
                                <DashboardIcon name="plus" className="h-3.5 w-3.5 text-[#E33E2B]" />
                                <span>Acara Baru</span>
                            </Link>
                        )}

                        <Link
                            href={orgRoomHref}
                            title={organization ? `Buka Ruang Voting ${organization.name}` : 'Gerbang Pemilih Publik'}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-xs font-medium text-slate-700 transition hover:border-[#E33E2B]/40 hover:bg-red-50/60 hover:text-[#E33E2B]"
                        >
                            <DashboardIcon name="vote" className="h-4 w-4 shrink-0" />
                            <span className="hidden md:inline">{organization ? 'Ruang Pemilih' : 'Portal Voting'}</span>
                        </Link>

                        <div className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white py-1 pr-3 pl-1">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D0E12] text-[11px] font-bold text-white">
                                {initials || 'SK'}
                            </span>
                            <div className="hidden text-left sm:block">
                                <div className="max-w-[130px] truncate text-xs font-semibold leading-tight text-slate-900">
                                    {user?.name ?? 'Pengguna'}
                                </div>
                                <div className="text-[10px] leading-tight text-slate-500">
                                    {role ? ROLE_LABELS[role] : 'Tamu'}
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Scroll Area */}
                <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
                    {props.status && (
                        <div
                            role="status"
                            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
                        >
                            <div className="flex items-center gap-2">
                                <DashboardIcon name="check" className="h-4 w-4 shrink-0 text-emerald-600" />
                                <span>{props.status}</span>
                            </div>
                        </div>
                    )}

                    {/* Page Heading Row */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            {breadcrumbLabel && (
                                <p className="mb-0.5 text-[11px] font-medium text-slate-500">{breadcrumbLabel}</p>
                            )}
                            <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-[22px]">
                                {title}
                            </h1>
                            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
                        </div>
                        {headerActions && <div className="flex flex-wrap items-center gap-2">{headerActions}</div>}
                    </div>

                    {children}
                </main>

                <footer className="mt-auto border-t border-slate-200/80 bg-white px-4 py-3.5 sm:px-6">
                    <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row">
                        <p>
                            Copyright &copy; 2026 <span className="font-semibold text-[#E33E2B]">SuaraKita</span> —
                            Platform Voting Digital 100% Gratis &amp; Terisolasi per Organisasi
                        </p>
                        <div className="flex items-center gap-4">
                            <Link href={orgRoomHref} className="hover:text-slate-900">
                                Ruang Pemilih
                            </Link>
                            <Link href="/" className="hover:text-slate-900">
                                Beranda
                            </Link>
                            <Link href="/audit-logs" className="hover:text-slate-900">
                                Keamanan &amp; Audit
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}
