import { memo } from 'react';
import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';
import { StageMoveActivity } from './activity-items/StageMoveActivity';
import { NoteActivity } from './activity-items/NoteActivity';
import { DocumentActivity } from './activity-items/DocumentActivity';
import { EmailActivity } from './activity-items/EmailActivity';
import { TaskActivity } from './activity-items/TaskActivity';

interface ActivityCardProps {
    activity: Activity;
    applicationId: string;
    stageName?: string;
    onRefresh: () => void;
    supersededIds?: Set<string>; // IDs of activities superseded by a newer note update
}

export const ActivityCard = memo(({ activity, applicationId, onRefresh, supersededIds }: ActivityCardProps) => {
    const activityType = (activity.type || '').toLowerCase();
    const isSuperseded = supersededIds?.has(activity.id) ?? false;

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md">
            {['stage_move', 'stage_moved'].includes(activityType) && (
                <StageMoveActivity activity={activity} />
            )}
            {activityType.includes('note') && (
                <NoteActivity activity={activity} applicationId={applicationId} onRefresh={onRefresh} isSuperseded={isSuperseded} />
            )}
            {activityType.includes('task') && (
                <TaskActivity activity={activity} />
            )}
            {activityType.includes('document') && (
                <DocumentActivity activity={activity} />
            )}
            {activityType.includes('email') && (
                <EmailActivity activity={activity} />
            )}
        </div>
    );
});

ActivityCard.displayName = 'ActivityCard';
