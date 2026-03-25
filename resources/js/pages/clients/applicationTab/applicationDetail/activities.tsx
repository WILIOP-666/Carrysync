import { useState, useEffect } from 'react';
import axios from 'axios';
import { Check } from 'lucide-react';
import { IconAssets } from '@/components/icon-assets';
import { AppTooltip } from '@/components/ui/app-tooltip';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { Skeleton } from '@mui/material';
import { Stack } from '@mui/material';

import {
    Activity,
    Stage,
    PaginationData
} from './types';
import { ActivityCard } from '@/components/client/applicationComponent/applicationDetailComponent/activitiesComponent/ActivityCard';
import Pagination from '@/components/ui/pagination';

interface ActivitiesProps {
    applicationId: string;
    onAddNote?: () => void;
    onUpload?: () => void;
    onSendEmail?: () => void;
}

export default function Activities({ applicationId, onAddNote, onUpload, onSendEmail }: ActivitiesProps) {
    const [stages, setStages] = useState<Stage[]>([]);
    const [initialData, setInitialData] = useState<{
        activities: Activity[];
        pagination: PaginationData | null;
        currentStageId: string | null;
    }>({ activities: [], pagination: null, currentStageId: null });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Preload stage action icons to prevent staggered visual rendering
    useEffect(() => {
        ['note-outline', 'email-outline', 'calendar-outline', 'upload-outline'].forEach(name => {
            const img = new Image();
            img.src = `/Assets/${name}.svg`;
        });
    }, []);

    useEffect(() => {
        console.log('Activities: Fetching data for application:', applicationId);
        fetchStages();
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

    const fetchStages = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/client-applications/${applicationId}/stages`);
            setStages(response.data.stages || []);
            setInitialData({
                activities: response.data.initial_activities || [],
                pagination: response.data.pagination || null,
                currentStageId: response.data.current_stage?.id || null
            });
            setError(null);
        } catch (err) {
            console.error('Error fetching stages:', err);
            setError('Failed to load stages');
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
            <div className="flex gap-4 h-full">
                <Stack spacing={2} className='w-full'>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                </Stack>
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
                    applicationId={applicationId}
                    stage={stage}
                    index={index}
                    isLast={index === stages.length - 1}
                    onAddNote={onAddNote}
                    onUpload={onUpload}
                    onSendEmail={onSendEmail}
                    initialActivities={initialData.currentStageId === stage.id ? initialData.activities : []}
                    initialPagination={initialData.currentStageId === stage.id ? initialData.pagination : null}
                />
            ))}
        </div>
    );
}

interface StageAccordionProps {
    applicationId: string;
    stage: Stage;
    index: number;
    isLast: boolean;
    onAddNote?: () => void;
    onUpload?: () => void;
    onSendEmail?: () => void;
    initialActivities?: Activity[];
    initialPagination?: PaginationData | null;
}

function StageAccordion({
    applicationId,
    stage,
    index,
    isLast,
    onAddNote,
    onUpload,
    onSendEmail,
    initialActivities = [],
    initialPagination = null
}: StageAccordionProps) {
    const [isExpanded, setIsExpanded] = useState(stage.is_current);
    const [activities, setActivities] = useState<Activity[]>(initialActivities);
    const [loading, setLoading] = useState(stage.is_current && initialActivities.length === 0);
    const [pagination, setPagination] = useState<PaginationData | null>(initialPagination);
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    useEffect(() => {
        if (isExpanded && activities.length === 0) {
            fetchActivities(1);
        }
    }, [isExpanded]);

    const fetchActivities = async (page: number, direction: 'asc' | 'desc' = sortDirection) => {
        try {
            setLoading(true);
            const response = await axios.get(`/client-applications/${applicationId}/activities`, {
                params: {
                    stage_id: stage.id,
                    page: page,
                    direction: direction,
                }
            });

            const newActivities = response.data.activities;
            const paginationData = response.data.pagination;

            setActivities(newActivities);
            setPagination(paginationData);
        } catch (err) {
            console.error(`Error fetching activities for stage ${stage.id}:`, err);
        } finally {
            setLoading(false);
        }
    };

    const handleSortChange = (direction: 'asc' | 'desc') => {
        setSortDirection(direction);
        fetchActivities(1, direction);
    };

    const handleRefresh = () => {
        fetchActivities(pagination?.current_page || 1);
    };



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
                    <div className={`w-0.5 flex-1 ${isExpanded ? 'h-full' : 'h-6'} bg-gray-300`}></div>
                )}
            </div>

            {/* Stage Card */}
            <div className="flex-1 pb-6 min-w-0">
                {/* Stage header row */}
                <div
                    className={`rounded-lg px-4 py-3 transition-colors ${stage.status === 'completed'
                        ? 'bg-crm-main-fill-bg'
                        : stage.is_current
                            ? 'bg-crm-main-fill-bg border border-crm-primary-normal/25'
                            : 'bg-crm-main-fill-bg'
                        }`}>
                    <AppTooltip message="Click to Expand">
                        <div className="flex items-center justify-between gap-4">
                            {/* Stage name — clicking it toggles expand */}
                            <div
                                onClick={() => setIsExpanded(!isExpanded)}
                                className="cursor-pointer flex items-center gap-2 flex-1 hover:opacity-75"
                            >

                                <span className="text-sm font-medium text-gray-900">
                                    {stage.name}
                                </span>
                            </div>

                            {/* Action buttons — only on the current (active) stage */}
                            {stage.is_current && (
                                <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                                    {/* Add Notes */}
                                    <AppTooltip message="Add Notes">
                                        <button onClick={onAddNote} className="rounded-lg cursor-pointer">
                                            <IconAssets name="note-outline" />
                                        </button>
                                    </AppTooltip>

                                    {/* Email */}
                                    <AppTooltip message="Sending Email">
                                        <button onClick={onSendEmail} className="rounded-lg cursor-pointer">
                                            <IconAssets name="email-outline" />
                                        </button>
                                    </AppTooltip>

                                    {/* Calendar */}
                                    <AppTooltip message="Add Appoinment">
                                        <button onClick={onAddNote} className="rounded-lg cursor-pointer">
                                            <IconAssets name="calendar-outline" />
                                        </button>
                                    </AppTooltip>

                                    {/* Upload */}
                                    <AppTooltip message="Upload Document">
                                        <button
                                            onClick={onUpload}
                                            className="rounded-lg cursor-pointer"
                                            title="Upload document">
                                            <IconAssets name="upload-outline" />
                                        </button>
                                    </AppTooltip>
                                </div>
                            )}
                        </div>
                    </AppTooltip>
                </div>

                {/* Expanded Activities */}
                {isExpanded && (
                    <div className="mt-4 space-y-3 bg-crm-main-fill-bg p-4 rounded-lg border border-crm-primary-normal/25">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-crm-primary-normal">
                                STAGE {index + 1}
                            </h3>

                            {/* Short acs or dsc */}
                            <div className="flex items-center gap-1">
                                <AppTooltip message="Sort Oldest First">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleSortChange('asc'); }}
                                        className={`p-1 rounded transition-colors ${sortDirection === 'asc' ? 'bg-crm-primary-normal text-white' : 'text-gray-400 hover:bg-gray-100'}`}
                                    >
                                        <ArrowUp className="h-4 w-4" />
                                    </button>
                                </AppTooltip>
                                <AppTooltip message="Sort Newest First">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleSortChange('desc'); }}
                                        className={`p-1 rounded transition-colors ${sortDirection === 'desc' ? 'bg-crm-primary-normal text-white' : 'text-gray-400 hover:bg-gray-100'}`}>
                                        <ArrowDown className="h-4 w-4" />
                                    </button>
                                </AppTooltip>
                            </div>
                        </div>

                        {loading ? (
                            <Stack spacing={2} className='w-full'>
                                <Skeleton height={60} />
                                <Skeleton height={60} />
                                <Skeleton height={60} />
                            </Stack>
                        ) : activities.length > 0 ? (
                            <>
                                {/* Build set of IDs that have been superseded by newer note updates */}
                                {(() => {
                                    // 1. Group all activities by note_id (if they have one)
                                    const notesById = new Map<string, typeof activities>();
                                    activities.forEach(a => {
                                        const noteId = a.metadata?.note_id;
                                        if (noteId) {
                                            if (!notesById.has(noteId)) notesById.set(noteId, []);
                                            notesById.get(noteId)!.push(a);
                                        }
                                    });

                                    // 2. Determine which activity IDs are superseded
                                    // An activity is superseded if it is NOT the newest entry for that note_id,
                                    // OR if the newest entry for that note_id is a 'note_deleted' action.
                                    const supersededIds = new Set<string>();

                                    notesById.forEach((noteActivities) => {
                                        // Sort by created_at descending (newest first)
                                        noteActivities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

                                        const newestActivity = noteActivities[0];
                                        const isDeleted = newestActivity.type === 'note_deleted';

                                        noteActivities.forEach(a => {
                                            // If it's deleted, ALL history is superseded (uneditable).
                                            // If not deleted, only older history is superseded.
                                            if (isDeleted) {
                                                supersededIds.add(a.id);
                                            } else if (a.id !== newestActivity.id) {
                                                supersededIds.add(a.id);
                                            }
                                        });
                                    });
                                    return activities.map((activity) => (
                                        <ActivityCard
                                            key={activity.id}
                                            applicationId={applicationId}
                                            activity={activity}
                                            stageName={stage.name}
                                            onRefresh={handleRefresh}
                                            supersededIds={supersededIds}
                                        />
                                    ));
                                })()
                                }

                                {/* Pagination inside Stage */}
                                {pagination && pagination.total > 5 && (
                                    <div className="pt-2">
                                        <Pagination
                                            currentPage={pagination.current_page}
                                            totalPages={pagination.last_page}
                                            itemsPerPage={5}
                                            onPageChange={(page) => fetchActivities(page)}
                                            className="border-none bg-transparent px-0"
                                        />
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                                <p className="text-sm text-gray-500">No activities found for this stage.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}