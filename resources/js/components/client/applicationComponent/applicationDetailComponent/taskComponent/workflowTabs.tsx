import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChevronDown, ListTodo, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import CreateTaskForm from './createTaskForm';

const tasks = [
    {
        id: 1,
        title: 'Task Title...',
        category: 'Follow Up',
        assignee: {
            name: 'Raja Swarmak',
            avatar: 'https://i.pravatar.cc/150?img=12',
        },
        priority: { label: 'Medium', color: 'primary' },
        status: { label: 'In Review', color: 'gray' },
        dueDate: '24-09-023',
    },
    {
        id: 2,
        title: 'Task Title...',
        category: 'Reminder',
        assignee: {
            name: 'Mina Kumari',
            avatar: 'https://i.pravatar.cc/150?img=9',
        },
        priority: { label: 'Normal', color: 'gray' },
        status: { label: 'In Progress', color: 'primary' },
        dueDate: '24-09-023',
    },
    {
        id: 3,
        title: 'Task Title...',
        category: 'Email',
        assignee: {
            name: 'Raja Swarmak',
            avatar: 'https://i.pravatar.cc/150?img=12',
        },
        priority: { label: 'High', color: 'warning' },
        status: { label: 'To Do', color: 'warning' },
        dueDate: '',
    },
    {
        id: 4,
        title: 'Task Title...',
        category: 'Meeting',
        assignee: {
            name: 'Mina Kumari',
            avatar: 'https://i.pravatar.cc/150?img=9',
        },
        priority: { label: 'Urgent', color: 'danger' },
        status: { label: 'Completed', color: 'success' },
        dueDate: '24-09-023',
    },
];

function TaskTable() {
    return (
        <div className="border-stroke-hard flex flex-col overflow-hidden rounded-lg border bg-white">
            <div className="scrollbar-hide overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead>
                        <tr className="border-stroke-light border-b bg-white">
                            <th className="min-w-[150px] px-3 py-2 text-left md:px-[18px]">
                                <div className="flex items-center gap-1">
                                    <span className="text-grey-h3 text-xs font-normal">
                                        Task Name
                                    </span>
                                    <div className="-gap-1 flex flex-col">
                                        <ChevronDown className="text-primary-dark-hover h-3 w-3 rotate-180" />
                                        <ChevronDown className="text-grey-muted h-3 w-3" />
                                    </div>
                                </div>
                            </th>
                            <th className="border-stroke-light min-w-[100px] border-l px-3 py-2 text-left md:px-[18px]">
                                <div className="flex items-center gap-1">
                                    <span className="text-grey-h3 text-xs font-normal">
                                        Category
                                    </span>
                                    <div className="-gap-1 flex flex-col">
                                        <ChevronDown className="text-primary-dark-hover h-3 w-3 rotate-180" />
                                        <ChevronDown className="text-grey-muted h-3 w-3" />
                                    </div>
                                </div>
                            </th>
                            <th className="border-stroke-light min-w-[150px] border-l px-3 py-2 text-left md:px-[18px]">
                                <div className="flex items-center gap-1">
                                    <span className="text-grey-h3 text-xs font-normal">
                                        Assignee
                                    </span>
                                    <div className="-gap-1 flex flex-col">
                                        <ChevronDown className="text-primary-dark-hover h-3 w-3 rotate-180" />
                                        <ChevronDown className="text-grey-muted h-3 w-3" />
                                    </div>
                                </div>
                            </th>
                            <th className="border-stroke-light min-w-[130px] border-l px-3 py-2 text-left md:px-[18px]">
                                <div className="flex items-center gap-1">
                                    <span className="text-grey-h3 text-xs font-normal">
                                        Priority
                                    </span>
                                    <div className="-gap-1 flex flex-col">
                                        <ChevronDown className="text-primary-dark-hover h-3 w-3 rotate-180" />
                                        <ChevronDown className="text-grey-muted h-3 w-3" />
                                    </div>
                                </div>
                            </th>
                            <th className="border-stroke-light min-w-[120px] border-l px-3 py-2 text-left md:px-[18px]">
                                <span className="text-grey-h3 text-xs font-normal">
                                    Status
                                </span>
                            </th>
                            <th className="border-stroke-light min-w-[100px] border-l px-3 py-2 text-left md:px-[18px]">
                                <span className="text-grey-h3 text-xs font-normal">
                                    Due Date
                                </span>
                            </th>
                            <th className="border-stroke-light min-w-[80px] border-l px-3 py-2 text-left md:px-[18px]">
                                <span className="text-grey-h3 text-xs font-normal">
                                    Actions
                                </span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map((task) => (
                            <tr
                                key={task.id}
                                className="border-stroke-light hover:bg-hover-table border-b"
                            >
                                <td className="px-3 py-2 md:px-[18px]">
                                    <div className="flex items-center gap-3 md:gap-5">
                                        <span className="text-grey-h1 text-xs font-medium">
                                            {task.title}
                                        </span>
                                        <MessageSquare className="text-grey-muted h-5 w-5 flex-shrink-0" />
                                    </div>
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <span className="text-grey-h1 text-xs font-normal">
                                        {task.category}
                                    </span>
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-8 w-8 flex-shrink-0">
                                            <AvatarImage
                                                src={task.assignee.avatar}
                                            />
                                            <AvatarFallback>
                                                {task.assignee.name.slice(0, 2)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="text-grey-h1 truncate text-xs font-medium">
                                            {task.assignee.name}
                                        </span>
                                    </div>
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <div className="flex items-center justify-between gap-2">
                                        <PriorityBadge
                                            priority={task.priority}
                                        />
                                        <ChevronDown className="text-grey-muted h-5 w-5 flex-shrink-0" />
                                    </div>
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <StatusBadge status={task.status} />
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <span className="text-grey-h1 text-xs font-normal">
                                        {task.dueDate}
                                    </span>
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <div className="h-6 w-6"></div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function PriorityBadge({
    priority,
}: {
    priority: { label: string; color: string };
}) {
    const colors = {
        primary: 'border-primary-normal text-primary-dark-hover',
        gray: 'border-grey-h4 text-grey-h1',
        warning: 'border-yellow-primary-400 text-yellow-600',
        danger: 'border-danger-primary-400 text-danger-600',
    };

    const dotColors = {
        primary: 'bg-primary-normal',
        gray: 'bg-grey-h3',
        warning: 'bg-yellow-primary-400',
        danger: 'bg-danger-primary-400',
    };

    return (
        <div
            className={`inline-flex items-center gap-1 rounded-full border-[1.5px] px-1.5 py-0.5 md:px-2 ${colors[priority.color as keyof typeof colors]}`}
        >
            <div
                className={`h-2 w-2 flex-shrink-0 rounded-full ${dotColors[priority.color as keyof typeof dotColors]}`}
            />
            <span className="text-xs font-medium whitespace-nowrap">
                {priority.label}
            </span>
        </div>
    );
}

function StatusBadge({ status }: { status: { label: string; color: string } }) {
    const colors = {
        gray: 'bg-hover-table border-stroke-hard text-grey-h2',
        primary: 'bg-hover-table border-stroke-hard text-primary-normal',
        warning: 'bg-yellow-25 border-yellow-100 text-yellow-600',
        success:
            'bg-green-success-25 border-green-success-100 text-green-success-600',
    };

    return (
        <div
            className={`inline-flex items-center rounded-full border px-1.5 py-0.5 whitespace-nowrap md:px-2 ${colors[status.color as keyof typeof colors]}`}
        >
            <span className="text-xs font-medium">{status.label}</span>
        </div>
    );
}

const WorkflowSteps = [
    { id: 1, title: 'Initial Consultation', completed: true, hasAddTask: true },
    {
        id: 2,
        title: 'Send Checklist, Collection and Verification of the documents',
        completed: true,
        hasAddTask: true,
    },
    {
        id: 3,
        title: 'Engagement Contract, 956 form and Invoice',
        completed: true,
        hasAddTask: true,
    },
    {
        id: 4,
        title: 'Request for missing documents',
        completed: true,
        hasAddTask: true,
    },
    {
        id: 5,
        title: 'Step5',
        completed: false,
        isExpanded: true,
        hasAddTask: true,
    },
    {
        id: 6,
        title: 'Send Draft for Review',
        completed: false,
        disabled: true,
        hasAddTask: true,
    },
    {
        id: 7,
        title: 'Received feedback, Please Amend',
        completed: false,
        disabled: true,
        hasAddTask: true,
    },
    {
        id: 8,
        title: 'To Lodge',
        completed: false,
        disabled: true,
        hasAddTask: true,
    },
    {
        id: 9,
        title: 'Lodge',
        completed: false,
        disabled: true,
        hasAddTask: true,
    },
];

export function WorkflowTabs() {
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [selectedStep, setSelectedStep] = useState<{
        id: number;
        title: string;
    } | null>(null);

    const handleAddTask = (stepId: number, stepTitle: string) => {
        setSelectedStep({ id: stepId, title: stepTitle });
        setOpenCreateModal(true);
    };

    const handleCloseModal = () => {
        setOpenCreateModal(false);
        setSelectedStep(null);
    };

    return (
        <div className="relative">
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="mx-auto max-w-5xl rounded-lg bg-white p-6 shadow-sm">
                    <h1 className="mb-6 text-2xl font-semibold text-gray-900">
                        Workflow Steps
                    </h1>

                    {WorkflowSteps.map((step, index) => (
                        <div key={step.id} className="flex gap-4">
                            {/* Timeline */}
                            <div className="flex flex-col items-center pt-1">
                                {index > 0 && (
                                    <div className="h-3 w-0.5 bg-gray-300"></div>
                                )}
                                <div
                                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 ${
                                        step.completed
                                            ? 'border-purple-600 bg-purple-600'
                                            : step.disabled
                                              ? 'border-gray-300 bg-white'
                                              : 'border-purple-600 bg-purple-600'
                                    }`}
                                >
                                    {step.completed ? (
                                        <svg
                                            width="14"
                                            height="14"
                                            viewBox="0 0 14 14"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M11.6668 3.5L5.25016 9.91667L2.3335 7"
                                                stroke="white"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    ) : !step.disabled ? (
                                        <div className="h-2 w-2 rounded-full bg-white"></div>
                                    ) : null}
                                </div>
                                {index < WorkflowSteps.length - 1 && (
                                    <div
                                        className={`w-0.5 flex-1 ${step.isExpanded ? 'min-h-[450px]' : 'h-6'} bg-gray-300`}
                                    ></div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="min-w-0 flex-1 pb-6">
                                <div
                                    className={`flex items-center justify-between rounded-lg px-4 py-2.5 ${
                                        step.completed
                                            ? 'bg-gray-100'
                                            : step.disabled
                                              ? 'bg-gray-50'
                                              : 'border border-purple-200 bg-purple-50'
                                    }`}
                                >
                                    <span
                                        className={`text-sm font-medium ${
                                            step.completed
                                                ? 'text-gray-900'
                                                : step.disabled
                                                  ? 'text-gray-500'
                                                  : 'text-purple-700'
                                        }`}
                                    >
                                        {step.title}
                                    </span>

                                    {/* Add Task Button */}
                                    {step.hasAddTask && (
                                        <div className="group relative">
                                            <button
                                                onClick={() =>
                                                    handleAddTask(
                                                        step.id,
                                                        step.title,
                                                    )
                                                }
                                                className={`rounded p-1 transition-colors ${
                                                    step.disabled
                                                        ? 'cursor-not-allowed text-gray-400'
                                                        : 'text-gray-400 hover:bg-purple-100 hover:text-purple-600'
                                                }`}
                                                disabled={step.disabled}
                                            >
                                                <ListTodo className="h-4 w-4" />
                                            </button>
                                            {/* Tooltip */}
                                            <div className="pointer-events-none absolute top-full right-0 mt-1 rounded-md bg-gray-900 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                Add Task
                                                {/* Tooltip arrow */}
                                                <div className="absolute right-2 bottom-full h-0 w-0 border-4 border-transparent border-b-gray-900"></div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Expanded Content */}
                                {step.isExpanded && (
                                    <div className="mt-4">
                                        <TaskTable />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Create Task Modal - Outside main container */}
            {openCreateModal && (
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
                            open={openCreateModal}
                            onClose={handleCloseModal}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
