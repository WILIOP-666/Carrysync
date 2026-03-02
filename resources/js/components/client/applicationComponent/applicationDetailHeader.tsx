import { ChevronLeft, Printer, ArrowLeft, ArrowRight, AlertTriangle, CheckCircle2, ChevronDown } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import axios from 'axios';
import { useConfirmation } from '@/contexts/ConfirmationContext';
import { useNotification } from '@/contexts/NotificationContext';
import { formatUTCDate } from '@/lib/utils/date';
import { router } from '@inertiajs/react';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';

interface Application {
    id: string;
    workflow: string;
    product: string;
    partner: string;
    partnerSubtext?: string;
    salesForecast?: string;
    status: string;
    raw_status?: string;
    startedDate: string;
    lastUpdated?: string;
    createdAt: string;
    updatedAt: string;
    partnerClientId?: string;
}

interface ApplicationDetailHeaderProps {
    application: Application;
    currentStage: { id: number; name: string } | null;
    progress: number;
    canMoveNext: boolean;
    canMovePrevious: boolean;
    stageLoading: boolean;
    onBack: () => void;
    onNextStage: () => void;
    onPreviousStage: () => void;
    onPrint?: () => void;
}

export default function ApplicationDetailHeader({
    application,
    currentStage,
    progress,
    canMoveNext,
    canMovePrevious,
    stageLoading,
    onBack,
    onNextStage,
    onPreviousStage,
    onPrint,
}: ApplicationDetailHeaderProps) {
    const { confirm } = useConfirmation();
    const { showNotification } = useNotification();
    const [checkingTasks, setCheckingTasks] = useState(false);
    const [movingStage, setMovingStage] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const { width, height } = useWindowSize();

    const handleStatusUpdate = async (newStatus: string) => {
        if (updatingStatus) return;
        
        const option = statusOptions.find(opt => opt.value === newStatus);

        if (newStatus === 'completed') {
            // 1. Validate if it's the last stage
            // canMoveNext being false means there is no next stage in the workflow
            if (canMoveNext) {
                confirm({
                    title: 'Cannot Complete Application',
                    description: (
                        <div className="flex items-start gap-3 rounded-lg bg-rose-50 border border-rose-200 p-4">
                            <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
                            <p className="text-sm text-rose-800">
                                This application is not at the final stage yet. 
                                Please complete all stages of the <strong>{application.workflow}</strong> workflow before marking it as completed.
                            </p>
                        </div>
                    ),
                    confirmText: 'Understood',
                    variant: 'default',
                    onConfirm: () => {},
                });
                return;
            }

            // 2. Validate if there are any incomplete tasks
            setUpdatingStatus(true);
            try {
                const response = await axios.get(`/client-applications/${application.id}/tasks`);
                const stages: any[] = response.data.stages ?? [];
                
                let incompleteTasks: any[] = [];
                stages.forEach((stage: any) => {
                    const incomplete = (stage.tasks ?? []).filter((t: any) => t.status !== 'completed');
                    incompleteTasks = [...incompleteTasks, ...incomplete];
                });

                if (incompleteTasks.length > 0) {
                    confirm({
                        title: 'Incomplete Tasks Remaining',
                        description: (
                            <div className="space-y-4">
                                <div className="flex items-start gap-3 rounded-lg bg-amber-50 border border-amber-200 p-4">
                                    <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                                    <p className="text-sm text-amber-800">
                                        There are still <strong>{incompleteTasks.length}</strong> incomplete task(s) across this application. 
                                        All tasks must be completed before the application can be closed as "Completed".
                                    </p>
                                </div>
                                <div className="max-h-48 overflow-y-auto rounded-lg border border-gray-100">
                                    <ul className="divide-y divide-gray-100">
                                        {incompleteTasks.map(task => (
                                            <li key={task.id} className="px-4 py-2 text-xs text-gray-600 bg-white">
                                                <div className="font-medium text-gray-900">{task.title}</div>
                                                <div className="text-gray-400">{task.stage_title}</div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ),
                        confirmText: 'Understood',
                        variant: 'default',
                        onConfirm: () => {},
                    });
                    setUpdatingStatus(false);
                    return;
                }
            } catch (error) {
                showNotification('error', 'Failed to validate application tasks');
                console.error(error);
                setUpdatingStatus(false);
                return;
            } finally {
                setUpdatingStatus(false);
            }
        }

        confirm({
            title: 'Update Status',
            description: `Are you sure you want to change the status to "${option?.label}"?`,
            confirmText: 'Update Status',
            variant: 'default',
            onConfirm: async () => {
                setUpdatingStatus(true);
                try {
                    await axios.patch(`/client-applications/${application.id}/status`, {
                        status: newStatus,
                    });
                    showNotification('success', 'Application status updated successfully');
                    
                    if (newStatus === 'completed') {
                        setShowConfetti(true);
                        // Delay the reload slightly to let user see confetti if they just finished it
                        setTimeout(() => router.reload(), 2000);
                    } else {
                        router.reload();
                    }
                } catch (error) {
                    showNotification('error', 'Failed to update application status');
                    console.error(error);
                } finally {
                    setUpdatingStatus(false);
                }
            },
        });
    };

    const statusOptions = [
        { value: 'in_progress',  label: 'In Progress',  color: 'bg-emerald-500' },
        { value: 'at_halt',      label: 'At Halt',      color: 'bg-amber-500' },
        { value: 'discontinued', label: 'Discontinued', color: 'bg-rose-500' },
        { value: 'completed',    label: 'Completed',    color: 'bg-blue-500' },
    ];

    const currentStatusOption = statusOptions.find(opt => 
        opt.value === application.raw_status || opt.label === application.status
    );

    const handleNextStageClick = async () => {
        if (checkingTasks || stageLoading) return;

        // Fetch tasks for the current stage to check completeness
        setCheckingTasks(true);
        let incompleteTasks: { id: string; title: string; status: string }[] = [];

        try {
            const response = await axios.get(`/client-applications/${application.id}/tasks`);
            const stages: any[] = response.data.stages ?? [];

            // Find the current stage and collect its incomplete tasks
            const currentStageName = (currentStage?.name ?? '').toLowerCase();
            const matchedStage = stages.find(
                (s: any) => s.title?.toLowerCase() === currentStageName ||
                            String(s.id) === String(currentStage?.id)
            );

            if (matchedStage) {
                incompleteTasks = (matchedStage.tasks ?? []).filter(
                    (t: any) => t.status !== 'completed'
                ).map((t: any) => ({
                    id: t.id,
                    title: t.title,
                    status: t.status,
                }));
            }
        } catch {
            // If check fails, still allow moving (backend will validate)
        } finally {
            setCheckingTasks(false);
        }

        const statusLabel: Record<string, string> = {
            to_do:       'To Do',
            in_progress: 'In Progress',
            in_review:   'In Review',
        };

        const hasIncomplete = incompleteTasks.length > 0;

        const description = hasIncomplete ? (
            <div className="space-y-3">
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3">
                    <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                    <p className="text-sm text-amber-800">
                        The following tasks in <strong>{currentStage?.name}</strong> are not yet completed.
                        You can still proceed, but it is recommended to complete them first.
                    </p>
                </div>
                <ul className="space-y-1.5">
                    {incompleteTasks.map(task => (
                        <li key={task.id} className="flex items-center gap-2 rounded-md bg-gray-50 border border-gray-200 px-3 py-2">
                            <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                            <span className="text-sm font-medium text-gray-800 flex-1 truncate">{task.title}</span>
                            <span className="text-xs font-medium text-amber-600 bg-amber-100 rounded-full px-2 py-0.5 shrink-0">
                                {statusLabel[task.status] ?? task.status}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        ) : (
            <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-200 p-3">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                <p className="text-sm text-green-800">
                    All tasks in <strong>{currentStage?.name}</strong> are completed.
                    Are you sure you want to advance to the next stage?
                </p>
            </div>
        );

        confirm({
            title: 'Move to Next Stage',
            description,
            confirmText: hasIncomplete ? 'Proceed Anyway' : 'Move to Next Stage',
            variant: hasIncomplete ? 'destructive' : 'default',
            onConfirm: async () => {
                setMovingStage(true);
                try {
                    await onNextStage();
                    showNotification('success', `Successfully moved to the next stage.`);
                } catch {
                    showNotification('error', 'Failed to move to the next stage. Please try again.');
                } finally {
                    setMovingStage(false);
                }
            },
        });
    };

    const handlePreviousStageClick = () => {
        confirm({
            title: 'Go Back to Previous Stage',
            description: 'Are you sure you want to go back to the previous stage? This will revert the current stage progress.',
            confirmText: 'Go Back',
            variant: 'default',
            onConfirm: async () => {
                setMovingStage(true);
                try {
                    await onPreviousStage();
                    showNotification('success', 'Successfully moved back to the previous stage.');
                } catch {
                    showNotification('error', 'Failed to go back to the previous stage. Please try again.');
                } finally {
                    setMovingStage(false);
                }
            },
        });
    };
    return (
        <div className="mb-4">
            {showConfetti && (
                <Confetti
                    width={width}
                    height={height}
                    recycle={false}
                    numberOfPieces={500}
                    style={{ zIndex: 100, position: 'fixed', top: 0, left: 0 }}
                />
            )}
            {/* ── Top bar: back arrow + current stage + progress ── */}
            <div className="flex items-center justify-between px-1 py-5 mb-2">
                {/* Left side */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="flex items-center justify-center w-8 h-8 rounded-full border border-crm-grey-muted-text text-crm-grey-muted-text hover:bg-crm-grey-muted-hover hover:text-crm-grey-muted-text transition-colors shadow-sm">
                        <ChevronLeft size={16} />
                    </button>
                    <div className="flex items-center gap-2 text-sm text-crm-grey-h3">
                        <span className="font-medium">Current Stage :</span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-crm-stroke-hard bg-white px-3 py-2 text-xs font-medium text-crm-primary-normal shadow-sm">
                            <span className="h-2 w-2 rounded-full bg-crm-primary-normal"></span>
                            {currentStage?.name ?? 'Loading...'}
                        </span>
                    </div>
                </div>

                {/* Right side: progress */}
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-600">Progress :</span>
                    <div className="h-2.5 w-56 rounded-full bg-gray-200 overflow-hidden">
                        <div
                            className="h-full rounded-full bg-green-500 transition-all duration-500"
                            style={{ width: `${(application.raw_status === 'completed' || application.status === 'Completed') ? 100 : progress}%` }}
                        />
                    </div>
                    <span className="text-sm font-semibold text-gray-700 w-8 text-right">
                        {(application.raw_status === 'completed' || application.status === 'Completed') ? 100 : progress}%
                    </span>
                </div>
            </div>

            {/* ── Main card ── */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                {/* Card header row */}
                <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100">
                    {/* Left: title + product / partner */}
                    <div>
                        <h2 className="text-base font-semibold text-gray-800 tracking-tight mb-1">
                            Application details
                        </h2>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium text-crm-primary-normal">{application.product}</span>
                            <span className="text-gray-400 text-base leading-none">.</span>
                            <span className="font-medium text-crm-primary-normal">{application.partner}</span>
                        </div>
                    </div>

                    {/* Right: print + nav buttons */}
                    <div className="flex items-center gap-2">
                        {/* Print icon */}
                        <button
                            onClick={onPrint}
                            className="flex items-center justify-center w-9 h-9 rounded-lg border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
                            title="Print"
                        >
                            <Printer size={16} />
                        </button>

                        {/* Previous */}
                        <button
                            onClick={handlePreviousStageClick}
                            disabled={!canMovePrevious || stageLoading || application.raw_status === 'completed' || application.status === 'Completed'}
                            className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                        >
                            <ArrowLeft size={14} />
                            Previous
                        </button>

                        {/* Next Stage */}
                        <button
                            onClick={handleNextStageClick}
                            disabled={!canMoveNext || stageLoading || checkingTasks || movingStage}
                            className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                        >
                            {checkingTasks ? (
                                <>
                                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
                                    Checking…
                                </>
                            ) : stageLoading ? (
                                'Loading…'
                            ) : (
                                <>
                                    Next Stage
                                    <ArrowRight size={14} />
                                </>
                            )}
                        </button>

                        {/* Status Dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    disabled={updatingStatus}
                                    className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50"
                                >
                                    <div className={`h-2 w-2 rounded-full ${currentStatusOption?.color ?? 'bg-gray-400'}`} />
                                    {currentStatusOption?.label ?? application.status}
                                    <ChevronDown size={14} className="text-gray-400" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                                {statusOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() => handleStatusUpdate(option.value)}
                                        className="flex items-center gap-2 cursor-pointer"
                                    >
                                        <div className={`h-2 w-2 rounded-full ${option.color}`} />
                                        {option.label}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Meta info row */}
                <div className="flex flex-wrap items-center divide-x divide-crm-stroke-hard px-6 py-5 text-sm">
                    <div className="flex items-center gap-1.5 pr-5">
                        <span className="text-crm-grey-h4">Workflow :</span>
                        <span className="font-medium text-crm-grey-h1">{application.workflow}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-5">
                        <span className="text-crm-grey-h4">Application ID :</span>
                        <span className="font-medium text-crm-grey-h1">{application.id}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-5">
                        <span className="text-crm-grey-h4">Partner's Client ID :</span>
                        <span className="font-medium text-crm-grey-h1">{application.partnerClientId ?? '-'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-5">
                        <span className="text-crm-grey-h4">Last Updated :</span>
                        <span className="font-medium text-crm-grey-h1">{formatUTCDate(application.lastUpdated) ?? '—'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 pl-5">
                        <span className="text-crm-grey-h4">Started at :</span>
                        <span className="font-medium text-crm-grey-h1">{formatUTCDate(application.createdAt)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
