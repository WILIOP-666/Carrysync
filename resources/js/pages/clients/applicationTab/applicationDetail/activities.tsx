import { useState, useEffect } from 'react';
import axios from 'axios';
import { Check } from 'lucide-react';
import { IconAssets } from '@/components/icon-assets';

// Type definitions
interface User {
    id: string;
    name: string;
}

interface Stage {
    id: string;
    name: string;
    description?: string;
    order: number;
    status: 'completed' | 'in_progress' | 'pending';
    is_current: boolean;
    started_at?: string;
    completed_at?: string;
}

interface Attachment {
    id: string;
    name: string;
    size: string;
    type: string;
    download_url: string;
}

interface ActivityMetadata {
    from_stage_name?: string;
    to_stage_name?: string;
    recipients?: string[];
    cc?: string[];
}

interface Activity {
    id: string;
    application_id?: string;
    stage_id?: string;
    type: 'stage_move' | 'note' | 'document' | 'email';
    title: string;
    description: string;
    created_at: string;
    user: User;
    stage?: {
        id: string;
        name: string;
    };
    metadata?: ActivityMetadata;
    attachments?: Attachment[];
}

interface StageWithActivities extends Stage {
    activities: Activity[];
}

interface ActivitiesProps {
    applicationId: string;
    onAddNote?: () => void;
    onUpload?: () => void;
}

export default function Activities({ applicationId, onAddNote, onUpload }: ActivitiesProps) {
    const [stages, setStages] = useState<StageWithActivities[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        console.log('Activities: Fetching data for application:', applicationId);
        fetchStagesAndActivities();
    }, [applicationId, refreshTrigger]);

    useEffect(() => {
        const handleActivityCreated = () => {
            console.log('Activity created event received, refreshing...');
            setRefreshTrigger(prev => prev + 1);
        };

        window.addEventListener('activityCreated', handleActivityCreated);

        return () => {
            window.removeEventListener('activityCreated', handleActivityCreated);
        };
    }, []);

    const fetchStagesAndActivities = async () => {
        try {
            setLoading(true);

            console.log('Fetching stages from:', `/client-applications/${applicationId}/stages`);
            console.log('Fetching activities from:', `/client-applications/${applicationId}/activities`);

            // Fetch both stages and activities
            const [stagesResponse, activitiesResponse] = await Promise.all([
                axios.get(`/client-applications/${applicationId}/stages`),
                axios.get(`/client-applications/${applicationId}/activities`)
            ]);

            console.log('Stages response:', stagesResponse.data);
            console.log('Activities response:', activitiesResponse.data);

            const stagesData = stagesResponse.data.stages || [];
            const activitiesData = activitiesResponse.data.activities || [];

            console.log(`Found ${stagesData.length} stages and ${activitiesData.length} activities`);

            // Group activities by stage_id
            const activityMap = new Map<string, Activity[]>();

            activitiesData.forEach((activity: Activity) => {
                const stageId = activity.stage?.id || 'unknown';
                if (!activityMap.has(stageId)) {
                    activityMap.set(stageId, []);
                }
                activityMap.get(stageId)!.push(activity);
            });

            console.log('Activity map:', activityMap);

            // Combine stages with their activities
            const stagesWithActivities = stagesData.map((stage: Stage) => {
                const stageActivities = activityMap.get(stage.id) || [];
                console.log(`Stage ${stage.name} has ${stageActivities.length} activities`);

                return {
                    ...stage,
                    activities: stageActivities
                };
            });

            setStages(stagesWithActivities);
            setError(null);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load activities');
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        console.log('Refreshing activities...');
        setRefreshTrigger(prev => prev + 1);
    };

    if (loading) {
        return (
            <div className="flex-1 rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="p-6 text-center text-gray-500">
                    Loading...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex-1 rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="p-6 text-center text-red-500">{error}</div>
            </div>
        );
    }

    if (stages.length === 0) {
        return (
            <div className="flex-1 rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="p-6 text-center text-gray-500">
                    No stages found. Please configure workflow stages first.
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {stages.map((stage, index) => (
                <StageAccordion
                    key={stage.id}
                    stage={stage}
                    isLast={index === stages.length - 1}
                    onRefresh={handleRefresh}
                    onAddNote={onAddNote}
                    onUpload={onUpload}
                />
            ))}
        </div>
    );
}

interface StageAccordionProps {
    stage: StageWithActivities;
    isLast: boolean;
    onRefresh: () => void;
    onAddNote?: () => void;
    onUpload?: () => void;
}

function StageAccordion({ stage, isLast, onRefresh, onAddNote, onUpload }: StageAccordionProps) {
    // Only expand if it's the current stage
    const [isExpanded, setIsExpanded] = useState(stage.is_current);

    // Update expanded state when stage.is_current changes
    useEffect(() => {
        setIsExpanded(stage.is_current);
    }, [stage.is_current]);

    console.log(`Stage ${stage.name}: is_current=${stage.is_current}, isExpanded=${isExpanded}, activities=${stage.activities.length}`);

    return (
        <div className="flex gap-4">
            {/* Timeline Icon */}
            <div className="flex flex-col items-center pt-1">
                <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${stage.status === 'completed'
                        ? 'border-crm-primary-normal bg-crm-primary-normal'
                        : stage.is_current
                            ? 'border-crm-primary-normal bg-white'
                            : 'border-gray-300 bg-white'
                        }`}>
                    {stage.status === 'completed' && (
                        <Check className="h-3 w-3 text-white" />
                    )}
                    {stage.is_current && (
                        <div className="h-3 w-3 rounded-full bg-crm-primary-normal"></div>
                    )}
                </div>
                {!isLast && (
                    <div className={`w-0.5 flex-1 ${isExpanded ? 'min-h-[200px]' : 'h-6'} bg-gray-300`}></div>
                )}
            </div>

            {/* Stage Card */}
            <div className="flex-1 pb-6">
                {/* Stage header row */}
                <div
                    className={`rounded-lg px-4 py-3 transition-colors ${
                        stage.status === 'completed'
                            ? 'bg-crm-main-fill-bg'
                            : stage.is_current
                                ? 'bg-crm-main-fill-bg border border-crm-primary-normal/25'
                                : 'bg-gray-50'
                    }`}
                >
                    <div className="flex items-center justify-between gap-4">
                        {/* Stage name — clicking it toggles expand */}
                        <span
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="cursor-pointer text-sm font-medium text-gray-900 hover:opacity-75 flex-1"
                        >
                            {stage.name}
                        </span>

                        {/* Action buttons — only on the current (active) stage */}
                        {stage.is_current && (
                            <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                                {/* Add Notes */}
                                <button onClick={onAddNote} className="rounded-lg">
                                    <IconAssets name="note-outline" />
                                </button>

                                {/* Email */}
                                <button onClick={onAddNote} className="rounded-lg">
                                    <IconAssets name="email-outline" />
                                </button>

                                {/* Calendar */}
                                <button onClick={onAddNote} className="rounded-lg">
                                    <IconAssets name="calendar-outline" />
                                </button>

                                {/* Upload */}
                                <button
                                    onClick={onUpload}
                                    className="rounded-lg"
                                    title="Upload document">
                                    <IconAssets name="upload-outline" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Expanded Activities */}
                {isExpanded && stage.activities.length > 0 && (
                    <div className="mt-4 space-y-3">
                        {stage.activities.map((activity) => (
                            <ActivityCard
                                key={activity.id}
                                activity={activity}
                                stageName={stage.name}
                                onRefresh={onRefresh}
                            />
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {isExpanded && stage.activities.length === 0 && (
                    <div className="mt-4 rounded-lg border border-purple-200 bg-purple-50 p-8 text-center">
                        <p className="text-sm text-gray-500">No activities in this stage yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}

interface ActivityCardProps {
    activity: Activity;
    stageName: string;
    onRefresh: () => void;
}

function ActivityCard({ activity, stageName, onRefresh }: ActivityCardProps) {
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

// Individual Activity Components
function StageMoveActivity({ activity }: { activity: Activity }) {
    return (
        <>
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-linear-to-br from-blue-400 to-purple-400"></div>
                    <div>
                        <span className="text-sm font-medium text-gray-900">{activity.user.name}</span>
                        <span className="text-sm text-gray-500"> moved the stage</span>
                    </div>
                </div>
                <span className="text-xs text-gray-500">{activity.created_at}</span>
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

function NoteActivity({ activity, onRefresh }: { activity: Activity; onRefresh: () => void }) {
    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(activity.title);
    const [content, setContent] = useState(activity.description);

    const handleUpdate = async () => {
        try {
            // CHANGE THIS LINE - use activitynotes endpoint
            await axios.put(`/client-applications/${activity.application_id}/activitynotes/${activity.id}`, {
                title,
                description: content, // CHANGE: backend expects 'description' not 'content'
            });
            setIsEditing(false);
            onRefresh();
        } catch (err) {
            console.error('Error updating note:', err);
            alert('Failed to update note');
        }
    };

    const handleDelete = async () => {
        if (!confirm('Delete this note?')) return;
        try {
            // CHANGE THIS LINE - use activitynotes endpoint
            await axios.delete(`/client-applications/${activity.application_id}/activitynotes/${activity.id}`);
            onRefresh();
        } catch (err) {
            console.error('Error deleting note:', err);
            alert('Failed to delete note');
        }
    };

    return (
        <>
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-linear-to-br from-pink-400 to-orange-400"></div>
                    <div>
                        <span className="text-sm font-medium text-gray-900">{activity.user.name}</span>
                        <span className="text-sm text-gray-500"> created a note</span>
                    </div>
                </div>
                <span className="text-xs text-gray-500">{activity.created_at}</span>
            </div>
            <div className="pl-10">
                <div className="flex items-start gap-2">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mt-0.5">
                        <path
                            d="M11 1.33333H5C3 1.33333 2 2 2 4.33333V14C2 14.3682 2.29848 14.6667 2.66667 14.6667H11C13 14.6667 14 14 14 11.6667V4.33333C14 2 13 1.33333 11 1.33333Z"
                            stroke="#667085"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <div className="flex-1">
                        <div className="mb-2 flex items-center justify-between">
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="flex-1 rounded border px-2 py-1 text-sm font-semibold"
                                />
                            ) : (
                                <h4 className="text-sm font-semibold text-gray-900">{activity.title}</h4>
                            )}
                            <div className="flex gap-2">
                                {isEditing ? (
                                    <>
                                        <button onClick={handleUpdate} className="text-xs text-green-600 hover:underline">Save</button>
                                        <button onClick={() => setIsEditing(false)} className="text-xs text-gray-600 hover:underline">Cancel</button>
                                    </>
                                ) : (
                                    <>
                                        <button onClick={() => setIsEditing(true)} className="text-xs text-purple-600 hover:underline">Edit</button>
                                        <button onClick={handleDelete} className="text-xs text-red-600 hover:underline">Delete</button>
                                    </>
                                )}
                            </div>
                        </div>
                        {isEditing ? (
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className="w-full rounded border px-2 py-1 text-sm"
                                rows={3}
                            />
                        ) : (
                            <p className="text-sm text-gray-600">{activity.description}</p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function DocumentActivity({ activity }: { activity: Activity }) {
    return (
        <>
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-linear-to-br from-green-400 to-teal-400"></div>
                    <div>
                        <span className="text-sm font-medium text-gray-900">{activity.user.name}</span>
                        <span className="text-sm text-gray-500"> added documents</span>
                    </div>
                </div>
                <span className="text-xs text-gray-500">{activity.created_at}</span>
            </div>
            <div className="pl-10">
                <div className="mb-2 flex items-center justify-between">
                    <h4 className="text-sm font-semibold">{activity.attachments?.length || 0} Attachments</h4>
                    {activity.attachments && activity.attachments.length > 1 && (
                        <button
                            onClick={() => window.location.href = `/activities/${activity.id}/attachments/download`}
                            className="text-sm text-blue-600 hover:underline"
                        >
                            download all
                        </button>
                    )}
                </div>
                <div className="flex flex-wrap gap-2">
                    {activity.attachments?.map((file) => (
                        <div key={file.id} className="flex items-center gap-2 rounded-lg border bg-gray-50 px-2 py-1.5">
                            <div className="h-6 w-6 rounded bg-red-100 flex items-center justify-center">
                                <span className="text-xs">📄</span>
                            </div>
                            <div>
                                <p className="text-xs font-medium">{file.name}</p>
                                <p className="text-xs text-gray-500">{file.size}</p>
                            </div>
                            <a href={file.download_url} className="text-gray-400 hover:text-gray-600">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <path d="M8 2v8m0 0l-3-3m3 3l3-3M3 13h10" stroke="currentColor" strokeWidth="1.5" />
                                </svg>
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

function EmailActivity({ activity }: { activity: Activity }) {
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