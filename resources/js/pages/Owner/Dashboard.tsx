import { Head } from '@inertiajs/react';
import { WorkspaceOverviewContent } from '../../components/dashboard/WorkspaceOverviewContent';
import type {
    AuditLogRow,
    ElectionOverview,
    PendingVoterItem,
    SharedPageProps,
    WorkspaceStats,
} from '../../types/suarakita';

interface OwnerDashboardProps extends SharedPageProps {
    stats: WorkspaceStats;
    elections: ElectionOverview[];
    recentLogs: AuditLogRow[];
    pendingVoters: PendingVoterItem[];
}

export default function OwnerDashboard({ stats, elections, recentLogs, pendingVoters }: OwnerDashboardProps) {
    return (
        <>
            <Head title="Dashboard Panitia Owner — SuaraKita" />
            <WorkspaceOverviewContent
                roleVariant="owner"
                stats={stats}
                elections={elections}
                recentLogs={recentLogs}
                pendingVoters={pendingVoters}
            />
        </>
    );
}
