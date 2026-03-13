import { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '@/contexts/NotificationContext';
import { useConfirmation } from '@/contexts/ConfirmationContext';
import { IconAssets } from '@/components/icon-assets';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import RichTextEditor from '@/components/RichTextEditor';
import FollowerSelector from '@/components/common/FollowerSelector';
import { cn } from '@/lib/utils';

interface UpdateTaskFormProps {
    applicationId: string;
    task: any;
    users: any[];
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function UpdateTaskForm({
    applicationId,
    task,
    users,
    open,
    onClose,
    onSuccess
}: UpdateTaskFormProps) {
    const { showNotification } = useNotification();
    const { confirm } = useConfirmation();
    const [deleting, setDeleting] = useState(false);
    const [loading, setLoading] = useState(false);
    
    // Form States
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [assigneeId, setAssigneeId] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [time, setTime] = useState('08:00 AM');
    const [priority, setPriority] = useState('Medium');
    const [status, setStatus] = useState('to_do');
    const [description, setDescription] = useState('');
    const [selectedFollowers, setSelectedFollowers] = useState<any[]>([]);
    const [editorKey, setEditorKey] = useState(0);

    useEffect(() => {
        if (open && task) {
            setTitle(task.title || '');
            setCategory(task.category || 'General');
            setAssigneeId(task.assignee_id?.toString() || 'unassigned');
            setDueDate(task.duedate || '');
            setTime(task.time || '08:00 AM');
            
            // Normalize priority
            const rawPriority = task.priority || 'Medium';
            const normalizedPriority = rawPriority.charAt(0).toUpperCase() + rawPriority.slice(1).toLowerCase();
            setPriority(normalizedPriority);
            
            setStatus(task.status?.replace('-', '_') || 'to_do');
            setDescription(task.description || '');
            setSelectedFollowers(task.followers || []);
            setEditorKey(k => k + 1);
        }
    }, [open, task]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && open) onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = {
                title,
                category,
                assignee_id: assigneeId === 'unassigned' ? null : assigneeId,
                priority: priority.toLowerCase(),
                status,
                duedate: dueDate,
                time,
                description,
                followers: selectedFollowers.map(f => f.id)
            };

            await axios.put(`/client-applications/${applicationId}/tasks/${task.id}`, data);

            onSuccess();
            showNotification('success', 'Task updated successfully');
            onClose();
        } catch (error: any) {
            console.error('Error updating task:', error);
            showNotification('error', error.response?.data?.message || 'Failed to update task');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = () => {
        confirm({
            title: 'Delete Task',
            description: (
                <span>
                    Are you sure you want to delete{' '}
                    <strong className="text-gray-900">{task?.title}</strong>?{' '}
                    This action cannot be undone.
                </span>
            ),
            confirmText: 'Delete Task',
            variant: 'destructive',
            onConfirm: async () => {
                setDeleting(true);
                try {
                    await axios.delete(`/client-applications/${applicationId}/tasks/${task.id}`);
                    onSuccess();
                    showNotification('success', 'Task deleted successfully');
                    onClose();
                } catch (error: any) {
                    showNotification('error', error.response?.data?.error ?? 'Failed to delete task');
                } finally {
                    setDeleting(false);
                }
            },
        });
    };

    const addFollower = (user: any) => {
        if (!selectedFollowers.find((f) => f.id === user.id)) {
            setSelectedFollowers([...selectedFollowers, user]);
        }
    };

    const removeFollower = (id: string | number) => {
        setSelectedFollowers(selectedFollowers.filter((f) => f.id !== id));
    };

    return (
        <div className={cn("fixed inset-0 z-50", open ? "pointer-events-auto" : "pointer-events-none")}>
            {/* Backdrop */}
            <div
                className={cn(
                    "absolute inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300",
                    open ? "opacity-100" : "opacity-0"
                )}
                onClick={onClose}
            />

            {/* Drawer */}
            <div
                className={cn(
                    "absolute top-2 bottom-2 right-2 z-50 h-[calc(100vh-16px)] w-full max-w-160 bg-crm-main-fill-bg p-4 shadow-2xl flex flex-col rounded-lg transform transition-all duration-300 ease-in-out",
                    open ? "translate-x-0 opacity-100" : "translate-x-[calc(100%+16px)] opacity-0"
                )}>
                <div className="bg-white rounded-lg h-full flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-crm-stroke-light">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold text-crm-grey-h1">Task Details</h2>
                        </div>
                        <button type="button" onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 hover:bg-crm-main-fill-bg transition-colors cursor-pointer" aria-label="Close">
                            <IconAssets name="close-outline" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-5 space-y-6">
                        {/* Task Summary Header Section */}
                        <div className="rounded-xl border border-crm-primary-normal/10 bg-crm-main-fill-bg/30 p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-semibold text-crm-grey-h4 uppercase tracking-wider">Client Info</span>
                                <div className="flex items-center gap-2">
                                    {task?.client_avatar ? (
                                        <img loading="lazy" src={task.client_avatar} className="h-5 w-5 rounded-full object-cover" />
                                    ) : (
                                        <div className="h-5 w-5 rounded-full bg-linear-to-br from-orange-400 to-red-400 flex items-center justify-center text-[8px] text-white font-bold">
                                            {task?.client_name?.charAt(0) || 'N'}
                                        </div>
                                    )}
                                    <span className="text-xs font-bold text-crm-grey-h1">{task?.client_name || 'N/A'}</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between border-t border-crm-stroke-light/50 pt-2">
                                <span className="text-[10px] font-medium text-crm-grey-h4 italic">Product:</span>
                                <span className="text-xs font-medium text-crm-grey-h1">{task?.product_name || 'N/A'}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-medium text-crm-grey-h4 italic">Stage:</span>
                                <span className="text-xs font-medium text-crm-grey-h1">{task?.stage_title || 'N/A'}</span>
                            </div>
                            <div className="flex items-center justify-between border-t border-crm-stroke-light/50 pt-2 text-nowrap">
                                <span className="text-[10px] font-medium text-crm-grey-h4 italic">Added By:</span>
                                <div className="flex items-center gap-2">
                                    {task?.creator_avatar ? (
                                        <img loading="lazy" src={task.creator_avatar} className="h-5 w-5 rounded-full object-cover" />
                                    ) : (
                                        <div className="h-5 w-5 rounded-full bg-linear-to-br from-indigo-400 to-purple-400 flex items-center justify-center text-[8px] text-white font-bold">
                                            {task?.creator_name?.charAt(0) || 'R'}
                                        </div>
                                    )}
                                    <span className="text-xs font-medium text-crm-grey-h1">{task?.creator_name || 'System'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Title */}
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-crm-grey-h2">Title</Label>
                            <Input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Task title"
                            />
                        </div>

                        {/* Status & Priority */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-xs font-medium text-crm-grey-h2">Status</Label>
                                <Select value={status} onValueChange={setStatus}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="to_do">To Do</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="in_review">In Review</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-xs font-medium text-crm-grey-h2">Priority</Label>
                                <Select value={priority} onValueChange={setPriority}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Low">Low</SelectItem>
                                        <SelectItem value="Medium">Medium</SelectItem>
                                        <SelectItem value="High">High</SelectItem>
                                        <SelectItem value="Urgent">Urgent</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Assignee & Category */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-xs font-medium text-crm-grey-h2">Assignee</Label>
                                <Select value={assigneeId} onValueChange={setAssigneeId}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="unassigned">Unassigned</SelectItem>
                                        {users.map((user) => (
                                            <SelectItem key={user.id} value={user.id.toString()}>
                                                {user.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-xs font-medium text-crm-grey-h2">Category</Label>
                                <Select value={category} onValueChange={setCategory}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="General">General</SelectItem>
                                        <SelectItem value="Meeting">Meeting</SelectItem>
                                        <SelectItem value="Document">Document</SelectItem>
                                        <SelectItem value="Follow Up">Follow Up</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Due Date & Time */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-xs font-medium text-crm-grey-h2">Due Date</Label>
                                <Input
                                    type="date"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-xs font-medium text-crm-grey-h2">Time</Label>
                                <Input
                                    type="text"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    placeholder="08:00 AM"
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-crm-grey-h2">Description</Label>
                            <RichTextEditor
                                key={editorKey}
                                value={description}
                                onChange={setDescription}
                            />
                        </div>

                        {/* Followers */}
                        <FollowerSelector
                            users={users}
                            selectedFollowers={selectedFollowers}
                            onAddFollower={addFollower}
                            onRemoveFollower={removeFollower}
                        />
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between border-t border-crm-stroke-light px-5 py-4">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={handleDelete}
                            disabled={deleting}
                            className="text-crm-danger-400 hover:text-crm-danger-500 hover:bg-crm-danger-50 disabled:opacity-50"
                        >
                            {deleting ? 'Deleting...' : 'Delete Task'}
                        </Button>
                        <div className="flex items-center gap-3">
                            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                            <Button
                                type="submit"
                                onClick={handleSubmit}
                                disabled={loading}
                                className="px-8"
                            >
                                {loading ? 'Updating...' : 'Update Task'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
