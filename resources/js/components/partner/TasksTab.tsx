// components/partner/TasksTab.tsx
import { useState, useMemo } from "react";
import { Plus, ChevronDown, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { router } from '@inertiajs/react';
import Pagination from "@/components/ui/pagination";
import AddTaskModal from "@/components/partner/AddTaskModal";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
    type SortDirection,
} from "@/components/ui/table";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface TaskAttachment {
    name: string;
    size: string;
    type: "pdf" | "img" | "jpeg" | "doc" | string;
    url?: string;
}

export interface Task {
    task_id: string | number;
    task_name: string;
    category: string;
    assignee_name: string;
    assignee_id?: string;
    assignee_avatar?: string | null;
    priority: "low" | "medium" | "high" | "urgent";
    due_date: string;
    description?: string;
    attachments?: TaskAttachment[];
    status: "in_review" | "in_progress" | "to_do" | "completed";
}

interface TasksTabProps {
    tasks?: Task[];
    partnerId: number;
    assigneeOptions?: Array<{ value: string; label: string; avatar?: string }>;
    categoryOptions?: string[];
    onAddTask?: () => void;
}

// ── Config ────────────────────────────────────────────────────────────────────

const PRIORITY_CONFIG: Record<string, { label: string; dot: string; border: string; text: string }> = {
    low: { label: "Low", dot: "#9CA3AF", border: "#D1D5DB", text: "#6B7280" },
    medium: { label: "Medium", dot: "#818CF8", border: "#A5B4FC", text: "#4F46E5" },
    high: { label: "High", dot: "#F59E0B", border: "#FCD34D", text: "#D97706" },
    urgent: { label: "Urgent", dot: "#EF4444", border: "#FCA5A5", text: "#DC2626" },
};

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
    in_review: { label: "In Review", className: "bg-blue-50 text-blue-600 border border-blue-200" },
    in_progress: { label: "In Progress", className: "bg-purple-50 text-purple-600 border border-purple-200" },
    to_do: { label: "To Do", className: "bg-amber-50 text-amber-600 border border-amber-200" },
    completed: { label: "Completed", className: "bg-green-50 text-green-600 border border-green-200" },
};

const ATTACHMENT_ICON: Record<string, { bg: string; color: string; label: string }> = {
    pdf: { bg: "#FEE2E2", color: "#DC2626", label: "PDF" },
    img: { bg: "#DBEAFE", color: "#2563EB", label: "IMG" },
    jpeg: { bg: "#FEF9C3", color: "#CA8A04", label: "JPEG" },
    doc: { bg: "#F3F4F6", color: "#6B7280", label: "DOC" },
};

// ── Small components ──────────────────────────────────────────────────────────

function Avatar({ src, name, size = 7 }: { src?: string | null; name: string; size?: number }) {
    const s = `h-${size} w-${size}`;
    return src ? (
        <img src={src} alt={name} className={`${s} rounded-full object-cover flex-shrink-0`} />
    ) : (
        <div className={`${s} rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0`}>
            {name.charAt(0).toUpperCase()}
        </div>
    );
}

function PriorityBadge({ priority }: { priority: string }) {
    const cfg = PRIORITY_CONFIG[priority.toLowerCase()] ?? PRIORITY_CONFIG.medium;
    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
            style={{ border: `1px solid ${cfg.border}`, color: cfg.text, backgroundColor: `${cfg.border}22` }}
        >
            <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.dot }} />
            {cfg.label}
        </span>
    );
}

function StatusBadge({ status }: { status: string }) {
    const cfg = STATUS_CONFIG[status.toLowerCase()] ?? { label: status, className: "bg-gray-100 text-gray-600 border border-gray-200" };
    return (
        <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${cfg.className}`}>
            {cfg.label}
        </span>
    );
}

function AttachmentChip({ attachment }: { attachment: TaskAttachment }) {
    const ext = attachment.type.toLowerCase();
    const icon = ATTACHMENT_ICON[ext] ?? ATTACHMENT_ICON.doc;
    return (
        <div className="flex items-center gap-1.5">
            <div
                className="h-7 w-7 rounded flex items-center justify-center text-[9px] font-bold flex-shrink-0"
                style={{ backgroundColor: icon.bg, color: icon.color }}
            >
                {icon.label}
            </div>
            <div className="min-w-0">
                <p className="text-xs text-gray-700 truncate max-w-[100px]">{attachment.name}</p>
                <p className="text-[10px] text-gray-400">{attachment.size}</p>
            </div>
        </div>
    );
}

// ── Add Task inline row ───────────────────────────────────────────────────────

function AddTaskRow({ onAdd }: { onAdd: (name: string) => void }) {
    const [editing, setEditing] = useState(false);
    const [value, setValue] = useState("");

    const commit = () => {
        if (value.trim()) onAdd(value.trim());
        setValue("");
        setEditing(false);
    };

    if (editing) {
        return (
            <TableRow>
                <TableCell colSpan={8}>
                    <input
                        autoFocus
                        type="text"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        onBlur={commit}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") commit();
                            if (e.key === "Escape") { setValue(""); setEditing(false); }
                        }}
                        placeholder="Enter task name..."
                        className="w-full text-xs text-gray-700 outline-none bg-transparent placeholder:text-gray-400"
                    />
                </TableCell>
            </TableRow>
        );
    }

    return (
        <TableRow className="hover:bg-gray-50 cursor-pointer" onClick={() => setEditing(true)}>
            <TableCell colSpan={7} className="text-xs text-gray-400 py-2">
                Add Details
            </TableCell>
        </TableRow>
    );
}

// ── Sort key ──────────────────────────────────────────────────────────────────

type SortKey = "task_name" | "category" | "assignee_name" | "priority" | "due_date" | "status";

// ── Shared modal props helper ─────────────────────────────────────────────────

function TaskModal({
    open,
    onClose,
    onSuccess,
    partnerId,
    assigneeOptions,
    editingTask,
}: {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    partnerId: number;
    assigneeOptions: Array<{ value: string; label: string; avatar?: string }>;
    editingTask?: Task | null;
}) {
    return (
        <AddTaskModal
            open={open}
            onClose={onClose}
            onSuccess={onSuccess}
            applicationId={String(partnerId)}
            stageId={undefined}
            stageTitle=""
            routePrefix="partners"
            users={assigneeOptions.map((o) => ({ id: o.value, name: o.label, avatar: o.avatar }))}
            editingTask={editingTask}
        />
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function TasksTab({
    tasks = [],
    assigneeOptions = [],
    categoryOptions = [],
    partnerId,
    onAddTask,
}: TasksTabProps) {
    const [sortKey, setSortKey] = useState<SortKey | null>(null);
    const [sortDir, setSortDir] = useState<SortDirection>(null);
    const [page, setPage] = useState(1);
    const [expandedRow, setExpandedRow] = useState<string | number | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [pageSize, setPageSize] = useState(10);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    const openModal = () => setShowAddModal(true);
    const closeModal = () => setShowAddModal(false);
    const handleSuccess = () => { closeModal(); router.reload({ only: ['tasks'] }); };

    function handleSort(key: SortKey) {
        if (sortKey !== key) { setSortKey(key); setSortDir("asc"); }
        else if (sortDir === "asc") { setSortDir("desc"); }
        else { setSortDir(null); setSortKey(null); }
        setPage(1);
    }

    function dirFor(key: SortKey): SortDirection {
        return sortKey === key ? sortDir : null;
    }

    const sorted = useMemo(() => {
        if (!sortKey || !sortDir) return [...tasks];
        return [...tasks].sort((a, b) => {
            const av = String(a[sortKey] ?? "").toLowerCase();
            const bv = String(b[sortKey] ?? "").toLowerCase();
            if (av < bv) return sortDir === "asc" ? -1 : 1;
            if (av > bv) return sortDir === "asc" ? 1 : -1;
            return 0;
        });
    }, [tasks, sortKey, sortDir]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

    const handleAddInline = (name: string) => {
        console.log("New task:", name, "for partner:", partnerId);
        onAddTask?.();
    };

    // ── Empty state ───────────────────────────────────────────────────────────
    if (tasks.length === 0) {
        return (
            <>
                <div className="space-y-4">
                    <Button variant="default" size="sm" className="gap-1.5 text-xs" onClick={openModal}>
                        <Plus className="h-3.5 w-3.5" /> Add Task
                    </Button>

                    <div className="rounded-xl border border-gray-200 bg-white min-h-[420px] flex items-center justify-center">
                        <button
                            onClick={openModal}
                            className="rounded-lg border-2 border-dashed border-gray-200 px-16 py-10 flex flex-col items-center gap-3 hover:border-indigo-500 hover:bg-indigo-50/30 transition-colors"
                        >
                            <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                                <FileText className="h-6 w-6 text-gray-400" />
                            </div>
                            <p className="text-sm text-gray-400">No Tasks Found</p>
                            <p className="text-xs font-medium text-indigo-700 underline underline-offset-2">
                                Click to add a new Task
                            </p>
                        </button>
                    </div>
                </div>

                <TaskModal
                    open={showAddModal}
                    onClose={closeModal}
                    onSuccess={handleSuccess}
                    partnerId={partnerId}
                    assigneeOptions={assigneeOptions}
                />
            </>
        );
    }

    // ── Populated state ───────────────────────────────────────────────────────
    return (
        <>
            <div className="space-y-4">
                <Button variant="default" size="sm" className="gap-1.5 text-xs" onClick={openModal}>
                    <Plus className="h-3.5 w-3.5" /> Add Task
                </Button>

                <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead sortable sortDirection={dirFor("task_name")} onSort={() => handleSort("task_name")} className="min-w-[160px]">Task Name</TableHead>
                                <TableHead sortable sortDirection={dirFor("category")} onSort={() => handleSort("category")}>Category</TableHead>
                                <TableHead sortable sortDirection={dirFor("assignee_name")} onSort={() => handleSort("assignee_name")}>Assignee</TableHead>
                                <TableHead sortable sortDirection={dirFor("priority")} onSort={() => handleSort("priority")}>Priority</TableHead>
                                <TableHead sortable sortDirection={dirFor("due_date")} onSort={() => handleSort("due_date")}>Due Date</TableHead>
                                <TableHead>Attachments</TableHead>
                                <TableHead sortable sortDirection={dirFor("status")} onSort={() => handleSort("status")}>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {paginated.map((task) => (
                                <>
                                    <TableRow key={task.task_id} className="hover:bg-gray-50">
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-medium text-gray-800 truncate max-w-[140px]">
                                                    {task.task_name}
                                                </span>
                                                <button type="button" className="flex-shrink-0 text-gray-300 hover:text-gray-500 transition-colors" title="Comments">
                                                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
                                                        <path d="M2 2h12v9H9.5l-2 2.5L5.5 11H2V2z" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-gray-600">{task.category}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Avatar src={task.assignee_avatar} name={task.assignee_name} />
                                                <span className="text-xs text-gray-700 whitespace-nowrap">{task.assignee_name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                <PriorityBadge priority={task.priority} />
                                                <button
                                                    type="button"
                                                    onClick={() => setExpandedRow(expandedRow === task.task_id ? null : task.task_id)}
                                                    className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                                                >
                                                    <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-150 ${expandedRow === task.task_id ? "rotate-180" : ""}`} />
                                                </button>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-gray-600">{task.due_date}</TableCell>
                                        <TableCell>
                                            {task.attachments && task.attachments.length > 0 ? (
                                                <AttachmentChip attachment={task.attachments[0]} />
                                            ) : (
                                                <span className="text-xs text-gray-400">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={task.status} />
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                {/* Edit */}
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingTask(task)}
                                                    className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-gray-400 hover:bg-gray-100 hover:text-indigo-900"
                                                    title="Edit"
                                                >
                                                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="1.5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 2l3 3-8 8H3v-3l8-8z" />
                                                    </svg>
                                                </button>
                                                {/* Delete */}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (!confirm("Delete this task?")) return;
                                                        router.delete(`/partners/${partnerId}/tasks/${task.task_id}`, {
                                                            preserveScroll: true,
                                                        });
                                                    }}
                                                    className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-gray-400 hover:bg-red-50 hover:text-red-500"
                                                    title="Delete"
                                                >
                                                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="1.5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9h8l1-9" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </TableCell>
                                    </TableRow>

                                    {expandedRow === task.task_id && (
                                        <TableRow key={`${task.task_id}-expanded`}>
                                            <TableCell colSpan={7} className="bg-gray-50 px-6 py-4">
                                                <div className="grid grid-cols-4 gap-6 text-xs">
                                                    <div>
                                                        <p className="font-medium text-gray-500 mb-1">Task Name</p>
                                                        <p className="text-gray-900">{task.task_name}</p>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-500 mb-1">Category</p>
                                                        <p className="text-gray-900">{task.category}</p>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-500 mb-1">Assignee</p>
                                                        <div className="flex items-center gap-1.5">
                                                            <Avatar src={task.assignee_avatar} name={task.assignee_name} size={5} />
                                                            <span className="text-gray-900">{task.assignee_name}</span>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-500 mb-1">Priority</p>
                                                        <PriorityBadge priority={task.priority} />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-500 mb-1">Due Date</p>
                                                        <p className="text-gray-900">{task.due_date}</p>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-500 mb-1">Status</p>
                                                        <StatusBadge status={task.status} />
                                                    </div>
                                                    {task.attachments && task.attachments.length > 0 && (
                                                        <div className="col-span-2">
                                                            <p className="font-medium text-gray-500 mb-2">Attachments</p>
                                                            <div className="flex flex-wrap gap-3">
                                                                {task.attachments.map((att, i) => (
                                                                    <AttachmentChip key={i} attachment={att} />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </>
                            ))}
                        </TableBody>
                    </Table>

                    <Pagination
                        currentPage={safePage}
                        totalPages={totalPages}
                        itemsPerPage={pageSize}
                        onPageChange={setPage}
                        onItemsPerPageChange={(items) => { setPageSize(items); setPage(1); }}
                    />
                </div>
            </div>

            <TaskModal
                open={showAddModal}
                onClose={closeModal}
                onSuccess={handleSuccess}
                partnerId={partnerId}
                assigneeOptions={assigneeOptions}
            />

            {/* Edit Modal */}
            {editingTask && (
                <TaskModal
                    open={!!editingTask}
                    onClose={() => setEditingTask(null)}
                    onSuccess={() => {
                        setEditingTask(null);
                        router.reload({ only: ["tasks"] });
                    }}
                    partnerId={partnerId}
                    assigneeOptions={assigneeOptions}
                    editingTask={editingTask}
                />
            )}
        </>
    );
}