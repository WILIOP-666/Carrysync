import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';
import { formatUTCDate } from '@/lib/utils/date';

export function StageMoveActivity({ activity }: { activity: Activity }) {
    return (
        <>
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-linear-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white text-xs font-bold">
                        {(activity.user?.name || 'U').charAt(0)}
                    </div>
                    <div>
                        <span className="text-sm font-medium text-gray-900">{activity.user?.name || 'Unknown User'}</span>
                        <span className="text-sm text-gray-500"> moved the stage</span>
                    </div>
                </div>
                <span className="text-xs text-gray-500">{formatUTCDate(activity.created_at)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                        d="M8 3.33333V12.6667M8 12.6667L4 8.66667M8 12.6667L12 8.66667"
                        stroke="#10B981"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
                <span className="text-gray-700">
                    <span className="font-medium">{activity.metadata?.from_stage_name}</span>
                    {' to '}
                    <span className="font-medium">{activity.metadata?.to_stage_name}</span>
                </span>
            </div>
        </>
    );
}
