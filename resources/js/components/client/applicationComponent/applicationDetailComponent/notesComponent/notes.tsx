import { useState } from 'react';

export default function Notes() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [showNewNoteModal, setShowNewNoteModal] = useState(false);

    const notes = [
        {
            id: 1,
            title: 'Client Meeting Summary',
            content:
                'Discussed the visa application process and required documents. Client needs to submit passport copy and employment letter by next week. Follow up scheduled for Monday.',
            author: 'Raja Swarnaker',
            createdDate: '15 Sept 2023, 10:30 AM',
            updatedDate: '15 Sept 2023, 02:45 PM',
            category: 'Meeting Notes',
            tags: ['urgent', 'follow-up'],
            isPinned: true,
        },
        {
            id: 2,
            title: 'Document Verification Status',
            content:
                'All identity documents have been verified and approved. Birth certificate needs minor correction - date format should be DD/MM/YYYY. Contacted client via email.',
            author: 'Mina Kumari',
            createdDate: '14 Sept 2023, 09:15 AM',
            updatedDate: '14 Sept 2023, 09:15 AM',
            category: 'Document Review',
            tags: ['verification'],
            isPinned: false,
        },
        {
            id: 3,
            title: 'Payment Received',
            content:
                'Initial consultation fee received. Invoice #INV-2023-0945 has been processed. Client opted for full payment upfront. Receipt sent via email.',
            author: 'Rajesh Thapa',
            createdDate: '13 Sept 2023, 04:20 PM',
            updatedDate: '13 Sept 2023, 04:20 PM',
            category: 'Finance',
            tags: ['payment', 'invoice'],
            isPinned: true,
        },
        {
            id: 4,
            title: 'Application Draft Review',
            content:
                'First draft of visa application completed. Waiting for client feedback on employment history section. Some dates need clarification. Set reminder for Thursday.',
            author: 'Srijit Magar',
            createdDate: '12 Sept 2023, 11:00 AM',
            updatedDate: '13 Sept 2023, 03:30 PM',
            category: 'Application',
            tags: ['draft', 'review'],
            isPinned: false,
        },
        {
            id: 5,
            title: 'Medical Certificate Requirements',
            content:
                'Client needs to complete medical examination at approved clinic. Sent list of approved medical centers. Medical must be completed within 30 days of application submission.',
            author: 'Mina Kumari',
            createdDate: '11 Sept 2023, 02:45 PM',
            updatedDate: '11 Sept 2023, 02:45 PM',
            category: 'Requirements',
            tags: ['medical', 'deadline'],
            isPinned: false,
        },
        {
            id: 6,
            title: 'Partner Communication',
            content:
                'Discussed case with immigration partner. They confirmed processing time is currently 8-10 weeks. Advised client accordingly. Partner requested additional financial documents.',
            author: 'Raja Swarnaker',
            createdDate: '10 Sept 2023, 09:30 AM',
            updatedDate: '10 Sept 2023, 09:30 AM',
            category: 'Communication',
            tags: ['partner', 'timeline'],
            isPinned: false,
        },
    ];

    const categories = [
        'all',
        'Meeting Notes',
        'Document Review',
        'Finance',
        'Application',
        'Requirements',
        'Communication',
    ];

    const filteredNotes = notes.filter((note) => {
        const matchesSearch =
            note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter =
            selectedFilter === 'all' || note.category === selectedFilter;
        return matchesSearch && matchesFilter;
    });

    const pinnedNotes = filteredNotes.filter((note) => note.isPinned);
    const regularNotes = filteredNotes.filter((note) => !note.isPinned);

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase();
    };

    const getAvatarColor = (index: number) => {
        const colors = [
            'from-purple-400 to-pink-400',
            'from-blue-400 to-cyan-400',
            'from-green-400 to-teal-400',
            'from-yellow-400 to-orange-400',
            'from-pink-400 to-red-400',
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Notes
                    </h2>
                    <p className="text-sm text-gray-500">
                        Keep track of important information and updates
                    </p>
                </div>
                <button
                    onClick={() => setShowNewNoteModal(true)}
                    className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
                >
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M8 3.33333V12.6667M3.33333 8H12.6667"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    New Note
                </button>
            </div>

            {/* Search and Filter Section */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <svg
                        className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M14 14L11.1 11.1"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search notes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 py-2 pr-4 pl-10 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                    />
                </div>
                <select
                    value={selectedFilter}
                    onChange={(e) => setSelectedFilter(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                >
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat === 'all' ? 'All Categories' : cat}
                        </option>
                    ))}
                </select>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M13.75 2.5H6.25C4.86929 2.5 3.75 3.61929 3.75 5V17.5C3.75 17.9602 4.12679 18.3333 4.58333 18.3333H13.75C15.1307 18.3333 16.25 17.214 16.25 15.8333V5C16.25 3.61929 15.1307 2.5 13.75 2.5Z"
                                    stroke="#7C3AED"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M6.66663 6.66667H13.3333M6.66663 10H10.8333"
                                    stroke="#7C3AED"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-semibold text-gray-900">
                                {notes.length}
                            </p>
                            <p className="text-sm text-gray-500">Total Notes</p>
                        </div>
                    </div>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M10 2.5L12.5 7.5L18.3333 8.33333L14.1667 12.4167L15.1667 18.3333L10 15.6667L4.83333 18.3333L5.83333 12.4167L1.66667 8.33333L7.5 7.5L10 2.5Z"
                                    stroke="#F59E0B"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-semibold text-gray-900">
                                {pinnedNotes.length}
                            </p>
                            <p className="text-sm text-gray-500">Pinned</p>
                        </div>
                    </div>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M2.5 6.66667C2.5 5.28595 3.61929 4.16667 5 4.16667H15C16.3807 4.16667 17.5 5.28595 17.5 6.66667M2.5 6.66667V13.3333C2.5 14.714 3.61929 15.8333 5 15.8333H15C16.3807 15.8333 17.5 14.714 17.5 13.3333V6.66667M2.5 6.66667L9.16942 10.8361C9.68529 11.1647 10.3147 11.1647 10.8306 10.8361L17.5 6.66667"
                                    stroke="#2563EB"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-semibold text-gray-900">
                                {categories.length - 1}
                            </p>
                            <p className="text-sm text-gray-500">Categories</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pinned Notes */}
            {pinnedNotes.length > 0 && (
                <div>
                    <div className="mb-3 flex items-center gap-2">
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M8 2L10 6L14.6667 6.66667L11.3333 9.93333L12.1333 14.6667L8 12.5333L3.86667 14.6667L4.66667 9.93333L1.33333 6.66667L6 6L8 2Z"
                                fill="#F59E0B"
                            />
                        </svg>
                        <h3 className="text-sm font-semibold text-gray-900">
                            Pinned Notes
                        </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {pinnedNotes.map((note, index) => (
                            <div
                                key={note.id}
                                className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 transition-shadow hover:shadow-md"
                            >
                                <div className="mb-3 flex items-start justify-between">
                                    <div className="flex-1">
                                        <h4 className="mb-1 text-base font-semibold text-gray-900">
                                            {note.title}
                                        </h4>
                                        <span className="inline-flex items-center rounded-full border border-yellow-300 bg-white px-2 py-0.5 text-xs font-medium text-gray-700">
                                            {note.category}
                                        </span>
                                    </div>
                                    <button className="flex-shrink-0 text-yellow-600 hover:text-yellow-700">
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 16 16"
                                            fill="currentColor"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path d="M8 2L10 6L14.6667 6.66667L11.3333 9.93333L12.1333 14.6667L8 12.5333L3.86667 14.6667L4.66667 9.93333L1.33333 6.66667L6 6L8 2Z" />
                                        </svg>
                                    </button>
                                </div>
                                <p className="mb-3 line-clamp-3 text-sm text-gray-700">
                                    {note.content}
                                </p>
                                <div className="mb-3 flex flex-wrap gap-1.5">
                                    {note.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="rounded-full border border-yellow-300 bg-white px-2 py-0.5 text-xs text-gray-600"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex items-center justify-between border-t border-yellow-200 pt-3">
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`h-6 w-6 rounded-full bg-gradient-to-br ${getAvatarColor(index)} flex items-center justify-center text-xs font-medium text-white`}
                                        >
                                            {getInitials(note.author)}
                                        </div>
                                        <span className="text-xs text-gray-600">
                                            {note.author}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button className="rounded p-1 text-gray-500 hover:bg-white hover:text-gray-700">
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 14 14"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M8.75 2.91667L11.0833 5.25L8.75 2.91667ZM10.2083 1.75L11.6667 3.20833L4.08333 10.7917H2.625V9.33333L10.2083 1.75Z"
                                                    stroke="currentColor"
                                                    strokeWidth="1.2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </button>
                                        <button className="rounded p-1 text-gray-500 hover:bg-white hover:text-red-600">
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 14 14"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M2.33333 3.5H11.6667M10.5 3.5V11.6667C10.5 12.25 10.0833 12.8333 9.33333 12.8333H4.66667C3.91667 12.8333 3.5 12.25 3.5 11.6667V3.5M5.25 3.5V2.33333C5.25 1.75 5.66667 1.16667 6.41667 1.16667H7.58333C8.33333 1.16667 8.75 1.75 8.75 2.33333V3.5"
                                                    stroke="currentColor"
                                                    strokeWidth="1.2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* All Notes */}
            <div>
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                    All Notes
                </h3>
                <div className="space-y-3">
                    {regularNotes.map((note, index) => (
                        <div
                            key={note.id}
                            className="rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
                        >
                            <div className="flex gap-4">
                                <div
                                    className={`h-10 w-10 flex-shrink-0 rounded-full bg-gradient-to-br ${getAvatarColor(index + pinnedNotes.length)} flex items-center justify-center text-sm font-medium text-white`}
                                >
                                    {getInitials(note.author)}
                                </div>
                                <div className="flex-1">
                                    <div className="mb-2 flex items-start justify-between">
                                        <div className="flex-1">
                                            <h4 className="mb-1 text-base font-semibold text-gray-900">
                                                {note.title}
                                            </h4>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-600">
                                                    {note.author}
                                                </span>
                                                <span className="text-xs text-gray-400">
                                                    •
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {note.createdDate}
                                                </span>
                                                {note.createdDate !==
                                                    note.updatedDate && (
                                                    <>
                                                        <span className="text-xs text-gray-400">
                                                            •
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            Updated{' '}
                                                            {note.updatedDate}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-yellow-600">
                                                <svg
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 16 16"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M8 2L10 6L14.6667 6.66667L11.3333 9.93333L12.1333 14.6667L8 12.5333L3.86667 14.6667L4.66667 9.93333L1.33333 6.66667L6 6L8 2Z"
                                                        stroke="currentColor"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </button>
                                            <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
                                                <svg
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 16 16"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M10 3.33333L12.6667 6L10 3.33333ZM11.6667 2L13.3333 3.66667L5 12H3.33333V10.3333L11.6667 2Z"
                                                        stroke="currentColor"
                                                        strokeWidth="1.2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </button>
                                            <button className="rounded p-1 text-gray-400 hover:bg-red-100 hover:text-red-600">
                                                <svg
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 16 16"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M2.66667 4H13.3333M12 4V13.3333C12 14 11.3333 14.6667 10.6667 14.6667H5.33333C4.66667 14.6667 4 14 4 13.3333V4M5.33333 4V2.66667C5.33333 2 6 1.33333 6.66667 1.33333H9.33333C10 1.33333 10.6667 2 10.6667 2.66667V4"
                                                        stroke="currentColor"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                    <p className="mb-3 text-sm text-gray-700">
                                        {note.content}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                                            {note.category}
                                        </span>
                                        {note.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs text-purple-700"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* New Note Modal */}
            {showNewNoteModal && (
                <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
                    <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Create New Note
                            </h3>
                            <button
                                onClick={() => setShowNewNoteModal(false)}
                                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M15 5L5 15M5 5L15 15"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter note title..."
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Category
                                </label>
                                <select className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none">
                                    {categories
                                        .filter((c) => c !== 'all')
                                        .map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Content
                                </label>
                                <textarea
                                    rows={6}
                                    placeholder="Write your note here..."
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Tags
                                </label>
                                <input
                                    type="text"
                                    placeholder="Add tags separated by commas..."
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="pin"
                                    className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                />
                                <label
                                    htmlFor="pin"
                                    className="text-sm text-gray-700"
                                >
                                    Pin this note
                                </label>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setShowNewNoteModal(false)}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700">
                                Create Note
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
