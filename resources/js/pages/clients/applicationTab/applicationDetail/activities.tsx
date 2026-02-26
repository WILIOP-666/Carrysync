import { useState, useEffect, useMemo } from 'react';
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
    StageWithActivities 
} from './types';
import { ActivityCard } from '@/components/client/applicationComponent/applicationDetailComponent/activitiesComponent/ActivityCard';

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
                    stage={stage}
                    index={index}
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
    index: number;
    isLast: boolean;
    onRefresh: () => void;
    onAddNote?: () => void;
    onUpload?: () => void;
}

function StageAccordion({ stage, index, isLast, onRefresh, onAddNote, onUpload }: StageAccordionProps) {
    // Only expand if it's the current stage
    const [isExpanded, setIsExpanded] = useState(stage.is_current);
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    // Update expanded state when stage.is_current changes
    useEffect(() => {
        setIsExpanded(stage.is_current);
    }, [stage.is_current]);

    // Robust sorting logic
    const sortedActivities = useMemo(() => {
        if (!stage.activities) return [];
        
        return [...stage.activities].sort((a, b) => {
            // Coba parsing tanggal secara aman
            const timeA = a.created_at ? new Date(a.created_at.replace(/-/g, '/')).getTime() : 0;
            const timeB = b.created_at ? new Date(b.created_at.replace(/-/g, '/')).getTime() : 0;
            
            // Jika parsing gagal, gunakan perbandingan string (alphabetical) sebagai fallback
            if (isNaN(timeA) || isNaN(timeB)) {
                return sortDirection === 'asc' 
                    ? (a.created_at || '').localeCompare(b.created_at || '')
                    : (b.created_at || '').localeCompare(a.created_at || '');
            }

            return sortDirection === 'asc' ? timeA - timeB : timeB - timeA;
        });
    }, [stage.activities, sortDirection]);

    console.log(`Stage ${stage.name} - Sorted activities (${sortDirection}):`, sortedActivities.length);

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
            <div className="flex-1 pb-6">
                {/* Stage header row */}
                <div
                    className={`rounded-lg px-4 py-3 transition-colors ${
                        stage.status === 'completed'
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
                                    <IconAssets name="note-outline"/>
                                </button>
                                </AppTooltip>

                                {/* Email */}
                                <AppTooltip message="Sending Email">
                                <button onClick={onAddNote} className="rounded-lg cursor-pointer">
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
                {isExpanded && stage.activities.length > 0 && (
                    <div className="mt-4 space-y-3 bg-crm-main-fill-bg p-4 rounded-lg border border-crm-primary-normal/25">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-crm-primary-normal">
                                STAGE {index + 1}
                            </h3>

                            {/* Short acs or dsc */}
                            <div className="flex items-center gap-1">
                                <AppTooltip message="Sort Oldest First">
                                <button
                                    onClick={() => setSortDirection('asc')}
                                    className={`p-1 rounded transition-colors ${sortDirection === 'asc' ? 'bg-crm-primary-normal text-white' : 'text-gray-400 hover:bg-gray-100'}`}
                                >
                                    <ArrowUp className="h-4 w-4" />
                                </button>
                                </AppTooltip>
                                <AppTooltip message="Sort Newest First">
                                <button
                                    onClick={() => setSortDirection('desc')}
                                    className={`p-1 rounded transition-colors ${sortDirection === 'desc' ? 'bg-crm-primary-normal text-white' : 'text-gray-400 hover:bg-gray-100'}`}>
                                    <ArrowDown className="h-4 w-4" />
                                </button>
                                </AppTooltip>
                            </div>
                        </div>
                        {sortedActivities.map((activity) => (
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
                    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center mt-3">
                        <p className="text-sm text-gray-500">No activities found for this stage.</p>
                    </div>
                )}
            </div>
        </div>
    );
}