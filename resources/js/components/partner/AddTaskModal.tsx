// components/partner/AddTaskModal.tsx
import { useRef, useState, useEffect } from 'react';
import type { Task } from "@/components/partner/TasksTab";
import axios from 'axios';
import { useNotification } from '@/contexts/NotificationContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import FollowerSelector from '@/components/common/FollowerSelector';
import { Calendar, Clock, HelpCircle, X } from 'lucide-react';

interface AddTaskModalProps {
    applicationId: string;
    stageId?: number;
    stageTitle?: string;
    users: any[];
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    routePrefix?: string;
    editingTask?: Task | null;
}

// ── Field wrapper ─────────────────────────────────────────────────────────────

function Field({
    label,
    required,
    error,
    hint,
    helpIcon,
    children,
}: {
    label: string;
    required?: boolean;
    error?: string;
    hint?: string;
    helpIcon?: boolean;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-sm font-medium text-crm-grey-h2">
                {label}
                {required && <span className="text-crm-danger-400">*</span>}
                {helpIcon && <HelpCircle className="h-3.5 w-3.5 text-crm-grey-h4" />}
            </label>
            {children}
            {hint && !error && <p className="text-xs text-crm-grey-h4">{hint}</p>}
            {error && <p className="text-sm text-crm-danger-400">{error}</p>}
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AddTaskModal({
    applicationId,
    stageId,
    stageTitle,
    users,
    open,
    onClose,
    onSuccess,
    routePrefix,
    editingTask,
}: AddTaskModalProps) {
    const { showNotification } = useNotification();
    const [loading, setLoading] = useState(false);
    const [showMore, setShowMore] = useState(false);
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [assigneeId, setAssigneeId] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [time, setTime] = useState('');
    const [priority, setPriority] = useState('');
    const [description, setDescription] = useState('');
    const [selectedFollowers, setSelectedFollowers] = useState<any[]>([]);
    const [files, setFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) handleClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    // Reset on open
    useEffect(() => {
        if (open && !editingTask) resetForm();
    }, [open]);

    // Reset showMore on close
    useEffect(() => {
        if (!open) {
            setShowMore(false);
        } else if (editingTask) {
            setShowMore(true);
        }
    }, [open, editingTask]);

    //edit
    useEffect(() => {
        if (editingTask) {
            setTitle(editingTask.task_name ?? "");
            setCategory(editingTask.category ?? "");
            setPriority(editingTask.priority ?? "");
            setDueDate(editingTask.due_date ?? "");
            setAssigneeId(editingTask.assignee_id ?? "");
            setDescription(editingTask.description ?? "");
            setTime("");
            setSelectedFollowers([]);
            setFiles([]);
        } else {
            resetForm();
        }
    }, [editingTask]);

    const resetForm = () => {
        setTitle(''); setCategory(''); setAssigneeId(''); setDueDate('');
        setTime(''); setPriority(''); setDescription('');
        setSelectedFollowers([]); setFiles([]);
    };

    const handleClose = () => { resetForm(); onClose(); };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('category', category);
            if (stageId) formData.append('stage_id', stageId.toString());
            if (assigneeId && assigneeId !== 'unassigned') formData.append('assignee_id', assigneeId);
            if (priority) formData.append('priority', priority);
            if (dueDate) formData.append('duedate', dueDate);
            if (time) formData.append('time', time);
            if (description) formData.append('description', description);
            selectedFollowers.forEach((f, i) => formData.append(`followers[${i}]`, f.id));
            files.forEach((file, i) => formData.append(`attachments[${i}]`, file));

            if (editingTask) {
                // ← UPDATE: axios doesn't support PUT with FormData well, use POST with _method
                formData.append('_method', 'PUT');
                await axios.post(`/partners/${applicationId}/tasks/${editingTask.task_id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                showNotification('success', 'Task updated successfully');
            } else {
                // ← CREATE
                await axios.post(`/partners/${applicationId}/tasks`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                showNotification('success', 'Task created successfully');
            }

            onSuccess();
            handleClose();
        } catch (error: any) {
            const validationErrors = error.response?.data?.errors;
            if (validationErrors) {
                showNotification('error', `Failed: ${Object.values(validationErrors).flat().join('\n')}`);
            } else {
                showNotification('error', error.response?.data?.message || 'Failed to save task');
            }
        } finally {
            setLoading(false);
        }
    };

    const addFollower = (user: any) => {
        if (!selectedFollowers.find((f) => f.id === user.id))
            setSelectedFollowers([...selectedFollowers, user]);
    };

    const removeFollower = (id: string | number) =>
        setSelectedFollowers(selectedFollowers.filter((f) => f.id !== id));

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                onClick={handleClose}
            />

            {/* Drawer */}
            <div
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-md transform flex-col rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                    }`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <div className="flex items-center gap-2.5">
                            {/* Task icon */}
                            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-crm-stroke-light bg-white">
                                <svg viewBox="0 0 16 16" className="h-4 w-4 text-crm-grey-h3" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <rect x="2" y="2" width="12" height="12" rx="2" />
                                    <path d="M5 8h6M5 5.5h6M5 10.5h4" strokeLinecap="round" />
                                </svg>
                            </div>
                            <h2 className="text-sm font-semibold text-crm-grey-h1">
                                {editingTask ? "Edit Task" : "Create New Task"}
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                            aria-label="Close"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <form  key={editingTask ? `edit-${editingTask.task_id}` : 'create'} onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5">

                            {/* Title */}
                            <Field label="Title" required>
                                <div className="relative">
                                    <Input
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="Enter Title"
                                        required
                                        className="pr-8 border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                    <HelpCircle className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-crm-grey-h4" />
                                </div>
                            </Field>

                            {/* Category */}
                            <Field label="Category" required>
                                <Select value={category} onValueChange={setCategory}>
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20">
                                        <SelectValue placeholder="Select Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="General">General</SelectItem>
                                        <SelectItem value="Follow Up">Follow Up</SelectItem>
                                        <SelectItem value="Meeting">Meeting</SelectItem>
                                        <SelectItem value="Document">Document</SelectItem>
                                        <SelectItem value="Reminder">Reminder</SelectItem>
                                        <SelectItem value="Email">Email</SelectItem>
                                    </SelectContent>
                                </Select>
                            </Field>

                            {/* Assignee */}
                            <Field label="Assignee">
                                <Select value={assigneeId} onValueChange={setAssigneeId}>
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20">
                                        <SelectValue placeholder="Select Assignee" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="unassigned">Unassigned</SelectItem>
                                        {users.map((user) => (
                                            <SelectItem key={user.id} value={user.id.toString()}>
                                                <div className="flex items-center gap-2">
                                                    {user.avatar
                                                        ? <img src={user.avatar} alt={user.name} className="h-5 w-5 rounded-full object-cover" />
                                                        : <div className="h-5 w-5 rounded-full bg-indigo-400 flex items-center justify-center text-white text-[9px] font-semibold">{user.name?.charAt(0)}</div>
                                                    }
                                                    {user.name}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>

                            {/* Priority */}
                            <Field label="Priority">
                                <Select value={priority} onValueChange={setPriority}>
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20">
                                        <SelectValue placeholder="Select Priority" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {[
                                            { value: 'low', dot: 'bg-slate-400', label: 'Low' },
                                            { value: 'medium', dot: 'bg-indigo-500', label: 'Medium' },
                                            { value: 'high', dot: 'bg-orange-500', label: 'High' },
                                            { value: 'urgent', dot: 'bg-red-500', label: 'Urgent' },
                                        ].map((p) => (
                                            <SelectItem key={p.value} value={p.value}>
                                                <div className="flex items-center gap-2">
                                                    <div className={`h-1.5 w-1.5 rounded-full ${p.dot}`} />
                                                    {p.label}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>

                            {/* Due Date + Time */}
                            <div className="grid grid-cols-2 gap-3">
                                <Field
                                    label="Due Date"
                                    hint="Date must be in YYYY-MM-DD (2024-02-12) format."
                                >
                                    <div className="relative">
                                        <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-crm-grey-h4" />
                                        <Input
                                            type="text"
                                            value={dueDate}
                                            onChange={(e) => setDueDate(e.target.value)}
                                            placeholder="YYYY-MM-DD"
                                            className="pl-8 border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        />
                                    </div>
                                </Field>
                                <Field label="Time">
                                    <div className="relative">
                                        <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-crm-grey-h4" />
                                        <Input
                                            type="time"
                                            value={time}
                                            onChange={(e) => setTime(e.target.value)}
                                            placeholder="00:00"
                                            className="pl-8 border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        />
                                    </div>
                                </Field>
                            </div>

                            {/* ── Extended fields (View More) ─────────────── */}
                            {showMore && (
                                <div className="space-y-4 border-t border-crm-stroke-light pt-4">

                                    {/* Description — plain textarea, not rich text */}
                                    <Field label="Description" hint="This is a hint text to help user.">
                                        <textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Enter a description"
                                            rows={4}
                                            className="w-full resize-none rounded-md border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-sm text-crm-grey-h1 placeholder:text-crm-grey-h5 focus:border-crm-primary-normal focus:outline-none focus:ring-2 focus:ring-crm-primary-normal/20"
                                        />
                                    </Field>

                                    {/* Followers */}
                                    <Field label="Followers">
                                        <FollowerSelector
                                            users={users}
                                            selectedFollowers={selectedFollowers}
                                            onAddFollower={addFollower}
                                            onRemoveFollower={removeFollower}
                                        />
                                    </Field>

                                    {/* Upload Attachments — label + help icon only, click to pick files */}
                                    <div className="space-y-1.5">
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="flex items-center gap-1.5 text-sm font-medium text-crm-grey-h2 hover:text-crm-primary-normal transition-colors"
                                        >
                                            Upload Attachments
                                            <HelpCircle className="h-3.5 w-3.5 text-crm-grey-h4" />
                                        </button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            multiple
                                            onChange={(e) => { if (e.target.files) setFiles(Array.from(e.target.files)); }}
                                            className="hidden"
                                        />
                                        {files.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {files.map((f, i) => (
                                                    <span key={i} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-700">
                                                        {f.name}
                                                        <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                                                            <X className="h-2.5 w-2.5" />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* View more / less toggle */}
                            <div className="flex items-center gap-3 pt-1">
                                <span className="text-sm text-crm-grey-h3">
                                    {showMore ? 'View Less options' : 'View Less options'}
                                </span>
                                <Switch checked={showMore} onCheckedChange={setShowMore} />
                            </div>

                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={handleClose}
                                disabled={loading}
                                className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" variant="default" disabled={loading || !title.trim() || !category}>
                                {loading ? (editingTask ? 'Updating…' : 'Creating…') : (editingTask ? 'Update' : 'Create')}  {/* ← UPDATE */}
                            </Button>
                        </div>
                    </form>

                </div>
            </div>
        </>
    );
}