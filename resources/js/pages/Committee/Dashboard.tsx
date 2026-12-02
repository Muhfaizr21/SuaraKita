import { Head } from '@inertiajs/react';
import { WorkspaceOverviewContent } from '../../components/dashboard/WorkspaceOverviewContent';
import type {
    AuditLogRow,
    ElectionOverview,
    PendingVoterItem,
    SharedPageProps,
    WorkspaceStats,
} from '../../types/suarakita';

interface CommitteeDashboardProps extends SharedPageProps {
    stats: WorkspaceStats;
    elections: ElectionOverview[];
    recentLogs: AuditLogRow[];
    pendingVoters: PendingVoterItem[];
}

export default function CommitteeDashboard({ stats, elections, recentLogs, pendingVoters }: CommitteeDashboardProps) {
    return (
        <>
            <Head title="Workspace Panitia Anggota — SuaraKita" />
            <WorkspaceOverviewContent
                roleVariant="committee"
                stats={stats}
                elections={elections}
                recentLogs={recentLogs}
                pendingVoters={pendingVoters}
            />
        </>
    );
}
