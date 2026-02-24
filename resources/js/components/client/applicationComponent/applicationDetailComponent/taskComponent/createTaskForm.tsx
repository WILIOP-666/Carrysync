import { useRef, useState } from 'react';
import axios from 'axios';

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
    const fileInputRef = useRef<HTMLInputElement>(null);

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

            console.log('Submitting task with data:', Object.fromEntries(formData.entries()));

            await axios.post(`/client-applications/${applicationId}/tasks`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            onSuccess();
            resetForm();
        } catch (error: any) {
            console.error('Error creating task:', error);
            const errorMessage = error.response?.data?.message || 'Failed to create task';
            const validationErrors = error.response?.data?.errors;
            
            if (validationErrors) {
                const errorDetails = Object.values(validationErrors).flat().join('\n');
                alert(`Failed to create task:\n${errorDetails}`);
            } else {
                alert(errorMessage);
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
        setTime('08:00 AM');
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

    const removeFollower = (id: string) => {
        setSelectedFollowers(selectedFollowers.filter((f) => f.id !== id));
    };

    if (!open) return null;

    return (
        <div className="w-full max-w-[572px] rounded-lg bg-[#EDEDF3] p-6">
            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                    {/* <TaskSquareIcon /> */}
                    <h2 className="text-sm leading-5 font-medium text-[#101828]">
                        Create New Task - {stageTitle}
                    </h2>
                </div>
                <button
                    onClick={onClose}
                    className="flex items-center justify-center"
                    aria-label="Close"
                >
                    {/* <RoundCloseIcon /> */}
                </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="overflow-hidden rounded-md bg-white">
                <div className="space-y-6 p-6 pb-0">
                    {/* Title */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Title *
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter task title"
                            className="rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5 text-xs outline-none"
                            required
                        />
                    </div>

                    {/* Category */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Category *
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5 text-xs outline-none"
                            required
                        >
                            <option value="">Select Category</option>
                            <option value="Follow Up">Follow Up</option>
                            <option value="Reminder">Reminder</option>
                            <option value="Email">Email</option>
                            <option value="Meeting">Meeting</option>
                        </select>
                    </div>

                    {/* Assignee */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Assignee
                        </label>
                        <select
                            value={assigneeId}
                            onChange={(e) => setAssigneeId(e.target.value)}
                            className="rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5 text-xs outline-none"
                        >
                            <option value="">Select Assignee</option>
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>
                                    {user.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Due Date & Time */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                Due Date
                            </label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5 text-xs outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                Time
                            </label>
                            <input
                                type="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5 text-xs outline-none"
                            />
                        </div>
                    </div>

                    {/* Priority */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Priority *
                        </label>
                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            className="rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5 text-xs outline-none"
                            required
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                        </select>
                    </div>
                </div>

                {/* Description */}
                <div className="my-6 h-px bg-[#EAECF0]" />
                <div className="space-y-4 px-6">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter a description"
                            className="h-[132px] resize-none rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3.5 py-3 text-xs outline-none"
                        />
                    </div>

                    {/* Followers */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Followers
                        </label>
                        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2">
                            {selectedFollowers.map((follower) => (
                                <div
                                    key={follower.id}
                                    className="flex items-center gap-1.5 rounded-full border bg-white py-0.5 pr-2 pl-1"
                                >
                                    <img
                                        src={follower.avatar}
                                        alt={follower.name}
                                        className="h-5 w-5 rounded-full"
                                    />
                                    <span className="text-xs">{follower.name.split(' ')[0]}</span>
                                    <button
                                        type="button"
                                        onClick={() => removeFollower(follower.id)}
                                        className="text-gray-400"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                            <select
                                onChange={(e) => {
                                    const user = users.find(u => u.id == e.target.value);
                                    if (user) addFollower(user);
                                    e.target.value = '';
                                }}
                                className="flex-1 bg-transparent text-xs outline-none"
                            >
                                <option value="">Add follower...</option>
                                {users.filter(u => !selectedFollowers.find(f => f.id == u.id)).map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* File Upload */}
                <div className="my-6 h-px bg-[#EAECF0]" />
                <div className="px-6 pb-6">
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
                        className="text-xs text-purple-600"
                    >
                        {files.length > 0 ? `${files.length} file(s) selected` : 'Add Attachments'}
                    </button>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-4 border-t border-[#EAECF0] px-6 py-3.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-xs font-medium text-[#1570EF]"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-lg bg-[#6363AE] px-4 py-2.5 text-xs font-medium text-white disabled:opacity-50"
                    >
                        {loading ? 'Creating...' : 'Create Task'}
                    </button>
                </div>
            </form>
        </div>
    );
}

// Icons (keep your existing icon components)
function TaskSquareIcon() { /* ... */ }
function RoundCloseIcon() { /* ... */ }