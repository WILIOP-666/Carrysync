import { ChevronDown, Download, Edit2, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';

interface Checklist {
    id: string;
    name: string;
    completed: boolean;
    document_id?: string;
}

interface Stage {
    id: string;
    title: string;
    checklists: Checklist[];
    isExpanded: boolean;
}

interface Document {
    id: string;
    filename: string;
    size: string;
    stage: string;
    addedBy: {
        name: string;
        avatar: string;
    };
    addedOn: string;
    type: string;
    download_url: string;
}

interface DocumentsProps {
    applicationId: string;
}

export default function Documents({ applicationId }: DocumentsProps) {
    const [stages, setStages] = useState<Stage[]>([]);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);
    const [stats, setStats] = useState({ total_documents: 0, completed_checklists: 0 });
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        fetchDocuments();
    }, [applicationId]);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            // MAKE SURE THIS MATCHES THE ROUTE
            const response = await axios.get(`/client-applications/${applicationId}/documents`);

            setStages(response.data.stages.map((stage: any) => ({
                ...stage,
                isExpanded: stage.checklists.length > 0,
            })));

            setDocuments(response.data.documents);
            setStats(response.data.stats);
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleStage = (stageId: string) => {
        setStages(stages.map(stage =>
            stage.id === stageId
                ? { ...stage, isExpanded: !stage.isExpanded }
                : stage
        ));
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, stageId?: string, checklistItem?: string) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        if (stageId) formData.append('stage_id', stageId);
        if (checklistItem) formData.append('checklist_item', checklistItem);

        try {
            await axios.post(`/client-applications/${applicationId}/documents/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            fetchDocuments();
            alert('Document uploaded successfully');
        } catch (error) {
            console.error('Error uploading document:', error);
            alert('Failed to upload document');
        }
    };

    const handleDeleteDocument = async (documentId: string) => {
        if (!confirm('Are you sure you want to delete this document?')) return;

        try {
            await axios.delete(`/client-applications/${applicationId}/documents/${documentId}`);
            fetchDocuments();
            alert('Document deleted successfully');
        } catch (error) {
            console.error('Error deleting document:', error);
            alert('Failed to delete document');
        }
    };

    const handleDownloadAll = async () => {
        if (selectedDocuments.length === 0) {
            alert('Please select documents to download');
            return;
        }

        try {
            const response = await axios.post(
                `/client-applications/${applicationId}/documents/download-multiple`,
                { document_ids: selectedDocuments },
                { responseType: 'blob' }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `documents_${applicationId}.zip`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error downloading documents:', error);
            alert('Failed to download documents');
        }
    };

    const toggleDocumentSelection = (documentId: string) => {
        setSelectedDocuments(prev =>
            prev.includes(documentId)
                ? prev.filter(id => id !== documentId)
                : [...prev, documentId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedDocuments.length === paginatedDocuments.length) {
            setSelectedDocuments([]);
        } else {
            setSelectedDocuments(paginatedDocuments.map(doc => doc.id));
        }
    };

    const getFileIcon = (type: string) => {
        const icons: Record<string, { bg: string; color: string }> = {
            jpg: { bg: 'bg-purple-100', color: '#7C3AED' },
            jpeg: { bg: 'bg-purple-100', color: '#7C3AED' },
            png: { bg: 'bg-purple-100', color: '#7C3AED' },
            pdf: { bg: 'bg-red-100', color: '#DC2626' },
            doc: { bg: 'bg-blue-100', color: '#2563EB' },
            docx: { bg: 'bg-blue-100', color: '#2563EB' },
        };
        return icons[type.toLowerCase()] || { bg: 'bg-gray-100', color: '#6B7280' };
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

    // Pagination
    const totalPages = Math.ceil(documents.length / itemsPerPage);
    const paginatedDocuments = documents.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="text-gray-500">Loading documents...</div>
            </div>
        );
    }

    return (
        <div className="flex gap-6 p-6">
            {/* Left Sidebar - Checklist */}
            <div className="w-72 flex-shrink-0">
                <div className="rounded-lg border border-gray-200 bg-white">
                    {/* Header */}
                    <div className="border-b border-gray-200 px-4 py-3">
                        <h3 className="text-base font-semibold text-gray-900">
                            Document Checklist ({stats.completed_checklists}/{stats.total_documents})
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
                                    onClick={() => toggleStage(stage.id)}
                                    className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                >
                                    <ChevronDown
                                        className={`h-4 w-4 text-gray-500 transition-transform ${stage.isExpanded ? '' : '-rotate-90'
                                            }`}
                                    />
                                    <span className="flex-1 text-sm">
                                        {stage.title}
                                    </span>
                                </button>

                                {/* Nested Checklists */}
                                {stage.isExpanded && stage.checklists.length > 0 && (
                                    <div className="mt-1 ml-6 space-y-2">
                                        {stage.checklists.map((checklist) => (
                                            <div
                                                key={checklist.id}
                                                className="flex items-center justify-between rounded px-2 py-1.5 hover:bg-gray-50"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className={`flex h-5 w-5 items-center justify-center rounded ${checklist.completed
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
                                                    {checklist.document_id && (

                                                        <a href={`/documents/${checklist.document_id}/download`}
                                                            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                                        >
                                                            <Download className="h-3.5 w-3.5" />
                                                        </a>
                                                    )}
                                                    <label className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 cursor-pointer">
                                                        <Edit2 className="h-3.5 w-3.5" />
                                                        <input
                                                            type="file"
                                                            className="hidden"
                                                            onChange={(e) => handleFileUpload(e, stage.id, checklist.name)}
                                                        />
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                        <label className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer">
                                            <Plus className="h-4 w-4" />
                                            Add New Checklist
                                            <input
                                                type="file"
                                                className="hidden"
                                                onChange={(e) => handleFileUpload(e, stage.id)}
                                            />
                                        </label>
                                    </div>
                                )}

                                {/* Add New Checklist for empty stages */}
                                {stage.isExpanded && stage.checklists.length === 0 && (
                                    <div className="mt-1 ml-6">
                                        <label className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer">
                                            <Plus className="h-4 w-4" />
                                            Add New Checklist
                                            <input
                                                type="file"
                                                className="hidden"
                                                onChange={(e) => handleFileUpload(e, stage.id)}
                                            />
                                        </label>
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
                                checked={selectedDocuments.length === paginatedDocuments.length && paginatedDocuments.length > 0}
                                onChange={toggleSelectAll}
                                className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm text-gray-600">
                                Select all
                            </span>
                        </div>
                        <button
                            onClick={handleDownloadAll}
                            disabled={selectedDocuments.length === 0}
                            className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Download className="h-4 w-4" />
                            download all ({selectedDocuments.length})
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
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-gray-500">
                                                Added by
                                            </span>
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-gray-500">
                                                Added on
                                            </span>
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
                                {paginatedDocuments.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                            No documents uploaded yet
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedDocuments.map((doc) => {
                                        const fileIcon = getFileIcon(doc.type);
                                        return (
                                            <tr key={doc.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedDocuments.includes(doc.id)}
                                                            onChange={() => toggleDocumentSelection(doc.id)}
                                                            className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                                        />
                                                        <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded ${fileIcon.bg}`}>
                                                            <svg width="20" height="24" viewBox="0 0 20 24" fill="none">
                                                                <rect width="20" height="24" rx="2" fill={fileIcon.color} />
                                                                <path d="M12.5 0L20 7.5H15C13.6193 7.5 12.5 6.38071 12.5 5V0Z" fill={fileIcon.color} fillOpacity="0.5" />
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
                                                        <div className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(doc.addedBy.name)} text-xs font-medium text-white`}>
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
                                                        <button
                                                            onClick={() => handleDeleteDocument(doc.id)}
                                                            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>

                                                        <a href={doc.download_url}
                                                            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                                        >
                                                            <Download className="h-4 w-4" />
                                                        </a>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                                className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Previous
                            </button>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`rounded-lg px-3 py-2 text-sm font-medium ${currentPage === page
                                            ? 'bg-purple-600 text-white'
                                            : 'text-gray-700 hover:bg-gray-50'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}
                                {totalPages > 5 && <span className="px-2 text-sm text-gray-500">...</span>}
                                {totalPages > 5 && (
                                    <button
                                        onClick={() => setCurrentPage(totalPages)}
                                        className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        {totalPages}
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                                className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            </div >
        </div >
    );
}