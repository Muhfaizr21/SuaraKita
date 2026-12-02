import type { RoleKind } from '../../types/suarakita';
import type { IconName } from './Icon';

export interface NavItem {
    label: string;
    href: string;
    icon: IconName;
    badge?: string;
    matchPrefix?: string;
}

export interface NavSection {
    title: string;
    items: NavItem[];
}

export const ROLE_LABELS: Record<RoleKind, string> = {
    super_admin: 'Super Admin Platform',
    owner: 'Panitia Owner',
    committee: 'Panitia Anggota',
};

export const ROLE_HOME: Record<RoleKind, string> = {
    super_admin: '/admin',
    owner: '/dashboard',
    committee: '/committee',
};

const ROLE_NAV_MAP: Record<RoleKind, NavSection[]> = {
    super_admin: [
        {
            title: 'MENU UTAMA',
            items: [
                {
                    label: 'Platform Overview',
                    href: '/admin',
                    icon: 'dashboard',
                },
                {
                    label: 'Organisasi',
                    href: '/admin/organizations',
                    icon: 'building',
                    matchPrefix: '/admin/organizations',
                },
                {
                    label: 'Antrean & Email',
                    href: '/admin/jobs',
                    icon: 'queue',
                    matchPrefix: '/admin/jobs',
                },
            ],
        },
        {
            title: 'WORKSPACE ORGANISASI',
            items: [
                {
                    label: 'Kelola Pemilihan',
                    href: '/elections',
                    icon: 'ballot',
                    matchPrefix: '/elections',
                },
                {
                    label: 'Pemilih & Gmail',
                    href: '/voters',
                    icon: 'users',
                    matchPrefix: '/voters',
                },
                {
                    label: 'Arsip Riwayat',
                    href: '/history',
                    icon: 'history',
                    matchPrefix: '/history',
                },
                {
                    label: 'Audit Log',
                    href: '/audit-logs',
                    icon: 'audit',
                    matchPrefix: '/audit-logs',
                },
            ],
        },
        {
            title: 'AKSES PUBLIK',
            items: [
                {
                    label: 'Portal Pemilih',
                    href: '/vote',
                    icon: 'vote',
                    matchPrefix: '/vote',
                },
            ],
        },
    ],
    owner: [
        {
            title: 'MENU UTAMA',
            items: [
                {
                    label: 'Dashboard',
                    href: '/dashboard',
                    icon: 'dashboard',
                },
                {
                    label: 'Pemilihan',
                    href: '/elections',
                    icon: 'ballot',
                    matchPrefix: '/elections',
                },
                {
                    label: 'Pemilih & Gmail',
                    href: '/voters',
                    icon: 'users',
                    matchPrefix: '/voters',
                },
                {
                    label: 'Arsip Riwayat',
                    href: '/history',
                    icon: 'history',
                    matchPrefix: '/history',
                },
                {
                    label: 'Audit Log',
                    href: '/audit-logs',
                    icon: 'audit',
                    matchPrefix: '/audit-logs',
                },
            ],
        },
        {
            title: 'PENGATURAN OWNER',
            items: [
                {
                    label: 'Organisasi & Tim',
                    href: '/settings',
                    icon: 'settings',
                    matchPrefix: '/settings',
                },
            ],
        },
        {
            title: 'PORTAL PEMILIH',
            items: [
                {
                    label: 'Buka Portal Voting',
                    href: '/vote',
                    icon: 'vote',
                    matchPrefix: '/vote',
                },
            ],
        },
    ],
    committee: [
        {
            title: 'WORKSPACE PANITIA',
            items: [
                {
                    label: 'Ringkasan Tugas',
                    href: '/committee',
                    icon: 'dashboard',
                },
                {
                    label: 'Pemilihan',
                    href: '/elections',
                    icon: 'ballot',
                    matchPrefix: '/elections',
                },
                {
                    label: 'Pemilih & Gmail',
                    href: '/voters',
                    icon: 'users',
                    matchPrefix: '/voters',
                },
                {
                    label: 'Arsip Riwayat',
                    href: '/history',
                    icon: 'history',
                    matchPrefix: '/history',
                },
                {
                    label: 'Audit Log',
                    href: '/audit-logs',
                    icon: 'audit',
                    matchPrefix: '/audit-logs',
                },
            ],
        },
        {
            title: 'PORTAL PEMILIH',
            items: [
                {
                    label: 'Buka Portal Voting',
                    href: '/vote',
                    icon: 'vote',
                    matchPrefix: '/vote',
                },
            ],
        },
    ],
};

export function getNavigationSections(role: RoleKind | null | undefined): NavSection[] {
    return ROLE_NAV_MAP[role ?? 'owner'] ?? ROLE_NAV_MAP.owner;
}
