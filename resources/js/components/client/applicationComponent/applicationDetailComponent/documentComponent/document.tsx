import { ChevronDown, Download, Edit2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Documents() {
    const [selectedStage, setSelectedStage] = useState('Initial Consultation');

    const stages = [
        {
            id: 1,
            title: 'Initial Consultation',
            checklists: [
                { id: 1, name: 'Experience Letter', completed: true },
                { id: 2, name: 'Salary Statement', completed: false },
            ],
            isExpanded: true,
        },
        {
            id: 2,
            title: 'Send Checklist, Collection and Verification of the documents',
            checklists: [
                { id: 3, name: 'Experience Letter', completed: true },
                { id: 4, name: 'Salary Statement', completed: false },
            ],
            isExpanded: true,
        },
        {
            id: 3,
            title: 'Engagement Contract, 956 form and Invoice',
            checklists: [],
            isExpanded: false,
        },
        {
            id: 4,
            title: 'Request for missing documents',
            checklists: [],
            isExpanded: false,
        },
        {
            id: 5,
            title: 'To Lodge',
            checklists: [],
            isExpanded: false,
        },
        {
            id: 6,
            title: 'Send Draft for Review',
            checklists: [],
            isExpanded: false,
        },
        {
            id: 7,
            title: 'Received feedback, Please Amend',
            checklists: [],
            isExpanded: false,
        },
        {
            id: 8,
            title: 'Lodge',
            checklists: [],
            isExpanded: false,
        },
    ];

    const documents = [
        {
            id: 1,
            filename: 'Filename.jpg',
            size: '2mb',
            stage: 'Stage name',
            addedBy: { name: 'Raja Swarmak', avatar: 'RS' },
            addedOn: '24-09-023',
            type: 'jpg',
        },
        {
            id: 2,
            filename: 'Filename.pdf',
            size: '2mb',
            stage: 'Stage name',
            addedBy: { name: 'Mina Kumari', avatar: 'MK' },
            addedOn: '24-09-023',
            type: 'pdf',
        },
        {
            id: 3,
            filename: 'Filename.jpg',
            size: '200 kb',
            stage: 'Stage name',
            addedBy: { name: 'Raja Swarmak', avatar: 'RS' },
            addedOn: '24-09-023',
            type: 'jpg',
        },
        {
            id: 4,
            filename: 'Filename.doc',
            size: '2mb',
            stage: 'Stage name',
            addedBy: { name: 'Mina Kumari', avatar: 'MK' },
            addedOn: '24-09-023',
            type: 'doc',
        },
    ];

    const getFileIcon = (type: string) => {
        const icons: Record<string, { bg: string; color: string }> = {
            jpg: { bg: 'bg-purple-100', color: '#7C3AED' },
            pdf: { bg: 'bg-red-100', color: '#DC2626' },
            doc: { bg: 'bg-blue-100', color: '#2563EB' },
            docx: { bg: 'bg-blue-100', color: '#2563EB' },
        };
        return (
            icons[type.toLowerCase()] || { bg: 'bg-gray-100', color: '#6B7280' }
        );
    };

    const getAvatarColor = (name: string) => {
        const colors = [
            'from-purple-400 to-pink-400',
            'from-blue-400 to-cyan-400',
            'from-green-400 to-teal-400',
            'from-yellow-400 to-orange-400',
        ];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    };

    return (
        <div className="flex gap-6 p-6">
            {/* Left Sidebar - Checklist */}
            <div className="w-72 flex-shrink-0">
                <div className="rounded-lg border border-gray-200 bg-white">
                    {/* Header */}
                    <div className="border-b border-gray-200 px-4 py-3">
                        <h3 className="text-base font-semibold text-gray-900">
                            Document Checklist (4/4)
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            The changes & addition of the checklist will only be
                            affected to current application only.
                        </p>
                    </div>

                    {/* Checklist Items */}
                    <div className="space-y-1 p-4">
                        {stages.map((stage) => (
                            <div key={stage.id}>
                                <button
                                    onClick={() =>
                                        setSelectedStage(stage.title)
                                    }
                                    className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                >
                                    <ChevronDown
                                        className={`h-4 w-4 text-gray-500 transition-transform ${
                                            stage.isExpanded ? '' : '-rotate-90'
                                        }`}
                                    />
                                    <span className="flex-1 text-sm">
                                        {stage.title}
                                    </span>
                                </button>

                                {/* Nested Checklists */}
                                {stage.isExpanded &&
                                    stage.checklists.length > 0 && (
                                        <div className="mt-1 ml-6 space-y-2">
                                            {stage.checklists.map(
                                                (checklist) => (
                                                    <div
                                                        key={checklist.id}
                                                        className="flex items-center justify-between rounded px-2 py-1.5 hover:bg-gray-50"
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <div
                                                                className={`flex h-5 w-5 items-center justify-center rounded ${
                                                                    checklist.completed
                                                                        ? 'bg-purple-600'
                                                                        : 'border-2 border-gray-300 bg-white'
                                                                }`}
                                                            >
                                                                {checklist.completed && (
                                                                    <svg
                                                                        width="12"
                                                                        height="12"
                                                                        viewBox="0 0 12 12"
                                                                        fill="none"
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                    >
                                                                        <path
                                                                            d="M10 3L4.5 8.5L2 6"
                                                                            stroke="white"
                                                                            strokeWidth="2"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        />
                                                                    </svg>
                                                                )}
                                                            </div>
                                                            <span className="text-sm text-gray-700">
                                                                {checklist.name}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                                <Download className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                                <Edit2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ),
                                            )}
                                            <button className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
                                                <Plus className="h-4 w-4" />
                                                Add New Checklist
                                            </button>
                                        </div>
                                    )}

                                {/* Add New Checklist for empty stages */}
                                {stage.isExpanded &&
                                    stage.checklists.length === 0 && (
                                        <div className="mt-1 ml-6">
                                            <button className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
                                                <Plus className="h-4 w-4" />
                                                Add New Checklist
                                            </button>
                                        </div>
                                    )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Content - Documents Table */}
            <div className="flex-1">
                <div className="rounded-lg border border-gray-200 bg-white">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm text-gray-600">
                                Select all
                            </span>
                        </div>
                        <button className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700">
                            <Download className="h-4 w-4" />
                            download all
                        </button>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-gray-500">
                                                Filename
                                            </span>
                                            <div className="flex flex-col">
                                                <ChevronDown className="h-3 w-3 rotate-180 text-gray-400" />
                                                <ChevronDown className="h-3 w-3 text-gray-400" />
                                            </div>
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-gray-500">
                                                Stage
                                            </span>
                                            <div className="flex flex-col">
                                                <ChevronDown className="h-3 w-3 rotate-180 text-gray-400" />
                                                <ChevronDown className="h-3 w-3 text-gray-400" />
                                            </div>
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-gray-500">
                                                Added by
                                            </span>
                                            <div className="flex flex-col">
                                                <ChevronDown className="h-3 w-3 rotate-180 text-gray-400" />
                                                <ChevronDown className="h-3 w-3 text-gray-400" />
                                            </div>
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-gray-500">
                                                Added on
                                            </span>
                                            <div className="flex flex-col">
                                                <ChevronDown className="h-3 w-3 rotate-180 text-gray-400" />
                                                <ChevronDown className="h-3 w-3 text-gray-400" />
                                            </div>
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left">
                                        <span className="text-xs font-medium text-gray-500">
                                            Actions
                                        </span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {documents.map((doc) => {
                                    const fileIcon = getFileIcon(doc.type);
                                    return (
                                        <tr
                                            key={doc.id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                                    />
                                                    <div
                                                        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded ${fileIcon.bg}`}
                                                    >
                                                        <svg
                                                            width="20"
                                                            height="24"
                                                            viewBox="0 0 20 24"
                                                            fill="none"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                        >
                                                            <rect
                                                                width="20"
                                                                height="24"
                                                                rx="2"
                                                                fill={
                                                                    fileIcon.color
                                                                }
                                                            />
                                                            <path
                                                                d="M12.5 0L20 7.5H15C13.6193 7.5 12.5 6.38071 12.5 5V0Z"
                                                                fill={
                                                                    fileIcon.color
                                                                }
                                                                fillOpacity="0.5"
                                                            />
                                                        </svg>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">
                                                            {doc.filename}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {doc.size}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-700">
                                                    {doc.stage}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(doc.addedBy.name)} text-xs font-medium text-white`}
                                                    >
                                                        {doc.addedBy.avatar}
                                                    </div>
                                                    <span className="text-sm text-gray-900">
                                                        {doc.addedBy.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-700">
                                                    {doc.addedOn}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1">
                                                    <button className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                    <button className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                        <svg
                                                            width="4"
                                                            height="16"
                                                            viewBox="0 0 4 16"
                                                            fill="none"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                        >
                                                            <circle
                                                                cx="2"
                                                                cy="2"
                                                                r="2"
                                                                fill="currentColor"
                                                            />
                                                            <circle
                                                                cx="2"
                                                                cy="8"
                                                                r="2"
                                                                fill="currentColor"
                                                            />
                                                            <circle
                                                                cx="2"
                                                                cy="14"
                                                                r="2"
                                                                fill="currentColor"
                                                            />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
                        <button className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M10 12L6 8L10 4"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            Previous
                        </button>
                        <div className="flex items-center gap-1">
                            <button className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white">
                                1
                            </button>
                            <button className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                2
                            </button>
                            <button className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                3
                            </button>
                            <span className="px-2 text-sm text-gray-500">
                                ...
                            </span>
                            <button className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                8
                            </button>
                            <button className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                9
                            </button>
                            <button className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                10
                            </button>
                        </div>
                        <button className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                            Next
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M6 12L10 8L6 4"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
