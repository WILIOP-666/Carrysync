import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';
import { StageMoveActivity } from './activity-items/StageMoveActivity';
import { NoteActivity } from './activity-items/NoteActivity';
import { DocumentActivity } from './activity-items/DocumentActivity';
import { EmailActivity } from './activity-items/EmailActivity';

interface ActivityCardProps {
    activity: Activity;
    stageName: string;
    onRefresh: () => void;
}

export function ActivityCard({ activity, onRefresh }: ActivityCardProps) {
    console.log('Rendering activity:', activity);

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            {activity.type === 'stage_move' && <StageMoveActivity activity={activity} />}
            {activity.type === 'note' && <NoteActivity activity={activity} onRefresh={onRefresh} />}
            {activity.type === 'document' && <DocumentActivity activity={activity} />}
            {activity.type === 'email' && <EmailActivity activity={activity} />}
        </div>
    );
}
