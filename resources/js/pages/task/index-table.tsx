import React, { useMemo, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash2, ChevronDown, MessageSquare } from 'lucide-react';
import HeaderContent from '@/components/ui/header-content';
import type { Branch, DateFilterValue, DateRange } from '@/components/ui/header-content';
import Pagination from '../../components/ui/pagination';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// ── Interfaces ────────────────────────────────────────────────────────────────

interface Attachment {
    name: string;
    size: string;
    type: 'pdf' | 'img' | 'jpg' | 'png' | string;
}

interface Task {
    id: string | number;
    title: string;
    clientName: string;
    clientAvatar?: string;
    category: string;
    assignee: string;
    assigneeAvatar?: string;
    priority: 'Low' | 'High' | 'Medium' | 'Urgent';
    dueDate: string;
    attachments: Attachment[];
    status: 'In Review' | 'In Progress' | 'Completed' | 'To Do' | 'Cancelled';
    addedFrom?: string;
}

interface ActiveFilter {
    field: string;
    label: string;
    values: string[];
}

/** Active server-side filter state echoed back from the controller */
interface Filters {
    branch:    string | null;
    date:      string | null;
    date_from: string | null;
    date_to:   string | null;
}

interface PageProps {
    tasks: Task[];
    branches: Branch[];
    filters: Filters;
    [key: string]: unknown;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const ITEMS_PER_PAGE = 8;

/** Mock data — replace with server data once the controller passes tasks */
const MOCK_TASKS: Task[] = [
    {
        id: 1,
        title: 'Task Title...',
        clientName: 'Nisha Giri Puri',
        clientAvatar: '',
        category: 'Follow Up',
        assignee: 'Raja Swarnakar',
        assigneeAvatar: '',
        priority: 'Low',
        dueDate: '24-09-2023',
        attachments: [{ name: 'Filename.pdf', size: '200kb', type: 'pdf' }],
        status: 'In Review',
        addedFrom: '',
    },
    {
        id: 2,
        title: 'Task Title...',
        clientName: 'Nisha Giri Puri',
        clientAvatar: '',
        category: 'Reminder',
        assignee: 'Raja Swarnakar',
        assigneeAvatar: '',
        priority: 'High',
        dueDate: '24-09-2023',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'img' }],
        status: 'In Progress',
        addedFrom: '',
    },
    {
        id: 3,
        title: 'Task Title...',
        clientName: 'Nisha Giri Puri',
        clientAvatar: '',
        category: 'Meeting',
        assignee: 'Raja Swarnakar',
        assigneeAvatar: '',
        priority: 'Medium',
        dueDate: '24-09-2023',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'jpg' }],
        status: 'Completed',
        addedFrom: '',
    },
    {
        id: 4,
        title: 'Task Title...',
        clientName: 'Nisha Giri Puri',
        clientAvatar: '',
        category: 'Email',
        assignee: 'Raja Swarnakar',
        assigneeAvatar: '',
        priority: 'Urgent',
        dueDate: '24-09-2023',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'img' }],
        status: 'To Do',
        addedFrom: '',
    },
    {
        id: 5,
        title: 'Task Title...',
        clientName: 'Nisha Giri Puri',
        clientAvatar: '',
        category: 'Others',
        assignee: 'Raja Swarnakar',
        assigneeAvatar: '',
        priority: 'Low',
        dueDate: '-',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'img' }],
        status: 'Cancelled',
        addedFrom: '',
    },
    {
        id: 6,
        title: 'Task Title...',
        clientName: 'Nisha Giri Puri',
        clientAvatar: '',
        category: 'Support',
        assignee: 'Raja Swarnakar',
        assigneeAvatar: '',
        priority: 'Medium',
        dueDate: '24-09-2023',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'img' }],
        status: 'In Progress',
        addedFrom: '',
    },
];

// ── Style maps ────────────────────────────────────────────────────────────────

const PRIORITY_STYLES: Record<Task['priority'], string> = {
    Low:    'border border-[#5555B6] text-[#5555B6] bg-transparent',
    Medium: 'border border-[#5555B6] text-[#5555B6] bg-transparent',
    High:   'border border-amber-400  text-amber-600  bg-transparent',
    Urgent: 'border border-red-400    text-red-600    bg-transparent',
};

const PRIORITY_DOT: Record<Task['priority'], string> = {
    Low:    'bg-[#5555B6]',
    Medium: 'bg-[#5555B6]',
    High:   'bg-amber-400',
    Urgent: 'bg-red-400',
};

const STATUS_STYLES: Record<Task['status'], string> = {
    'In Review':   'border border-gray-300    bg-gray-50     text-gray-700',
    'In Progress': 'border border-gray-300    bg-gray-50     text-[#5555B6]',
    'Completed':   'border border-green-200   bg-green-50    text-green-700',
    'To Do':       'border border-amber-200   bg-amber-50    text-amber-700',
    'Cancelled':   'border border-red-200     bg-red-50      text-red-600',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function isImageType(type: string) {
    return ['img', 'jpg', 'jpeg', 'png', 'gif', 'webp'].includes(type.toLowerCase());
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function TaskIndex() {
    // Try to read server props; fall back to empty arrays / nulls
    const pageProps = usePage<PageProps>().props as Partial<PageProps>;
    const serverTasks  = pageProps.tasks   ?? null;
    const branches     = pageProps.branches ?? [];
    const filters      = pageProps.filters  ?? { branch: null, date: null, date_from: null, date_to: null };

    // Use server tasks if available, otherwise fall back to mock data
    const allTasks: Task[] = serverTasks ?? MOCK_TASKS;

    // ── Server-side filter state ─────────────────────────────────────────────
    const [selectedBranch, setSelectedBranch] = React.useState<string>(filters.branch ?? 'all');
    const [selectedDate,   setSelectedDate]   = React.useState<DateFilterValue | null>(
        (filters.date as DateFilterValue) ?? null
    );
    const [dateRange, setDateRange] = React.useState<DateRange | null>(
        filters.date_from && filters.date_to
            ? { from: filters.date_from, to: filters.date_to }
            : null
    );

    const applyServerFilters = useCallback(
        (overrides: Partial<{
            branch: string;
            date: string | null;
            date_from: string | null;
            date_to: string | null;
        }>) => {
            const params: Record<string, string | undefined> = {
                branch:    overrides.branch    ?? selectedBranch,
                date:      overrides.date      !== undefined ? (overrides.date ?? undefined) : (selectedDate ?? undefined),
                date_from: overrides.date_from !== undefined ? (overrides.date_from ?? undefined) : (dateRange?.from ?? undefined),
                date_to:   overrides.date_to   !== undefined ? (overrides.date_to   ?? undefined) : (dateRange?.to   ?? undefined),
            };

            if (params.branch === 'all') delete params.branch;
            Object.keys(params).forEach(k => params[k] === undefined && delete params[k]);

            router.get(route('tasks.index'), params as Record<string, string>, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [selectedBranch, selectedDate, dateRange]
    );

    const handleBranchChange = (branchId: string) => {
        setSelectedBranch(branchId);
        applyServerFilters({ branch: branchId });
    };

    const handleDateChange = (val: DateFilterValue) => {
        setSelectedDate(val);
        if (val !== 'custom') {
            setDateRange(null);
            applyServerFilters({ date: val, date_from: null, date_to: null });
        }
    };

    const handleDateRangeChange = (range: DateRange) => {
        setDateRange(range);
        applyServerFilters({ date: 'custom', date_from: range.from, date_to: range.to });
    };

    // ── Sort state ───────────────────────────────────────────────────────────
    const [sortColumn, setSortColumn] = React.useState<string | null>(null);
    const [sortDir,    setSortDir]    = React.useState<SortDirection>(null);

    const handleSort = (col: string) => {
        if (sortColumn !== col) { setSortColumn(col); setSortDir('asc'); }
        else if (sortDir === 'asc') setSortDir('desc');
        else { setSortDir(null); setSortColumn(null); }
    };

    const getSortDir = (col: string): SortDirection => sortColumn === col ? sortDir : null;

    // ── Search + filter + pagination state ───────────────────────────────────
    const [searchQuery,   setSearchQuery]   = React.useState('');
    const [activeFilters, setActiveFilters] = React.useState<ActiveFilter[]>([]);
    const [currentPage,   setCurrentPage]   = React.useState(1);

    // ── Derived: filter → sort → paginate ────────────────────────────────────
    const filteredAndSorted = useMemo(() => {
        let result = [...allTasks];

        const q = searchQuery.trim().toLowerCase();
        if (q) {
            result = result.filter(t =>
                t.title.toLowerCase().includes(q)       ||
                t.clientName.toLowerCase().includes(q)  ||
                t.category.toLowerCase().includes(q)    ||
                t.assignee.toLowerCase().includes(q)
            );
        }

        for (const f of activeFilters) {
            if (f.values.length === 0) continue;
            result = result.filter(t => {
                return f.values.some(val => {
                    const v = val.toLowerCase();
                    switch (f.field) {
                        case 'category': return t.category.toLowerCase().includes(v);
                        case 'status':   return t.status.toLowerCase() === v;
                        case 'priority': return t.priority.toLowerCase() === v;
                        case 'assignee': return t.assignee.toLowerCase().includes(v);
                        default:         return true;
                    }
                });
            });
        }

        if (sortColumn && sortDir) {
            result.sort((a, b) => {
                const aVal = String(a[sortColumn as keyof Task] ?? '');
                const bVal = String(b[sortColumn as keyof Task] ?? '');
                const cmp  = aVal.localeCompare(bVal);
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }

        return result;
    }, [allTasks, searchQuery, activeFilters, sortColumn, sortDir]);

    const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
    const safePage   = Math.min(currentPage, totalPages);
    const pagedRows  = filteredAndSorted.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE
    );

    const handleSearchChange = (q: string) => {
        setSearchQuery(q);
        setCurrentPage(1);
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <AppLayout breadcrumbs={[]}>
            <Head title="Tasks" />
            <HeaderContent
                title="Tasks"
                iconName="task-bold"
                branches={branches}
                selectedBranch={selectedBranch}
                onBranchChange={handleBranchChange}
                selectedDate={selectedDate}
                dateRange={dateRange}
                onDateChange={handleDateChange}
                onDateRangeChange={handleDateRangeChange}
            />

            <div className="flex flex-col h-full px-6">
                {/* Search bar */}
                <div className="flex justify-between items-center py-4">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <svg
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4"
                                fill="none" viewBox="0 0 24 24" stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search Tasks"
                                className="pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-[#5555B6] focus:border-transparent"
                                value={searchQuery}
                                onChange={(e) => handleSearchChange(e.target.value)}
                            />
                        </div>
                    </div>
                    <Button className="gap-2">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        New Task
                    </Button>
                </div>

                {/* Table */}
                <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    <Checkbox />
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('title')}    onSort={() => handleSort('title')}>Task Title</TableHead>
                                <TableHead sortable sortDirection={getSortDir('clientName')} onSort={() => handleSort('clientName')}>Client Name</TableHead>
                                <TableHead sortable sortDirection={getSortDir('category')} onSort={() => handleSort('category')}>Category</TableHead>
                                <TableHead sortable sortDirection={getSortDir('assignee')} onSort={() => handleSort('assignee')}>Assignee</TableHead>
                                <TableHead sortable sortDirection={getSortDir('priority')} onSort={() => handleSort('priority')}>Priority</TableHead>
                                <TableHead sortable sortDirection={getSortDir('dueDate')}  onSort={() => handleSort('dueDate')}>Due Date</TableHead>
                                <TableHead sortable sortDirection={getSortDir('attachments')} onSort={() => handleSort('attachments')}>Attachments</TableHead>
                                <TableHead sortable sortDirection={getSortDir('status')}   onSort={() => handleSort('status')}>Status</TableHead>
                                <TableHead className="text-gray-400">Added from</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pagedRows.map((task: Task) => (
                                <TableRow key={task.id} className="hover:bg-gray-50">
                                    {/* Checkbox */}
                                    <TableCell>
                                        <Checkbox />
                                    </TableCell>

                                    {/* Task Title */}
                                    <TableCell className="max-w-[140px]">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <span className="text-xs font-medium truncate text-gray-800" title={task.title}>
                                                {task.title}
                                            </span>
                                            <MessageSquare className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                        </div>
                                    </TableCell>

                                    {/* Client Name */}
                                    <TableCell className="max-w-[140px]">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <Avatar className="h-7 w-7 rounded-full shrink-0">
                                                {task.clientAvatar ? (
                                                    <AvatarImage src={task.clientAvatar} alt={task.clientName} />
                                                ) : null}
                                                <AvatarFallback className="text-[10px] bg-purple-100 text-purple-700">
                                                    {task.clientName.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="text-xs truncate text-gray-700" title={task.clientName}>
                                                {task.clientName}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Category */}
                                    <TableCell>
                                        <span className="text-xs text-gray-700">{task.category}</span>
                                    </TableCell>

                                    {/* Assignee */}
                                    <TableCell className="max-w-[140px]">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <Avatar className="h-7 w-7 rounded-full shrink-0">
                                                {task.assigneeAvatar ? (
                                                    <AvatarImage src={task.assigneeAvatar} alt={task.assignee} />
                                                ) : null}
                                                <AvatarFallback className="text-[10px] bg-blue-100 text-blue-700">
                                                    {task.assignee.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="text-xs truncate text-gray-700" title={task.assignee}>
                                                {task.assignee}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Priority */}
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}>
                                                <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`} />
                                                {task.priority}
                                            </span>
                                            <ChevronDown className="h-4 w-4 text-gray-400" />
                                        </div>
                                    </TableCell>

                                    {/* Due Date */}
                                    <TableCell>
                                        <span className="text-xs text-gray-700">{task.dueDate}</span>
                                    </TableCell>

                                    {/* Attachments */}
                                    <TableCell>
                                        {task.attachments.length > 0 ? (
                                            <div className="flex items-center gap-2">
                                                {/* File type icon */}
                                                <div className="relative h-8 w-8 shrink-0 flex items-center justify-center rounded-sm overflow-hidden">
                                                    {task.attachments[0].type === 'pdf' ? (
                                                        <div className="w-full h-full bg-red-600 flex items-end justify-center pb-1">
                                                            <span className="text-[8px] font-bold text-white leading-none">PDF</span>
                                                        </div>
                                                    ) : isImageType(task.attachments[0].type) ? (
                                                        <div className="w-full h-full bg-blue-500 flex items-end justify-center pb-1">
                                                            <span className="text-[8px] font-bold text-white leading-none">
                                                                {task.attachments[0].type.toUpperCase().slice(0, 3)}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <div className="w-full h-full bg-gray-400 flex items-end justify-center pb-1">
                                                            <span className="text-[8px] font-bold text-white leading-none">FILE</span>
                                                        </div>
                                                    )}
                                                </div>
                                                {/* File info */}
                                                <div>
                                                    <div className="text-xs font-medium text-gray-800 whitespace-nowrap">
                                                        {task.attachments[0].name}
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        {task.attachments[0].size}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400">—</span>
                                        )}
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[task.status]}`}>
                                                {task.status}
                                            </span>
                                            <ChevronDown className="h-4 w-4 text-gray-400" />
                                        </div>
                                    </TableCell>

                                    {/* Added from */}
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-gray-400">{task.addedFrom ?? '—'}</span>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-6 w-6">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem>
                                                        <Edit className="h-4 w-4 mr-2" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="text-red-600">
                                                        <Trash2 className="h-4 w-4 mr-2" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}

                            {/* Add Task row */}
                            <TableRow>
                                <TableCell colSpan={10}>
                                    <button className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-600 transition-colors py-1">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        Add Task
                                    </button>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>

                    <Pagination
                        totalPages={totalPages}
                        currentPage={safePage}
                        onPageChange={setCurrentPage}
                    />
                </div>
            </div>
        </AppLayout>
    );
}