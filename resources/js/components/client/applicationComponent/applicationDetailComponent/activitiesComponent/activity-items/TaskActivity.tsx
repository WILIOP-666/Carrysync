import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { IconAssets } from '@/components/icon-assets';
import { formatUTCDate } from '@/lib/utils/date';

interface TaskActivityProps {
    activity: Activity;
}

export function TaskActivity({ activity }: TaskActivityProps) {
    const isDeleted = activity.type === 'task_deleted';
    const isUpdated = activity.type === 'task_updated';

    const getStatusText = () => {
        if (isDeleted) return 'Deleted a Task';
        if (isUpdated) return 'Updated a Task';
        return 'Created a Task';
    };

    return (
        <div className={`${isDeleted ? 'opacity-60 italic' : ''}`}>
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                        <AvatarFallback>{(activity.user?.name || 'U').charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex justify-between items-center gap-3">
                        <span className="text-sm text-crm-grey-h1 font-medium">{activity.user?.name || 'Unknown User'}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${isDeleted ? 'bg-red-100 text-red-600' :
                            isUpdated ? 'bg-blue-100 text-blue-600' :
                                'bg-green-100 text-green-600'
                            }`}>
                            {getStatusText()}
                        </span>
                    </div>
                </div>
                <span className="text-xs text-gray-500 mt-1">{formatUTCDate(activity.created_at)}</span>
            </div>
            <hr className="w-full border-gray-100" />
            <div className="py-4">
                <div className="flex items-start gap-2">
                    <IconAssets name="task-outline" className='mt-1 opacity-70' />
                    <div className="flex-1">
                        <h4 className={`text-base font-semibold ${isDeleted ? 'line-through text-gray-400' : 'text-crm-grey-h1'}`}>
                            {activity.title}
                        </h4>
                        <div
                            className={`text-sm mt-1 ${isDeleted ? 'text-gray-400' : 'text-gray-600'}`}
                            dangerouslySetInnerHTML={{ __html: activity.description ?? '' }}
                        />
                        {activity.metadata?.status && (
                            <div className="mt-2 flex items-center gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Current Status:</span>
                                <span className="text-xs font-semibold px-2 py-0.5 bg-gray-100 rounded text-gray-600">
                                    {String(activity.metadata.status).replace('_', ' ')}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
