import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChevronDown, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import axios from 'axios';

interface TasksProps {
    applicationId: string;
    tasks: any[];
    users: any[];
    onTaskUpdated: () => void;
    onTaskDeleted: () => void;
}

export function TaskTable({ applicationId, tasks, users, onTaskUpdated, onTaskDeleted }: TasksProps) {
    const [editingTask, setEditingTask] = useState<any>(null);

    const handleStatusChange = async (taskId: number, newStatus: string) => {
        try {
            await axios.put(`/client-applications/${applicationId}/tasks/${taskId}`, {
                status: newStatus,
            });
            onTaskUpdated();
        } catch (error) {
            console.error('Error updating task status:', error);
            alert('Failed to update task status');
        }
    };

    const handlePriorityChange = async (taskId: number, newPriority: string) => {
        try {
            await axios.put(`/client-applications/${applicationId}/tasks/${taskId}`, {
                priority: newPriority,
            });
            onTaskUpdated();
        } catch (error) {
            console.error('Error updating task priority:', error);
            alert('Failed to update task priority');
        }
    };

    const handleDeleteTask = async (taskId: number) => {
        if (!confirm('Are you sure you want to delete this task?')) return;

        try {
            await axios.delete(`/client-applications/${applicationId}/tasks/${taskId}`);
            onTaskDeleted();
        } catch (error) {
            console.error('Error deleting task:', error);
            alert('Failed to delete task');
        }
    };

    if (tasks.length === 0) {
        return (
            <div className="border-stroke-hard rounded-lg border bg-white p-8 text-center">
                <p className="text-grey-muted text-sm">No tasks yet. Click "Add Task" to create one.</p>
            </div>
        );
    }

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
                                </div>
                            </th>
                            <th className="border-stroke-light min-w-[150px] border-l px-3 py-2 text-left md:px-[18px]">
                                <div className="flex items-center gap-1">
                                    <span className="text-grey-h3 text-xs font-normal">
                                        Assignee
                                    </span>
                                </div>
                            </th>
                            <th className="border-stroke-light min-w-[130px] border-l px-3 py-2 text-left md:px-[18px]">
                                <div className="flex items-center gap-1">
                                    <span className="text-grey-h3 text-xs font-normal">
                                        Priority
                                    </span>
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
                                    {task.assignee ? (
                                        <div className="flex items-center gap-2">
                                            <Avatar className="h-8 w-8 flex-shrink-0">
                                                <AvatarImage src={task.assignee.avatar} />
                                                <AvatarFallback>
                                                    {task.assignee.name.slice(0, 2)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="text-grey-h1 truncate text-xs font-medium">
                                                {task.assignee.name}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-grey-muted text-xs">Unassigned</span>
                                    )}
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <div className="flex items-center justify-between gap-2">
                                        <PriorityBadge priority={task.priority} />
                                        <select
                                            value={task.priority.label.toLowerCase()}
                                            onChange={(e) => handlePriorityChange(task.id, e.target.value)}
                                            className="absolute opacity-0 cursor-pointer w-full h-full"
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                            <option value="urgent">Urgent</option>
                                        </select>
                                        <ChevronDown className="text-grey-muted h-5 w-5 flex-shrink-0" />
                                    </div>
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <select
                                        value={task.status.label.toLowerCase().replace(' ', '_')}
                                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                        className="w-full bg-transparent text-xs"
                                    >
                                        <option value="to_do">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="in_review">In Review</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <span className="text-grey-h1 text-xs font-normal">
                                        {task.dueDate || '-'}
                                    </span>
                                </td>
                                <td className="border-stroke-light border-l px-3 py-2 md:px-[18px]">
                                    <button
                                        onClick={() => handleDeleteTask(task.id)}
                                        className="text-red-600 hover:text-red-700"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                            <path
                                                d="M4 12L12 4M12 12L4 4"
                                                stroke="currentColor"
                                                strokeWidth="1.5"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                    </button>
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