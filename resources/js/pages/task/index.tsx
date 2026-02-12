import {
    Calendar,
    ChevronDown,
    Filter,
    MoreHorizontal,
    Plus,
    Search,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../../layouts/app-layout';
import CreateTaskForm from '@/components/client/applicationComponent/applicationDetailComponent/taskComponent/createTaskForm';


interface Task {
    id: number;
    title: string;
    clientName: string;
    clientAvatar: string;
    category: string;
    assignee: string;
    assigneeAvatar: string;
    priority: 'Low' | 'High' | 'Medium' | 'Urgent';
    dueDate: string;
    attachments: Array<{ name: string; size: string; type: string }>;
    status: 'In Review' | 'In Progress' | 'Completed' | 'To Do' | 'Cancelled';
}

const mockTasks: Task[] = [
    {
        id: 1,
        title: 'Task Title...',
        clientName: 'Nisha Giri Puri',
        clientAvatar: '',
        category: 'Follow Up',
        assignee: 'Raja Swarnakar',
        assigneeAvatar: '',
        priority: 'Low',
        dueDate: '24-09-023',
        attachments: [{ name: 'Filename.pdf', size: '200kb', type: 'pdf' }],
        status: 'In Review',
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
        dueDate: '24-09-023',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'img' }],
        status: 'In Progress',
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
        dueDate: '24-09-023',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'jpg' }],
        status: 'Completed',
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
        dueDate: '24-09-023',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'img' }],
        status: 'To Do',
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
        dueDate: '24-09-023',
        attachments: [{ name: 'Filename.img', size: '200kb', type: 'img' }],
        status: 'In Progress',
    },
];

export default function Index() {
    const [selectedTasks, setSelectedTasks] = useState<number[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [activeTab, setActiveTab] = useState('Application');
    const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);

    const priorityStyles = {
        Low: 'border-brand-primary text-brand-dark bg-transparent',
        High: 'border-warning-400 text-warning-600 bg-transparent',
        Medium: 'border-brand-primary text-brand-dark bg-transparent',
        Urgent: 'border-danger-400 text-danger-600 bg-transparent',
    };

    const statusStyles = {
        'In Review': 'border-gray-300 bg-gray-50 text-gray-700',
        'In Progress': 'border-gray-300 bg-gray-50 text-brand-primary',
        Completed: 'border-success-100 bg-success-25 text-success-600',
        'To Do': 'border-warning-100 bg-warning-25 text-warning-600',
        Cancelled: 'border-danger-100 bg-danger-25 text-danger-600',
    };

    const breadcrumbs = [
        { title: 'Dashboard', href: '/' },
        { title: 'Tasks', href: '/task' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="bg-main-fill min-h-screen">
                {/* Header */}
                <header className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="flex h-5 w-5 items-center justify-center">
                            <Users
                                className="text-brand-primary h-5 w-5"
                                fill="currentColor"
                            />
                        </div>
                        <h1 className="text-grey-h2 text-base font-medium">
                            Clients
                        </h1>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-4">
                            <button className="border-stroke-hard text-grey-h2 flex items-center gap-2 rounded-lg border bg-white px-3.5 py-2 text-xs font-medium shadow-sm">
                                <span>Branch:Kathmandu</span>
                                <ChevronDown className="text-grey-muted h-5 w-5" />
                            </button>
                            <button className="border-stroke-hard text-grey-h2 flex items-center gap-2 rounded-lg border bg-white px-3.5 py-2 text-xs font-medium shadow-sm">
                                <Calendar className="text-grey-muted h-5 w-5" />
                                <span>Date</span>
                                <ChevronDown className="text-grey-muted h-5 w-5" />
                            </button>
                        </div>
                        <button className="p-1">
                            <MoreHorizontal className="text-grey-muted h-6 w-6" />
                        </button>
                    </div>
                </header>

                {/* Main Content */}
                <div className="bg-white">
                    {/* Filters */}
                    <div className="border-stroke-hard flex items-center gap-4 border-b px-6 py-4">
                        <div className="relative w-[202px]">
                            <Search className="text-grey-muted absolute top-1/2 left-3 h-[18px] w-[18px] -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search Particular"
                                className="border-stroke-hard bg-grey-extra-light text-grey-h4 placeholder:text-grey-h4 w-full rounded-lg border py-2 pr-3 pl-10 text-xs"
                            />
                        </div>

                        <div className="flex flex-1 items-center gap-4">
                            <button className="border-stroke-hard text-grey-h2 flex items-center gap-2 rounded-lg border bg-white px-3.5 py-2 text-xs font-medium shadow-sm">
                                <Filter className="text-grey-muted h-5 w-5" />
                                <span>Saved Filters</span>
                            </button>
                            <button className="border-stroke-hard text-grey-h2 flex items-center gap-2 rounded-lg border bg-white px-3.5 py-2 text-xs font-medium shadow-sm">
                                <span>Assigned to me</span>
                                <ChevronDown className="text-grey-muted h-5 w-5" />
                            </button>
                            <button className="border-stroke-hard text-grey-h2 flex items-center gap-2 rounded-lg border bg-white px-3.5 py-2 text-xs font-medium shadow-sm">
                                <Filter className="text-grey-muted h-5 w-5" />
                                <span>Add New Filters</span>
                                <ChevronDown className="text-grey-muted h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between bg-white px-6 py-3">
                        <div className="flex flex-1 items-center gap-6">
                            {/* 3. UBAH TOMBOL NEW TASK */}
                            <button
                                onClick={() => setIsCreateTaskOpen(true)}
                                className="bg-brand-primary flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium text-black shadow-sm"
                            >
                                <Plus className="h-5 w-5" />
                                <span>New Task</span>
                            </button>

                            <div className="flex items-center gap-4.5">
                                <button className="text-grey-h2 px-0 py-2 text-xs font-normal">
                                    Contact
                                </button>
                                <button className="text-grey-h2 border-selected-green border-b-2 px-0 py-2 text-xs font-medium">
                                    Application(10)
                                </button>
                                <button className="text-grey-h2 px-0 py-2 text-xs font-normal">
                                    Partner(0)
                                </button>
                                <button className="text-grey-h2 px-0 py-2 text-xs font-normal">
                                    Internal(0)
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Table - Scrollable Container */}
                    <div className="px-6 pb-6">
                        <div className="border-stroke-hard overflow-hidden rounded-xl border">
                            {/* Horizontal scroll wrapper - hanya untuk tabel */}
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-max">
                                    <thead>
                                        <tr className="border-stroke-light border-b bg-white">
                                            <th className="px-4 py-2 text-left">
                                                <input
                                                    type="checkbox"
                                                    className="border-stroke-hard h-5 w-5 rounded-md border"
                                                />
                                            </th>
                                            <th className="text-grey-h3 px-4 py-2 text-left text-xs font-normal">
                                                Task Title
                                            </th>
                                            <th className="text-grey-h3 px-4 py-2 text-left text-xs font-normal">
                                                Client Name
                                            </th>
                                            <th className="text-grey-h3 px-4 py-2 text-left text-xs font-normal">
                                                Category
                                            </th>
                                            <th className="text-grey-h3 px-4 py-2 text-left text-xs font-normal">
                                                Assignee
                                            </th>
                                            <th className="text-grey-h3 px-4 py-2 text-left text-xs font-normal">
                                                Priority
                                            </th>
                                            <th className="text-grey-h3 px-4 py-2 text-left text-xs font-normal">
                                                Due Date
                                            </th>
                                            <th className="text-grey-h3 px-4 py-2 text-left text-xs font-normal">
                                                Attachments
                                            </th>
                                            <th className="text-grey-h3 px-4 py-2 text-left text-xs font-normal">
                                                Status
                                            </th>
                                            <th className="text-grey-muted px-4 py-2 text-left text-xs font-normal">
                                                Added from
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {mockTasks.map((task) => (
                                            <tr
                                                key={task.id}
                                                className="border-stroke-light hover:bg-hover-table border-b"
                                            >
                                                <td className="px-4 py-2">
                                                    <input
                                                        type="checkbox"
                                                        className="border-stroke-hard h-5 w-5 rounded-md border"
                                                    />
                                                </td>
                                                <td className="px-4 py-2">
                                                    <span className="text-grey-h1 text-xs font-medium">
                                                        {task.title}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-8 w-8 rounded-full bg-gray-200" />
                                                        <span className="text-grey-h1 text-xs font-medium">
                                                            {task.clientName}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2">
                                                    <span className="text-grey-h1 text-xs font-normal">
                                                        {task.category}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-8 w-8 rounded-full bg-gray-200" />
                                                        <span className="text-grey-h1 text-xs font-medium">
                                                            {task.assignee}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`border-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${priorityStyles[task.priority]}`}
                                                        >
                                                            <span
                                                                className={`h-2 w-2 rounded-full ${task.priority === 'Low' || task.priority === 'Medium' ? 'bg-brand-primary' : task.priority === 'High' ? 'bg-warning-400' : 'bg-danger-400'}`}
                                                            />
                                                            {task.priority}
                                                        </span>
                                                        <ChevronDown className="text-grey-muted h-5 w-5" />
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2">
                                                    <span className="text-grey-h1 text-center text-xs font-normal">
                                                        {task.dueDate}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2">
                                                    {task.attachments.length >
                                                        0 && (
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex h-8 w-8 items-center justify-center">
                                                                    {task
                                                                        .attachments[0]
                                                                        .type ===
                                                                        'pdf' ? (
                                                                        <div className="relative h-8 w-8">
                                                                            <div className="absolute inset-0 rounded-sm bg-red-600" />
                                                                            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-white">
                                                                                PDF
                                                                            </span>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="relative h-8 w-8">
                                                                            <div className="absolute inset-0 rounded-sm bg-blue-500" />
                                                                            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-white">
                                                                                IMG
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <div className="text-grey-h1 text-xs font-medium">
                                                                        {
                                                                            task
                                                                                .attachments[0]
                                                                                .name
                                                                        }
                                                                    </div>
                                                                    <div className="text-grey-h3 text-xs font-normal">
                                                                        {
                                                                            task
                                                                                .attachments[0]
                                                                                .size
                                                                        }
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                </td>
                                                <td className="px-4 py-2">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${statusStyles[task.status]}`}
                                                        >
                                                            {task.status}
                                                        </span>
                                                        <ChevronDown className="text-grey-muted h-5 w-5" />
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2"></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Pagination */}
                    <div className="border-stroke-light flex items-center justify-between border-t px-6 py-3">
                        <button className="border-stroke-hard text-grey-h2 flex items-center gap-4 rounded-lg border bg-white px-4 py-2.5 text-sm font-medium">
                            <svg
                                className="text-grey-muted h-5 w-5"
                                fill="none"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="1.67"
                                    d="M15.833 10H4.167m0 0L10 15.833M4.167 10L10 4.167"
                                />
                            </svg>
                            Previous
                        </button>

                        <div className="flex items-center gap-0.5">
                            {[1, 2, 3, '...', 8, 9, 10].map((page, index) => (
                                <button
                                    key={index}
                                    className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium ${page === 1
                                        ? 'bg-main-fill text-grey-h1'
                                        : 'text-grey-h1'
                                        }`}
                                >
                                    {page}
                                </button>
                            ))}
                        </div>

                        <button className="border-stroke-hard text-grey-h2 flex items-center gap-4 rounded-lg border bg-white px-4 py-2.5 text-sm font-medium">
                            Next
                            <svg
                                className="text-grey-muted h-5 w-5"
                                fill="none"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="1.67"
                                    d="M3.333 10h13.334M16.667 10L11.667 5m5 5-5 5"
                                />
                            </svg>
                        </button>
                    </div>
                </div>
                {/* 4. RENDER MODAL CREATE TASK DI BAGIAN BAWAH */}
                {isCreateTaskOpen && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
                        onClick={() => setIsCreateTaskOpen(false)} // Tutup jika klik di luar form
                    >
                        {/* Stop propagation agar klik di dalam form tidak menutup modal */}
                        <div onClick={(e) => e.stopPropagation()}>
                            <CreateTaskForm
                                open={isCreateTaskOpen}
                                onClose={() => setIsCreateTaskOpen(false)}
                            />
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
