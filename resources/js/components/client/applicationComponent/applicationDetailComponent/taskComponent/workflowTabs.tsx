import { ListTodo, Check } from 'lucide-react';
import { useState } from 'react';
import CreateTaskForm from './createTaskForm';
// ✅ Make sure this is importing the TABLE component, not the page wrapper
import TaskTable from './taskTable';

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
    stages = [],
    users = [],
    onTaskCreated,
    onTaskUpdated,
    onTaskDeleted
}: WorkflowTabsProps) {
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [selectedStage, setSelectedStage] = useState<{
        id: number;
        title: string;
    } | null>(null);

    const [expandedStages, setExpandedStages] = useState<Record<number, boolean>>(() => {
        const initial: Record<number, boolean> = {};
        stages.forEach((stage) => {
            if (stage.isExpanded) {
                initial[stage.id] = true;
            }
        });
        return initial;
    });

    const toggleStage = (stageId: number) => {
        setExpandedStages((prev) => ({
            ...prev,
            [stageId]: !prev[stageId],
        }));
    };

    const handleAddTask = (e: React.MouseEvent, stageId: number, stageTitle: string) => {
        e.stopPropagation();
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

    if (!stages || stages.length === 0) {
        return (
            <div className="p-6">
                <div className="text-center py-12 text-gray-500">
                    No workflow stages found. Please configure the workflow first.
                </div>
            </div>
        );
    }

    return (
        <div className="p-2">
            {stages.map((stage, index) => {
                const isLast = index === stages.length - 1;
                const isExpanded = expandedStages[stage.id] || false;
                const isCurrent = !stage.completed && !stage.disabled;
                
                return (
                    <div key={stage.id} className="flex gap-4 mb-2 px-3 pt-3  min-h-[35px]">
                        {/* Timeline */}
                        <div className="flex flex-col items-center pt-1 ">
                            <div
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2  ${
                                    stage.completed
                                        ? 'border-crm-primary-normal bg-crm-primary-normal'
                                        : isCurrent
                                            ? 'border-crm-primary-normal bg-white'
                                            : 'border-gray-300 bg-white'
                                }`}>
                                {stage.completed && (
                                    <Check className="h-3 w-3 text-white" />
                                )}
                                {isCurrent && (
                                    <div className="h-3 w-3 rounded-full bg-crm-primary-normal "></div>
                                )}
                            </div>
                            {!isLast && (
                                <div className={`w-0.5 flex-1 ${isExpanded ? 'min-h-[100px]' : 'h-6'} bg-gray-300`}></div>
                            )}
                        </div>

                        {/* Content */}
                    <div className="min-w-0 flex-1 pb-1">
                        <div
                            onClick={() => toggleStage(stage.id)}
                            className={`flex cursor-pointer items-center justify-between rounded-lg px-4 py-3  ${
                                stage.completed
                                    ? 'bg-gray-100'
                                    : stage.disabled
                                      ? 'bg-gray-50 '
                                      : 'border border-crm-primary-normal/20 bg-crm-main-fill-bg'
                            }`}
                        >
                            <span
                                className={`text-sm font-medium ${
                                    stage.completed
                                        ? 'text-gray-900'
                                        : stage.disabled
                                          ? 'text-gray-500'
                                          : 'text-crm-grey-h2'
                                }`}
                            >
                                {stage.title}
                            </span>

                            {/* Add Task Button */}
                            {stage.hasAddTask && isCurrent && (
                                <div className="">
                                    <button
                                        onClick={(e) =>
                                            handleAddTask(
                                                e,
                                                stage.id,
                                                stage.title,
                                            )
                                        }>
                                        <ListTodo className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {isExpanded && (
                            <div className="mt-2 text-nowrap">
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
            );
        })}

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