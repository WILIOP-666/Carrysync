import { useRef, useState } from 'react';

interface UploadedFile {
    id: string;
    name: string;
    size: number;
    type: 'pdf' | 'img' | 'doc';
    progress: number;
    source: 'local' | 'database';
}

interface Follower {
    id: string;
    name: string;
    avatar: string;
}

interface CreateTaskFormProps {
    open: boolean;
    onClose: () => void;
}

export default function CreateTaskForm({ open, onClose }: CreateTaskFormProps) {
    const [viewLess, setViewLess] = useState(true);
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [assignee, setAssignee] = useState('');
    const [dueDate, setDueDate] = useState('2024-02-12');
    const [time, setTime] = useState('08:00 AM');
    const [description, setDescription] = useState('');
    const [selectedFollowers, setSelectedFollowers] = useState<Follower[]>([
        {
            id: '1',
            name: 'John Doe',
            avatar: 'https://i.pravatar.cc/150?img=12',
        },
        {
            id: '2',
            name: 'Jane Smith',
            avatar: 'https://i.pravatar.cc/150?img=9',
        },
    ]);
    const [showFollowerDropdown, setShowFollowerDropdown] = useState(false);
    const [uploadSource, setUploadSource] = useState<'local' | 'database'>(
        'local',
    );
    const [showUploadDropdown, setShowUploadDropdown] = useState(false);
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const availableFollowers: Follower[] = [
        {
            id: '1',
            name: 'John Doe',
            avatar: 'https://i.pravatar.cc/150?img=12',
        },
        {
            id: '2',
            name: 'Jane Smith',
            avatar: 'https://i.pravatar.cc/150?img=9',
        },
        {
            id: '3',
            name: 'Mike Johnson',
            avatar: 'https://i.pravatar.cc/150?img=8',
        },
        {
            id: '4',
            name: 'Sarah Williams',
            avatar: 'https://i.pravatar.cc/150?img=5',
        },
    ];

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFiles = Array.from(e.dataTransfer.files);
        handleFiles(droppedFiles);
    };

    const handleFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            handleFiles(selectedFiles);
        }
    };

    const handleFiles = (fileList: File[]) => {
        const newFiles: UploadedFile[] = fileList.map((file, index) => ({
            id: `${Date.now()}-${index}`,
            name: file.name,
            size: Math.round(file.size / 1024),
            type: file.type.includes('pdf')
                ? 'pdf'
                : file.type.includes('image')
                  ? 'img'
                  : 'doc',
            progress: 0,
            source: 'local',
        }));

        setFiles([...files, ...newFiles]);
        newFiles.forEach((file) => simulateUpload(file.id));
    };

    const simulateUpload = (fileId: string) => {
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            setFiles((prevFiles) =>
                prevFiles.map((file) =>
                    file.id === fileId
                        ? { ...file, progress: Math.min(progress, 100) }
                        : file,
                ),
            );
            if (progress >= 100) clearInterval(interval);
        }, 200);
    };

    const removeFile = (id: string) => {
        setFiles(files.filter((file) => file.id !== id));
    };

    const formatFileSize = (kb: number) => `${kb} KB`;

    const handleSelectFromDatabase = () => {
        const dbFile: UploadedFile = {
            id: `db-${Date.now()}`,
            name: 'Document from database.pdf',
            size: 350,
            type: 'pdf',
            progress: 100,
            source: 'database',
        };
        setFiles([...files, dbFile]);
        setShowUploadDropdown(false);
    };

    const addFollower = (follower: Follower) => {
        if (!selectedFollowers.find((f) => f.id === follower.id)) {
            setSelectedFollowers([...selectedFollowers, follower]);
        }
        setShowFollowerDropdown(false);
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
                    <TaskSquareIcon />
                    <h2 className="text-sm leading-5 font-medium text-[#101828]">
                        Create New Task
                    </h2>
                </div>
                <button
                    onClick={onClose}
                    className="flex items-center justify-center"
                    aria-label="Close"
                >
                    <RoundCloseIcon />
                </button>
            </div>

            {/* Main Form Container */}
            <div className="overflow-hidden rounded-md bg-white">
                {/* Form Fields Section */}
                <div className="space-y-6 p-6 pb-0">
                    {/* Title Field */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Title *
                        </label>
                        <div className="flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5">
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter task title"
                                className="flex-1 bg-transparent text-xs leading-[18px] font-normal text-[#606078] outline-none placeholder:text-gray-400"
                            />
                            <HelpIcon />
                        </div>
                    </div>

                    {/* Category Dropdown */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Category *
                        </label>
                        <div className="flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5">
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="flex-1 appearance-none bg-transparent text-xs leading-[18px] font-normal text-[#606078] outline-none"
                            >
                                <option value="">Select Category</option>
                                <option value="development">Development</option>
                                <option value="design">Design</option>
                                <option value="marketing">Marketing</option>
                            </select>
                            <ChevronDownIcon />
                        </div>
                    </div>

                    {/* Assignee Dropdown */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Assignee
                        </label>
                        <div className="flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5">
                            <ProfileIcon />
                            <select
                                value={assignee}
                                onChange={(e) => setAssignee(e.target.value)}
                                className="flex-1 appearance-none bg-transparent text-xs leading-[18px] font-normal text-[#606078] outline-none"
                            >
                                <option value="">Select Assignee</option>
                                <option value="user1">John Doe</option>
                                <option value="user2">Jane Smith</option>
                            </select>
                            <ChevronDownIcon />
                        </div>
                    </div>

                    {/* Due Date & Time */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                Due Date
                            </label>
                            <div className="flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5">
                                <CalendarIcon />
                                <input
                                    type="text"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    className="flex-1 bg-transparent text-xs leading-[18px] font-normal text-[#606078] outline-none"
                                />
                            </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                Time
                            </label>
                            <div className="flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5">
                                <ClockIcon />
                                <input
                                    type="text"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="flex-1 bg-transparent text-xs leading-[18px] font-normal text-[#606078] outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Priority Dropdown */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Priority
                        </label>
                        <div className="flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2.5">
                            <select className="flex-1 appearance-none bg-transparent text-xs leading-[18px] font-normal text-[#606078] outline-none">
                                <option value="">Select Priority</option>
                                <option value="urgent">Urgent</option>
                                <option value="high">High</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </select>
                            <ChevronDownIcon />
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="my-6 h-px bg-[#EAECF0]" />

                {/* Description */}
                <div className="space-y-4 px-6">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter a description"
                            className="h-[132px] resize-none rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3.5 py-3 text-xs leading-[18px] font-normal text-[#606078] outline-none placeholder:text-gray-400"
                        />
                    </div>

                    {/* Followers Multi-Select */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Followers
                        </label>
                        <div className="relative">
                            <div
                                onClick={() =>
                                    setShowFollowerDropdown(
                                        !showFollowerDropdown,
                                    )
                                }
                                className="flex min-h-[44px] cursor-pointer flex-wrap items-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#FBFBFB] px-3 py-2"
                            >
                                {selectedFollowers.length === 0 ? (
                                    <span className="text-xs text-gray-400">
                                        Select followers
                                    </span>
                                ) : (
                                    selectedFollowers.map((follower) => (
                                        <div
                                            key={follower.id}
                                            className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white py-0.5 pr-2 pl-1"
                                        >
                                            <img
                                                src={follower.avatar}
                                                alt={follower.name}
                                                className="h-5 w-5 rounded-full object-cover"
                                            />
                                            <span className="text-xs font-medium text-gray-700">
                                                {follower.name.split(' ')[0]}
                                            </span>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removeFollower(follower.id);
                                                }}
                                                className="flex items-center justify-center"
                                            >
                                                <svg
                                                    width="12"
                                                    height="12"
                                                    viewBox="0 0 12 12"
                                                    fill="none"
                                                >
                                                    <path
                                                        d="M3 9L9 3M9 9L3 3"
                                                        stroke="#979797"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    ))
                                )}
                                <ChevronDownIcon />
                            </div>

                            {showFollowerDropdown && (
                                <div className="absolute top-full left-0 z-10 mt-1 w-full overflow-hidden rounded-lg border border-[#EAECF0] bg-white shadow-lg">
                                    {availableFollowers
                                        .filter(
                                            (f) =>
                                                !selectedFollowers.find(
                                                    (sf) => sf.id === f.id,
                                                ),
                                        )
                                        .map((follower) => (
                                            <button
                                                key={follower.id}
                                                onClick={() =>
                                                    addFollower(follower)
                                                }
                                                className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-gray-50"
                                            >
                                                <img
                                                    src={follower.avatar}
                                                    alt={follower.name}
                                                    className="h-6 w-6 rounded-full object-cover"
                                                />
                                                <span className="text-xs font-medium text-[#475467]">
                                                    {follower.name}
                                                </span>
                                            </button>
                                        ))}
                                    {availableFollowers.filter(
                                        (f) =>
                                            !selectedFollowers.find(
                                                (sf) => sf.id === f.id,
                                            ),
                                    ).length === 0 && (
                                        <div className="px-4 py-2.5 text-xs text-gray-400">
                                            All followers selected
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="my-6 h-px bg-[#EAECF0]" />

                {/* Upload Attachments Section */}
                <div className="space-y-4 px-6 pb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                Upload Attachments
                            </label>
                            <PaperclipIcon />
                        </div>

                        {/* Upload Source Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() =>
                                    setShowUploadDropdown(!showUploadDropdown)
                                }
                                className="flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#475467] hover:bg-gray-50"
                            >
                                {uploadSource === 'local' ? (
                                    <>
                                        <UploadIcon />
                                        Local Device
                                    </>
                                ) : (
                                    <>
                                        <DatabaseIcon />
                                        Database
                                    </>
                                )}
                                <ChevronDownIcon />
                            </button>

                            {showUploadDropdown && (
                                <div className="absolute top-full right-0 z-10 mt-1 w-48 overflow-hidden rounded-lg border border-[#EAECF0] bg-white shadow-lg">
                                    <button
                                        onClick={() => {
                                            setUploadSource('local');
                                            setShowUploadDropdown(false);
                                            handleFileClick();
                                        }}
                                        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-xs font-medium text-[#475467] hover:bg-gray-50"
                                    >
                                        <UploadIcon />
                                        Upload from Local
                                    </button>
                                    <button
                                        onClick={handleSelectFromDatabase}
                                        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-xs font-medium text-[#475467] hover:bg-gray-50"
                                    >
                                        <DatabaseIcon />
                                        Select from Database
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Drag & Drop Area */}
                    <div
                        className={`flex flex-col items-center gap-4 rounded-lg border border-dashed p-8 transition-colors ${
                            isDragging
                                ? 'border-[#6363AE] bg-purple-50'
                                : 'border-[#D6DAE1] bg-white'
                        }`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAECF0] bg-white shadow-sm">
                            <UploadIcon />
                        </div>
                        <div className="text-center">
                            <button
                                onClick={handleFileClick}
                                className="text-sm font-medium text-[#6363AE] hover:underline"
                            >
                                Click to upload
                            </button>
                            <span className="text-sm font-medium text-[#475467]">
                                {' '}
                                or drag and drop
                            </span>
                            <p className="mt-1 text-xs text-[#475467]">
                                PNG, JPG or PDF (max. 2mb)
                            </p>
                        </div>
                    </div>

                    {/* File List */}
                    {files.length > 0 && (
                        <div className="space-y-3">
                            {files.map((file) => (
                                <div
                                    key={file.id}
                                    className="flex items-center gap-2"
                                >
                                    <div className="relative flex-1 overflow-hidden rounded-lg border border-[#EAECF0] bg-white">
                                        {file.progress < 100 && (
                                            <div
                                                className="absolute top-0 left-0 h-full bg-[#FBFBFB] transition-all"
                                                style={{
                                                    width: `${file.progress}%`,
                                                }}
                                            />
                                        )}
                                        <div className="relative flex items-center gap-3 p-3">
                                            <div className="relative h-10 w-10 flex-shrink-0">
                                                <svg
                                                    width="32"
                                                    height="40"
                                                    viewBox="0 0 32 40"
                                                    fill="none"
                                                >
                                                    <path
                                                        d="M0 4C0 1.79086 1.79086 0 4 0H20L32 12V36C32 38.2091 30.2091 40 28 40H4C1.79086 40 0 38.2091 0 36V4Z"
                                                        fill={
                                                            file.type === 'pdf'
                                                                ? '#D53A25'
                                                                : file.type ===
                                                                    'img'
                                                                  ? '#6363AE'
                                                                  : '#47A5FF'
                                                        }
                                                    />
                                                    <path
                                                        opacity="0.3"
                                                        d="M20 0L32 12H24C21.7909 12 20 10.2091 20 8V0Z"
                                                        fill="white"
                                                    />
                                                </svg>
                                                <div className="absolute top-[23px] left-0 w-8 text-center text-[9px] leading-normal font-bold text-white">
                                                    {file.type.toUpperCase()}
                                                </div>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="truncate text-xs font-medium text-[#101828]">
                                                    {file.name}
                                                </div>
                                                <div className="text-xs text-[#475467]">
                                                    {formatFileSize(file.size)}{' '}
                                                    –{' '}
                                                    {file.progress === 100
                                                        ? 'Complete'
                                                        : `${file.progress}%`}
                                                </div>
                                            </div>
                                            {file.source === 'database' && (
                                                <div className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600">
                                                    From DB
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeFile(file.id)}
                                        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded hover:bg-gray-100"
                                    >
                                        <CloseIcon />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-4 border-t border-[#EAECF0] bg-white px-6 py-3.5">
                    <button
                        onClick={onClose}
                        className="text-xs font-medium text-[#1570EF] hover:underline"
                    >
                        Cancel
                    </button>
                    <button className="rounded-lg bg-[#6363AE] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#525298]">
                        Create Task
                    </button>
                </div>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".png,.jpg,.jpeg,.pdf,.doc,.docx"
                multiple
                onChange={handleFileChange}
            />
        </div>
    );
}

// Icons
function RoundCloseIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
                d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z"
                stroke="#979797"
                strokeWidth="1.33"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M9.17 14.83L14.83 9.17M14.83 14.83L9.17 9.17"
                stroke="#979797"
                strokeWidth="1.33"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function TaskSquareIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
                d="M10.31 7.4H14.68M5.32 7.4L5.94 8.03L7.82 6.15M10.31 13.23H14.68M5.32 13.23L5.94 13.86L7.82 11.98"
                stroke="#606078"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M7.5 18.33H12.5C16.67 18.33 18.33 16.67 18.33 12.5V7.5C18.33 3.33 16.67 1.67 12.5 1.67H7.5C3.33 1.67 1.67 3.33 1.67 7.5V12.5C1.67 16.67 3.33 18.33 7.5 18.33Z"
                stroke="#606078"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function ProfileIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
                d="M10 1.67C14.6 1.67 18.33 5.4 18.33 10C18.33 14.6 14.6 18.33 10 18.33"
                stroke="#979797"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M6.67 13.75C8.39 11.92 11.59 11.83 13.33 13.75M11.85 8.13C11.85 9.16 11.02 10 10 10C8.97 10 8.14 9.16 8.14 8.13C8.14 7.09 8.97 6.25 10 6.25C11.02 6.25 11.85 7.09 11.85 8.13Z"
                stroke="#979797"
                strokeWidth="1.25"
                strokeLinecap="round"
            />
        </svg>
    );
}

function HelpIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#979797" strokeWidth="1.33" />
            <path
                d="M6 6C6 5.17 6.67 4.5 7.5 4.5H8.5C9.33 4.5 10 5.17 10 6C10 6.83 9.33 7.5 8.5 7.5H8V9"
                stroke="#979797"
                strokeWidth="1.33"
                strokeLinecap="round"
            />
            <circle cx="8" cy="11" r="0.5" fill="#979797" />
        </svg>
    );
}

function ChevronDownIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
                d="M4.5 6.75L9 11.25L13.5 6.75"
                stroke="#979797"
                strokeWidth="1.67"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function CalendarIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect
                x="2.25"
                y="3.75"
                width="13.5"
                height="12"
                rx="2"
                stroke="#979797"
                strokeWidth="1.5"
            />
            <path
                d="M5.25 2.25V5.25M12.75 2.25V5.25M2.25 7.5H15.75"
                stroke="#979797"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

function ClockIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="7.5" stroke="#979797" strokeWidth="1.5" />
            <path
                d="M9 5.25V9L11.25 11.25"
                stroke="#979797"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

function PaperclipIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
                d="M15.75 8.25L9 15C7.34 16.66 4.66 16.66 3 15C1.34 13.34 1.34 10.66 3 9L9.75 2.25C10.91 1.09 12.84 1.09 14 2.25C15.16 3.41 15.16 5.34 14 6.5L7.5 13C6.92 13.58 5.98 13.58 5.4 13C4.82 12.42 4.82 11.48 5.4 10.9L11.25 5.05"
                stroke="#979797"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function UploadIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
                d="M5.42 2.08C4.46 2.24 3.78 2.53 3.24 3.07C2.08 4.25 2.08 6.13 2.08 9.91C2.08 13.68 2.08 15.57 3.24 16.74C4.4 17.92 6.27 17.92 10 17.92C13.73 17.92 15.6 17.92 16.76 16.74C17.92 15.57 17.92 13.68 17.92 9.91C17.92 6.13 17.92 4.25 16.76 3.07C16.22 2.53 15.53 2.24 14.58 2.08"
                stroke="#344054"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M7.92 4.17C8.33 3.75 9.42 2.08 10 2.08M10 2.08C10.58 2.08 11.67 3.75 12.08 4.17M10 2.08V8.75"
                stroke="#344054"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function DatabaseIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <ellipse
                cx="10"
                cy="4.17"
                rx="5.83"
                ry="2.5"
                stroke="#344054"
                strokeWidth="1.5"
            />
            <path
                d="M4.17 4.17V15.83C4.17 17.21 6.77 18.33 10 18.33C13.23 18.33 15.83 17.21 15.83 15.83V4.17"
                stroke="#344054"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <path
                d="M4.17 10C4.17 11.38 6.77 12.5 10 12.5C13.23 12.5 15.83 11.38 15.83 10"
                stroke="#344054"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

function CloseIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
                d="M4 12L12 4M12 12L4 4"
                stroke="#979797"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}
