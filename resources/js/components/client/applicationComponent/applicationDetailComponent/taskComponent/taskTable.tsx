import { Trash2, Edit2, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { useNotification } from '@/contexts/NotificationContext';
import { useConfirmation } from '@/contexts/ConfirmationContext';
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
    type SortDirection,
} from '@/components/ui/table';
import { AppTooltip } from '@/components/ui/app-tooltip';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useMemo, useState } from 'react';
import Pagination from '@/components/ui/pagination';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Task {
    id: number;
    title: string;
    description?: string;
    assignee_id?: string;
    assignee?: {
        id: string;
        name: string;
        avatar?: string;
    };
    priority: string;
    duedate?: string;
    status: string;
    category?: string;
}

interface TaskTableProps {
    applicationId: string;
    tasks: Task[];
    onTaskUpdated: () => void;
    onTaskDeleted: () => void;
    onTaskClick: (task: Task) => void;
}

const priorityStyles: Record<string, { badge: string; dot: string }> = {
    low: {
        badge: 'bg-blue-50 text-blue-800 border-blue-200',
        dot: 'bg-blue-500',
    },
    medium: {
        badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
        dot: 'bg-indigo-500',
    },
    normal: {
        badge: 'bg-slate-50 text-slate-800 border-slate-200',
        dot: 'bg-slate-500',
    },
    high: {
        badge: 'bg-orange-50 text-orange-800 border-orange-200',
        dot: 'bg-orange-500',
    },
    urgent: {
        badge: 'bg-red-50 text-red-800 border-red-200',
        dot: 'bg-red-500',
    },
};

const statusStyles: Record<string, string> = {
    to_do: 'bg-orange-50 text-orange-600 border-orange-100',
    in_progress: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    in_review: 'bg-blue-50 text-blue-600 border-blue-100',
    completed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
};

const formatStatusLabel = (status: string) => {
    switch (status) {
        case 'to_do': return 'To Do';
        case 'in_progress': return 'In Progress';
        case 'in-progress': return 'In Progress';
        case 'in_review': return 'In Review';
        case 'completed': return 'Completed';
        default: return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
    }
};

export default function TaskTable({
    applicationId,
    tasks = [],
    onTaskUpdated,
    onTaskDeleted,
    onTaskClick,
}: TaskTableProps) {
    const { showNotification } = useNotification();
    const { confirm } = useConfirmation();
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [sortConfig, setSortConfig] = useState<{ column: keyof Task | null, direction: SortDirection }>({
        column: null,
        direction: null
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);

    const handleSort = (column: keyof Task) => {
        setSortConfig(prev => ({
            column,
            direction: prev.column === column && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const sortedTasks = useMemo(() => {
        if (!sortConfig.column || !sortConfig.direction) return tasks;

        return [...tasks].sort((a, b) => {
            const aVal = a[sortConfig.column!] || '';
            const bVal = b[sortConfig.column!] || '';

            if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [tasks, sortConfig]);

    const totalTaskPages = Math.ceil(sortedTasks.length / itemsPerPage);
    const paginatedTasks = sortedTasks.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleInlineUpdate = async (taskId: number, field: string, value: string) => {
        setUpdatingId(taskId);
        try {
            await axios.put(`/client-applications/${applicationId}/tasks/${taskId}`, {
                [field]: value
            });
            showNotification('success', `Task ${field} updated successfully`);
            onTaskUpdated();
        } catch (error: any) {
            console.error(`Error updating task ${field}:`, error);
            showNotification('error', `Failed to update task ${field}`);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleDeleteTask = (task: Task) => {
        confirm({
            title: 'Delete Task',
            description: (
                <span>
                    Are you sure you want to delete{' '}
                    <strong className="text-gray-900">{task.title}</strong>?{' '}
                    This action cannot be undone.
                </span>
            ),
            confirmText: 'Delete Task',
            variant: 'destructive',
            onConfirm: async () => {
                setDeletingId(task.id);
                try {
                    await axios.delete(`/client-applications/${applicationId}/tasks/${task.id}`);
                    showNotification('success', 'Task deleted successfully');
                    onTaskDeleted();
                } catch (error: any) {
                    console.error('Error deleting task:', error);
                    showNotification('error', error.response?.data?.error ?? 'Failed to delete task');
                } finally {
                    setDeletingId(null);
                }
            },
        });
    };

    if (tasks.length === 0) {
        return (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                <p className="text-sm text-gray-500">No tasks found for this stage.</p>
            </div>
        );
    }

    return (
        <>
            <div className="overflow-y-auto w-full rounded-lg border border-gray-200 bg-white shadow-sm mt-2">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-crm-grey-light-input border-b border-crm-stroke-light text-nowrap">
                            <TableHead
                                sortable
                                sortDirection={sortConfig.column === 'title' ? sortConfig.direction : null}
                                onSort={() => handleSort('title')}
                            >
                                Task Name
                            </TableHead>
                            <TableHead
                                sortable
                                sortDirection={sortConfig.column === 'category' ? sortConfig.direction : null}
                                onSort={() => handleSort('category')}
                            >
                                Category
                            </TableHead>
                            <TableHead>
                                Assignee
                            </TableHead>
                            <TableHead
                                sortable
                                sortDirection={sortConfig.column === 'priority' ? sortConfig.direction : null}
                                onSort={() => handleSort('priority')}
                            >
                                Priority
                            </TableHead>
                            <TableHead
                                sortable
                                sortDirection={sortConfig.column === 'status' ? sortConfig.direction : null}
                                onSort={() => handleSort('status')}
                            >
                                Status
                            </TableHead>
                            <TableHead
                                sortable
                                sortDirection={sortConfig.column === 'duedate' ? sortConfig.direction : null}
                                onSort={() => handleSort('duedate')}
                            >
                                Due Date
                            </TableHead>
                            <TableHead className="font-semibold text-xs text-center border-l border-crm-stroke-light py-3 px-6">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedTasks.map((task) => {
                            const priorityKey = task.priority?.toLowerCase() || 'medium';
                            const pStyle = priorityStyles[priorityKey] || priorityStyles.medium;
                            const statusKey = task.status?.toLowerCase().replace('-', '_') || 'to_do';
                            const isUpdating = updatingId === task.id;
                            const isDeleting = deletingId === task.id;

                            return (
                                <TableRow key={task.id} className={(isUpdating || isDeleting) ? "opacity-50 pointer-events-none" : ""}>
                                    <TableCell>
                                        <button
                                            onClick={() => onTaskClick(task)}
                                            className="text-gray-900 hover:text-crm-primary-normal font-medium transition-colors cursor-pointer"
                                        >
                                            {task.title}
                                        </button>
                                    </TableCell>
                                    <TableCell> {task.category || 'Follow Up'} </TableCell>
                                    <TableCell>
                                        <div className="flex items-center justify-left gap-2">
                                            <Avatar className="h-8 w-8 items-center justify-center bg-crm-blue-normal/20 ">
                                                <AvatarFallback className="text-crm-blue-normal">{task.assignee?.name.charAt(0) || 'U'}</AvatarFallback>
                                            </Avatar>
                                            <span className="text-sm text-gray-900">
                                                {task.assignee?.name || 'Unassigned'}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button className="flex items-center justify-center gap-1 focus:outline-none cursor-pointer group">
                                                    <div className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors group-hover:border-crm-primary-normal/30 ${pStyle.badge}`}>
                                                        <div className={`h-1.5 w-1.5 rounded-full ${pStyle.dot}`} />
                                                        <span className="text-[12px] font-medium leading-none capitalize">
                                                            {task.priority || 'Medium'}
                                                        </span>
                                                    </div>
                                                    <ChevronDown className="h-3.5 w-3.5 text-gray-400 group-hover:text-crm-primary-normal transition-colors" />
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="center" className="min-w-40">
                                                {Object.keys(priorityStyles).filter(k => k !== 'normal').map((p) => (
                                                    <DropdownMenuItem
                                                        key={p}
                                                        onClick={() => handleInlineUpdate(task.id, 'priority', p)}
                                                        className="capitalize"
                                                    >
                                                        <div className={`mr-2 h-2 w-2 rounded-full ${priorityStyles[p].dot}`} />
                                                        {p}
                                                    </DropdownMenuItem>
                                                ))}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button className="flex items-center justify-center gap-1 focus:outline-none cursor-pointer group">
                                                    <div className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors group-hover:border-crm-primary-normal/30 ${statusStyles[statusKey] || statusStyles.to_do}`}>
                                                        {formatStatusLabel(task.status || 'to_do')}
                                                    </div>
                                                    <ChevronDown className="h-3.5 w-3.5 text-gray-400 group-hover:text-crm-primary-normal transition-colors" />
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="center" className="min-w-[140px]">
                                                {Object.keys(statusStyles).map((s) => (
                                                    <DropdownMenuItem
                                                        key={s}
                                                        onClick={() => handleInlineUpdate(task.id, 'status', s)}
                                                    >
                                                        {formatStatusLabel(s)}
                                                    </DropdownMenuItem>
                                                ))}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-gray-700">
                                            {task.duedate || 'No date'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center justify-center gap-1">
                                            <AppTooltip message="Edit Task">
                                                <button
                                                    onClick={() => onTaskClick(task)}
                                                    className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                            </AppTooltip>
                                            <AppTooltip message="Delete Task">
                                                <button
                                                    onClick={() => handleDeleteTask(task)}
                                                    disabled={isDeleting}
                                                    className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </AppTooltip>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
            {sortedTasks.length > 5 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalTaskPages}
                    itemsPerPage={itemsPerPage}
                    onPageChange={(page) => setCurrentPage(page)}
                    onItemsPerPageChange={(newVal) => {
                        setItemsPerPage(newVal);
                        setCurrentPage(1);
                    }}
                />
            )}
        </>
    );
}