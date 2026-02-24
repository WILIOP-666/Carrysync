import { useState } from 'react';
import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';

export function EmailActivity({ activity }: { activity: Activity }) {
    const [showFull, setShowFull] = useState(false);

    return (
        <>
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-linear-to-br from-yellow-400 to-red-400"></div>
                    <div>
                        <span className="text-sm font-medium text-gray-900">{activity.user.name}</span>
                        <span className="text-sm text-gray-500"> sent an email</span>
                    </div>
                </div>
                <span className="text-xs text-gray-500">{activity.created_at}</span>
            </div>
            <div className="pl-10">
                <div className="mb-2">
                    <span className="text-xs text-gray-500">Sub: </span>
                    <span className="text-sm font-semibold">{activity.title}</span>
                </div>
                {activity.metadata?.recipients && (
                    <div className="mb-2 flex items-center gap-2">
                        <span className="text-xs text-gray-500">To:</span>
                        <div className="flex gap-1">
                            {activity.metadata.recipients.map((email, i) => (
                                <span key={i} className="rounded-full bg-purple-100 px-2 py-0.5 text-xs">
                                    {email.split('@')[0]}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
                <p className="text-sm text-gray-600">
                    {showFull ? activity.description : activity.description?.substring(0, 150)}
                    {activity.description?.length > 150 && (
                        <button onClick={() => setShowFull(!showFull)} className="ml-1 text-blue-600 hover:underline">
                            {showFull ? 'See less' : '... See more'}
                        </button>
                    )}
                </p>
            </div>
        </>
    );
}
