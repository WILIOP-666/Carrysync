import React, { useMemo, useCallback, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash2, ChevronDown, MessageSquare, LayoutGrid, List } from 'lucide-react';
import HeaderContent from '@/components/ui/header-content';
import type { Branch, DateFilterValue, DateRange } from '@/components/ui/header-content';
import Pagination from '../../components/ui/pagination';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// ── Shared Task Components & Utils ──────────────────────────────────────────
import type { Task, TaskStatus, ActiveFilter, ServerFilters } from '@/components/task/types';
import { 
    MOCK_TASKS, 
    STATUS_BADGE, 
    STATUS_LABELS,
    PRIORITY_STYLES, 
    PRIORITY_DOT,
    PRIORITY_LABELS,
    isImageType 
} from '@/components/task/constants';
import KanbanBoard from '@/components/task/kanban/KanbanBoard';

interface PageProps {
    tasks: Task[];
    branches: Branch[];
    filters: ServerFilters;
    [key: string]: unknown;
}

const ITEMS_PER_PAGE = 14;

export default function TaskIndex() {
    // ── Page State ──────────────────────────────────────────────────────────
    const [viewMode, setViewMode] = useState<'list' | 'kanban'>('kanban');
    
    // ── Server Props ────────────────────────────────────────────────────────
    const { 
        tasks: serverTasks, 
        branches = [], 
        filters = { branch: 'all', date: null, date_from: null, date_to: null } 
    } = usePage<PageProps>().props;
    const allTasks: Task[] = serverTasks ?? MOCK_TASKS;

    // ── Server-side Filter Logic (Shared) ───────────────────────────────────
    const [selectedBranch, setSelectedBranch] = useState<string>(filters.branch ?? 'all');
    const [selectedDate,   setSelectedDate]   = useState<DateFilterValue | null>(
        (filters.date as DateFilterValue) ?? null
    );
    const [dateRange, setDateRange] = useState<DateRange | null>(
        filters.date_from && filters.date_to
            ? { from: filters.date_from, to: filters.date_to }
            : null
    );

    const applyServerFilters = useCallback(
        (overrides: Partial<ServerFilters>) => {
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

    // ── Handlers ────────────────────────────────────────────────────────────
    const handleTaskStatusUpdate = (taskId: string | number, newStatus: TaskStatus) => {
        // Inertia update to sync with Laravel backend
        // Note: we use "raw" status code if your backend expects it, or just the string
        router.put(route('tasks.update', taskId), {
            status: newStatus
        }, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    // ── Table/Sort State ────────────────────────────────────────────────────
    const [sortColumn, setSortColumn] = useState<string | null>(null);
    const [sortDir,    setSortDir]    = useState<SortDirection>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    // ── Derived View Data ───────────────────────────────────────────────────
    const filteredAndSorted = useMemo(() => {
        let result = [...allTasks];
        const q = searchQuery.trim().toLowerCase();
        if (q) {
            result = result.filter(t =>
                t.title.toLowerCase().includes(q) ||
                t.clientName.toLowerCase().includes(q) ||
                t.assignee.toLowerCase().includes(q)
            );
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
    }, [allTasks, searchQuery, sortColumn, sortDir]);

    const pagedRows = filteredAndSorted.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
    const totalPages = Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE);

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <AppLayout breadcrumbs={[]}>
            <Head title="Tasks" />
            
            <HeaderContent
                title="Tasks"
                iconName="task-bold"
                branches={branches}
                selectedBranch={selectedBranch}
                onBranchChange={(id) => { setSelectedBranch(id); applyServerFilters({ branch: id }); }}
                selectedDate={selectedDate}
                dateRange={dateRange}
                onDateChange={(val) => { setSelectedDate(val); applyServerFilters({ date: val }); }}
                onDateRangeChange={(range) => { setDateRange(range); applyServerFilters({ date: 'custom', ...range }); }}
            />

            <div className="flex flex-col h-full px-6">
                {/* ── Jira-style Toolbar ── */}
                <div className="w-full flex justify-between items-center py-5 border-b border-gray-100 mb-2">
                    <div className="flex items-center gap-6">
                        {/* Search - Minimalist */}
                        <div className="relative group">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4 group-focus-within:text-[#0052CC] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search this board"
                                className="pl-10 pr-4 py-1.5 text-sm border-2 border-gray-200 rounded-md w-64 focus:border-[#0052CC] focus:ring-0 transition-all outline-none"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        {/* Filter Avatars - Like Jira */}
                        <div className="flex items-center -space-x-2">
                            {[1, 2, 3, 4].map(i => (
                                <Avatar key={i} className="h-8 w-8 border-2 border-white cursor-pointer hover:-translate-y-0.5 transition-transform">
                                    <AvatarFallback className="text-[10px] bg-gray-100 text-gray-600 font-bold">{String.fromCharCode(64 + i)}</AvatarFallback>
                                </Avatar>
                            ))}
                            <div className="h-8 w-8 rounded-full bg-gray-50 border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-400 cursor-pointer">
                                +5
                            </div>
                        </div>

                        {/* View Switcher - Minimalist toggle */}
                        <div className="flex items-center bg-gray-100 rounded-md p-0.5">
                            <button
                                onClick={() => setViewMode('list')}
                                className={`px-3 py-1 text-[12px] font-semibold rounded-sm transition-all ${
                                    viewMode === 'list' ? 'bg-white text-[#0052CC] shadow-sm' : 'text-[#5E6C84] hover:bg-gray-200'
                                }`}
                            >
                                Table
                            </button>
                            <button
                                onClick={() => setViewMode('kanban')}
                                className={`px-3 py-1 text-[12px] font-semibold rounded-sm transition-all ${
                                    viewMode === 'kanban' ? 'bg-white text-[#0052CC] shadow-sm' : 'text-[#5E6C84] hover:bg-gray-200'
                                }`}
                            >
                                Board
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="ghost" className="text-[#5E6C84] text-xs font-bold uppercase tracking-wider h-8">
                            Insights
                        </Button>
                        <Button className="h-8 bg-[#0052CC] hover:bg-[#0747A6] rounded-sm text-xs font-bold">
                            Create Task
                        </Button>
                    </div>
                </div>

                {/* ── Main View Container ── */}
                <div className="flex-1 overflow-hidden">
                    {viewMode === 'list' ? (
                        <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden flex flex-col">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead><Checkbox /></TableHead>
                                        <TableHead sortable onSort={() => {}}>Task Title</TableHead>
                                        <TableHead>Client Name</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Assignee</TableHead>
                                        <TableHead>Priority</TableHead>
                                        <TableHead>Due Date</TableHead>
                                        <TableHead>Attachments</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="w-10"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pagedRows.map((task) => (
                                        <TableRow key={task.id} className="hover:bg-gray-50">
                                            <TableCell><Checkbox /></TableCell>
                                            <TableCell className="max-w-[140px]">
                                                <div className="flex items-center gap-2 overflow-hidden">
                                                    <span className="text-xs font-medium truncate text-gray-800">{task.title}</span>
                                                    <MessageSquare className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-7 w-7"><AvatarFallback className="text-[10px] bg-purple-100 text-purple-700">{task.clientName.charAt(0)}</AvatarFallback></Avatar>
                                                    <span className="text-xs text-gray-700">{task.clientName}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell><span className="text-xs text-gray-700">{task.category}</span></TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-7 w-7"><AvatarFallback className="text-[10px] bg-blue-100 text-blue-700">{task.assignee.charAt(0)}</AvatarFallback></Avatar>
                                                    <span className="text-xs text-gray-700">{task.assignee}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}>
                                                    <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`} />
                                                    {PRIORITY_LABELS[task.priority]}
                                                </div>
                                            </TableCell>
                                            <TableCell><span className="text-xs text-gray-700 text-center">{task.dueDate}</span></TableCell>
                                            <TableCell>
                                                {task.attachments.length > 0 && (
                                                    <div className="flex items-center gap-2">
                                                        <div className={`h-8 w-8 rounded-sm flex items-end justify-center pb-1 ${isImageType(task.attachments[0].type) ? 'bg-blue-500' : 'bg-red-600'}`}>
                                                            <span className="text-[7px] font-bold text-white uppercase">{task.attachments[0].type.slice(0, 3)}</span>
                                                        </div>
                                                        <div className="flex flex-col"><span className="text-xs font-medium text-gray-800">{task.attachments[0].name}</span><span className="text-[10px] text-gray-400">{task.attachments[0].size}</span></div>
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[task.status]}`}>
                                                    {STATUS_LABELS[task.status]}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem><Edit className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>
                                                        <DropdownMenuItem className="text-red-600"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <Pagination totalPages={totalPages} currentPage={currentPage} onPageChange={setCurrentPage} />
                        </div>
                    ) : (
                        <div className="h-full w-full overflow-hidden">
                            <KanbanBoard tasks={allTasks} onTaskUpdate={handleTaskStatusUpdate} />
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}