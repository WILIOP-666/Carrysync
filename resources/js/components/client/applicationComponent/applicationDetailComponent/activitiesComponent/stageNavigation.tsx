import { useState, useEffect } from 'react';
import axios from 'axios';

interface Stage {
    id: string;
    name: string;
    description?: string;
    status: 'completed' | 'in_progress' | 'pending';
    is_current: boolean;
}

interface StageNavigationProps {
    applicationId: string;
    onStageChange?: (data: {
        current_stage: Stage | null;
        can_move_next: boolean;
        can_move_previous: boolean;
        stages: Stage[];
    }) => void;
    headless?: boolean; // If true, don't render UI, just manage state
}

export default function StageNavigation({
    applicationId,
    onStageChange,
    headless = false
}: StageNavigationProps) {
    const [stages, setStages] = useState<Stage[]>([]);
    const [currentStage, setCurrentStage] = useState<Stage | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchStages();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [applicationId]);

    const fetchStages = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/client-applications/${applicationId}/stages`);
            const fetchedStages = response.data.stages;
            const fetchedCurrentStage = response.data.current_stage;

            setStages(fetchedStages);
            setCurrentStage(fetchedCurrentStage);
            setError(null);

            // Notify parent component of state changes
            if (onStageChange) {
                onStageChange({
                    current_stage: fetchedCurrentStage,
                    can_move_next: canMoveNext(fetchedStages, fetchedCurrentStage),
                    can_move_previous: canMovePrevious(fetchedStages, fetchedCurrentStage),
                    stages: fetchedStages,
                });
            }
        } catch (err) {
            console.error('Error fetching stages:', err);
            setError('Failed to load stages');
        } finally {
            setLoading(false);
        }
    };

    const canMoveNext = (stageList: Stage[], current: Stage | null): boolean => {
        if (!current) return false;
        const currentIndex = stageList.findIndex(s => s.id === current.id);
        return currentIndex < stageList.length - 1;
    };

    const canMovePrevious = (stageList: Stage[], current: Stage | null): boolean => {
        if (!current) return false;
        const currentIndex = stageList.findIndex(s => s.id === current.id);
        return currentIndex > 0;
    };

    // If headless mode, don't render anything
    if (headless) {
        return null;
    }

    // Regular UI mode
    if (loading && stages.length === 0) {
        return (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
                <div className="text-center text-gray-500">Loading stages...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <div className="text-center text-red-600">{error}</div>
            </div>
        );
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            {/* Current Stage Info */}
            {currentStage && (
                <div className="mb-6">
                    <div className="mb-2 text-sm text-gray-500">Current Stage</div>
                    <div className="text-xl font-semibold text-gray-900">
                        {currentStage.name}
                    </div>
                    {currentStage.description && (
                        <div className="mt-1 text-sm text-gray-600">
                            {currentStage.description}
                        </div>
                    )}
                </div>
            )}

            {/* Progress Bar */}
            <div className="mb-6">
                <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium text-purple-600">
                        {Math.round(
                            (stages.filter(s => s.status === 'completed').length /
                                stages.length) *
                            100
                        )}
                        %
                    </span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-200">
                    <div
                        className="h-2 rounded-full bg-purple-600 transition-all"
                        style={{
                            width: `${(stages.filter(s => s.status === 'completed').length /
                                stages.length) *
                                100
                                }%`,
                        }}
                    ></div>
                </div>
            </div>

            {/* Stage Timeline */}
            <div className="mb-6 space-y-2">
                {stages.map((stage, index) => (
                    <div
                        key={stage.id}
                        className={`flex items-center gap-3 rounded-lg p-3 ${stage.is_current
                            ? 'bg-purple-50 border border-purple-200'
                            : 'bg-gray-50'
                            }`}
                    >
                        <div
                            className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${stage.status === 'completed'
                                ? 'bg-green-500 text-white'
                                : stage.is_current
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-gray-300 text-gray-600'
                                }`}
                        >
                            {stage.status === 'completed' ? (
                                <svg
                                    className="h-5 w-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                            ) : (
                                <span className="text-sm font-medium">{index + 1}</span>
                            )}
                        </div>
                        <div className="flex-1">
                            <div
                                className={`text-sm font-medium ${stage.is_current ? 'text-purple-900' : 'text-gray-900'
                                    }`}
                            >
                                {stage.name}
                            </div>
                            {stage.is_current && (
                                <div className="text-xs text-purple-600">Active</div>
                            )}
                        </div>
                        <div className="text-xs text-gray-500">
                            {stage.status === 'completed' && '✓ Completed'}
                            {stage.status === 'in_progress' && '⏳ In Progress'}
                            {stage.status === 'pending' && '○ Pending'}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}