export type RoleKind = 'super_admin' | 'owner' | 'committee';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    is_super_admin: boolean;
}

export interface OrganizationSummary {
    id: number;
    name: string;
    slug: string;
    is_suspended: boolean;
}

export interface SharedPageProps {
    name?: string;
    status?: string | null;
    isLocal?: boolean;
    auth?: {
        user: AuthUser | null;
        role: RoleKind | null;
        organization: OrganizationSummary | null;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export interface AdminStats {
    totalOrgs: number;
    activeOrgs: number;
    activeElections: number;
    totalCodes: number;
    codesSent: number;
    pendingJobs: number;
    failedJobs: number;
}

export interface OrgOverviewRow {
    id: number;
    name: string;
    slug: string;
    is_suspended: boolean;
    elections_count: number;
    members_count: number;
}

export type ElectionStatus = 'draft' | 'active' | 'closed';
export type VoterCodeStatus = 'pending' | 'sent' | 'used' | 'bounced';

export interface ActiveElectionAdminRow {
    id: number;
    title: string;
    slug: string;
    status: ElectionStatus;
    organization_name: string;
}

export interface FailedJobRow {
    id: number;
    queue: string;
    exception: string;
    failed_at: string;
}

export interface WorkspaceStats {
    totalElections: number;
    activeElections: number;
    totalVoters: number;
    totalVotes: number;
    totalCandidates: number;
    codesPending: number;
    codesSent: number;
    codesUsed: number;
}

export interface ElectionOverview {
    id: number;
    title: string;
    slug: string;
    status: ElectionStatus;
    hide_live_results: boolean;
    candidates_count: number;
    voters_total: number;
    codes_sent: number;
    votes_cast: number;
    starts_at: string;
    ends_at: string;
}

export interface PendingVoterItem {
    id: number;
    election_id: number;
    election_title: string;
    email: string;
    status: string;
}

export interface AuditLogRow {
    id: number;
    organization_id: number | null;
    election_id: number | null;
    actor_user_id: number | null;
    action: string;
    ip_hash: string | null;
    metadata: string;
    created_at: string;
}

export interface HistorySummary {
    id: number;
    title: string;
    slug: string;
    total_voters: number;
    total_votes: number;
    turnout_percent: number;
    winner_name: string;
    winner_votes: number;
    ends_at: string;
}

export interface ElectionModel {
    id: number;
    organization_id: number;
    title: string;
    slug: string;
    description: string | null;
    status: ElectionStatus;
    hide_live_results: boolean;
    allow_public_results: boolean;
    starts_at: string;
    ends_at: string;
}

export interface ElectionListRow {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    status: ElectionStatus;
    hide_live_results: boolean;
    allow_public_results: boolean;
    candidates_count: number;
    voters_count: number;
    votes_count: number;
    starts_at: string;
    ends_at: string;
}

export interface CandidateRow {
    id: number;
    election_id: number;
    number: number;
    name: string;
    tagline: string | null;
    vision_mission: string | null;
}

export interface CandidateTally {
    candidate_id: number;
    number: number;
    name: string;
    tagline: string | null;
    votes: number;
    percentage: number;
}

export interface VoterCodeRow {
    id: number;
    election_id: number;
    email: string;
    status: VoterCodeStatus;
    last_error: string | null;
    sent_at: string | null;
    used_at: string | null;
}

export interface VoterDirectoryRow {
    id: number;
    election_id: number;
    election_title: string;
    election_slug: string;
    election_status: ElectionStatus;
    email: string;
    status: VoterCodeStatus;
    sent_at: string | null;
    used_at: string | null;
}

export interface ElectionFilterOption {
    id: number;
    title: string;
}

export interface MemberRow {
    id: number;
    user_id: number;
    name: string;
    email: string;
    role: 'owner' | 'committee';
}

export interface PublicElectionSummary {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    status: ElectionStatus;
    organization_name: string;
    starts_at: string;
    ends_at: string;
}
