import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ListTodo } from 'lucide-react';
import { useState } from 'react';
import CreateTaskForm from './createTaskForm';
import { TaskTable } from './taskTable';

interface WorkflowTabsProps {
    applicationId: string;
    stages: any[];
    users: any[];
    onTaskCreated: () => void;
    onTaskUpdated: () => void;
    onTaskDeleted: () => void;
}

export function WorkflowTabs({
    applicationId,
    stages,
    users,
    onTaskCreated,
    onTaskUpdated,
    onTaskDeleted
}: WorkflowTabsProps) {
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [selectedStage, setSelectedStage] = useState<{
        id: number;
        title: string;
    } | null>(null);

    const handleAddTask = (stageId: number, stageTitle: string) => {
        setSelectedStage({ id: stageId, title: stageTitle });
        setOpenCreateModal(true);
    };

    const handleCloseModal = () => {
        setOpenCreateModal(false);
        setSelectedStage(null);
    };

    const handleTaskCreated = () => {
        onTaskCreated();
        handleCloseModal();
    };

    return (
        <div className="relative">
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="mx-auto max-w-5xl rounded-lg bg-white p-6 shadow-sm">
                    <h1 className="mb-6 text-2xl font-semibold text-gray-900">
                        Workflow Steps
                    </h1>

                    {stages.map((stage, index) => (
                        <div key={stage.id} className="flex gap-4">
                            {/* Timeline */}
                            <div className="flex flex-col items-center pt-1">
                                {index > 0 && (
                                    <div className="h-3 w-0.5 bg-gray-300"></div>
                                )}
                                <div
                                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 ${stage.completed
                                            ? 'border-purple-600 bg-purple-600'
                                            : stage.disabled
                                                ? 'border-gray-300 bg-white'
                                                : 'border-purple-600 bg-purple-600'
                                        }`}
                                >
                                    {stage.completed ? (
                                        <svg
                                            width="14"
                                            height="14"
                                            viewBox="0 0 14 14"
                                            fill="none"
                                        >
                                            <path
                                                d="M11.6668 3.5L5.25016 9.91667L2.3335 7"
                                                stroke="white"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    ) : !stage.disabled ? (
                                        <div className="h-2 w-2 rounded-full bg-white"></div>
                                    ) : null}
                                </div>
                                {index < stages.length - 1 && (
                                    <div
                                        className={`w-0.5 flex-1 ${stage.isExpanded ? 'min-h-[450px]' : 'h-6'} bg-gray-300`}
                                    ></div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="min-w-0 flex-1 pb-6">
                                <div
                                    className={`flex items-center justify-between rounded-lg px-4 py-2.5 ${stage.completed
                                            ? 'bg-gray-100'
                                            : stage.disabled
                                                ? 'bg-gray-50'
                                                : 'border border-purple-200 bg-purple-50'
                                        }`}
                                >
                                    <span
                                        className={`text-sm font-medium ${stage.completed
                                                ? 'text-gray-900'
                                                : stage.disabled
                                                    ? 'text-gray-500'
                                                    : 'text-purple-700'
                                            }`}
                                    >
                                        {stage.title}
                                    </span>

                                    {/* Add Task Button */}
                                    {stage.hasAddTask && (
                                        <div className="group relative">
                                            <button
                                                onClick={() =>
                                                    handleAddTask(
                                                        stage.id,
                                                        stage.title,
                                                    )
                                                }
                                                className={`rounded p-1 transition-colors ${stage.disabled
                                                        ? 'cursor-not-allowed text-gray-400'
                                                        : 'text-gray-400 hover:bg-purple-100 hover:text-purple-600'
                                                    }`}
                                                disabled={stage.disabled}
                                            >
                                                <ListTodo className="h-4 w-4" />
                                            </button>
                                            <div className="pointer-events-none absolute top-full right-0 mt-1 rounded-md bg-gray-900 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                Add Task
                                                <div className="absolute right-2 bottom-full h-0 w-0 border-4 border-transparent border-b-gray-900"></div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Expanded Content */}
                                {stage.isExpanded && (
                                    <div className="mt-4">
                                        <TaskTable
                                            applicationId={applicationId}
                                            tasks={stage.tasks || []}
                                            users={users}
                                            onTaskUpdated={onTaskUpdated}
                                            onTaskDeleted={onTaskDeleted}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Create Task Modal */}
            {openCreateModal && selectedStage && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 9999,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        overflowY: 'auto',
                    }}
                    onClick={handleCloseModal}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            minHeight: '100vh',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '16px',
                        }}
                    >
                        <CreateTaskForm
                            applicationId={applicationId}
                            stageId={selectedStage.id}
                            stageTitle={selectedStage.title}
                            users={users}
                            open={openCreateModal}
                            onClose={handleCloseModal}
                            onSuccess={handleTaskCreated}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}