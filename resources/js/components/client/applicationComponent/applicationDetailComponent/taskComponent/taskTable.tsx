import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChevronDown, MessageSquare } from 'lucide-react';
import { useState } from 'react';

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

export function TaskTable() {
    const [openCreateModal, setOpenCreateModal] = useState(false);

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
