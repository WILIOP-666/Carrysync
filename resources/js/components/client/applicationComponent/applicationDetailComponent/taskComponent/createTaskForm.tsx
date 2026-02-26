import { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '@/contexts/NotificationContext';
import { IconAssets } from '@/components/icon-assets';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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

interface CreateTaskFormProps {
    applicationId: string;
    stageId: number;
    stageTitle: string;
    users: any[];
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CreateTaskForm({
    applicationId,
    stageId,
    stageTitle,
    users,
    open,
    onClose,
    onSuccess
}: CreateTaskFormProps) {
    const { showNotification } = useNotification();
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [assigneeId, setAssigneeId] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [time, setTime] = useState('08:00');
    const [priority, setPriority] = useState('medium');
    const [description, setDescription] = useState('');
    const [selectedFollowers, setSelectedFollowers] = useState<any[]>([]);
    const [sendVia, setSendVia] = useState('email');
    const [before, setBefore] = useState('2');
    const [beforeUnit, setBeforeUnit] = useState('hours');
    const [files, setFiles] = useState<File[]>([]);
    const [editorKey, setEditorKey] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && open) onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    /* Reset form + remount Lexical editor each time drawer opens */
    useEffect(() => {
        if (open) {
            resetForm();
            setEditorKey(k => k + 1);
        }
    }, [open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('category', category);
            formData.append('stage_id', stageId.toString());
            if (assigneeId) formData.append('assignee_id', assigneeId);
            formData.append('priority', priority);
            if (dueDate) formData.append('duedate', dueDate);
            if (time) formData.append('time', time);
            if (description) formData.append('description', description);
            formData.append('send_via', sendVia);
            formData.append('before', `${before} ${beforeUnit}`);

            // Add followers
            selectedFollowers.forEach((follower, index) => {
                formData.append(`followers[${index}]`, follower.id);
            });

            // Add files
            files.forEach((file, index) => {
                formData.append(`attachments[${index}]`, file);
            });

            await axios.post(`/client-applications/${applicationId}/tasks`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            onSuccess();
            showNotification('success', 'Task created successfully');
            resetForm();
            onClose();
        } catch (error: any) {
            console.error('Error creating task:', error);
            const errorMessage = error.response?.data?.message || 'Failed to create task';
            const validationErrors = error.response?.data?.errors;
            
            if (validationErrors) {
                const errorDetails = Object.values(validationErrors).flat().join('\n');
                showNotification('error', `Failed to create task: ${errorDetails}`);
            } else {
                showNotification('error', errorMessage);
            }
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setTitle('');
        setCategory('');
        setAssigneeId('');
        setDueDate('');
        setTime('08:00');
        setPriority('medium');
        setDescription('');
        setSelectedFollowers([]);
        setSendVia('email');
        setBefore('2');
        setBeforeUnit('hours');
        setFiles([]);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files));
        }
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
        <div className={`fixed inset-0 z-50 ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            {/* ---------- Backdrop ---------- */}
            <div
                className={`absolute inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${
                    open ? 'opacity-100' : 'opacity-0'
                }`}
                onClick={onClose}
            />

            {/* ---------- Drawer ---------- */}
            <div
                className={`absolute top-2 bottom-2 right-2 z-50 h-[calc(100vh-16px)] w-full max-w-160 bg-crm-main-fill-bg p-4 shadow-2xl
                            flex flex-col rounded-lg transform transition-all duration-300 ease-in-out ${
                    open ? 'translate-x-0 opacity-100' : 'translate-x-[calc(100%+16px)] opacity-0'
                }`}>
                <div className="bg-white rounded-lg h-full flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-crm-stroke-light">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold text-crm-grey-h1">Create New Task - {stageTitle}</h2>
                        </div>
                        <button type="button" onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 hover:bg-crm-main-fill-bg transition-colors cursor-pointer" aria-label="Close">
                            <IconAssets name="close-outline" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-5 space-y-6">
                        {/* Title */}
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-crm-grey-h2">
                                Title <span className="text-crm-danger-400">*</span>
                            </Label>
                            <Input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter task title"
                                required
                            />
                        </div>

                        {/* Category */}
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-crm-grey-h2">
                                Category <span className="text-crm-danger-400">*</span>
                            </Label>
                            <Select value={category} onValueChange={setCategory}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="General">General</SelectItem>
                                    <SelectItem value="Meeting">Meeting</SelectItem>
                                    <SelectItem value="Document">Document</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Assignee */}
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-crm-grey-h2">
                                Assignee
                            </Label>
                            <Select value={assigneeId} onValueChange={setAssigneeId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Assignee" />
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

                        {/* Due Date & Time */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-xs font-medium text-crm-grey-h2">
                                    Due Date
                                </Label>
                                <Input
                                    type="date"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-xs font-medium text-crm-grey-h2">
                                    Time
                                </Label>
                                <Input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Priority */}
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-crm-grey-h2">
                                Priority <span className="text-crm-danger-400">*</span>
                            </Label>
                            <Select value={priority} onValueChange={setPriority}>
                                <SelectTrigger className={
                                    priority === 'high' ? 'border-orange-200' : 
                                    priority === 'urgent' ? 'border-red-200' : ''
                                }>
                                    <SelectValue placeholder="Select Priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="low">
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                            <span>Low</span>
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="medium">
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                            <span>Medium</span>
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="high">
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                                            <span>High</span>
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="urgent">
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                                            <span>Urgent</span>
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="h-px bg-crm-stroke-light" />

                        {/* Description */}
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-crm-grey-h2">
                                Description
                            </Label>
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

                        <div className="h-px bg-crm-stroke-light" />

                        {/* File Upload */}
                        <div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                onChange={handleFileChange}
                                className="hidden"
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="text-xs font-semibold text-crm-primary-normal hover:text-crm-primary-dark"
                            >
                                {files.length > 0 ? `${files.length} file(s) selected` : '+ Add Attachments'}
                            </button>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onClose}
                            className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            onClick={handleSubmit}
                            disabled={loading}
                            className="px-8"
                        >
                            {loading ? 'Creating...' : 'Create Task'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}