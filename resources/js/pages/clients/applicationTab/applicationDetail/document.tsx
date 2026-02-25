import { ChevronDown, Download, Edit2, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useConfirmation } from '@/contexts/ConfirmationContext';
import { useNotification } from '@/contexts/NotificationContext';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, SortDirection} from '@/components/ui/table';
import Pagination from '@/components/ui/pagination';
import { IconAssets } from '@/components/icon-assets';
import { Avatar, AvatarFallback } from '@radix-ui/react-avatar';
import { AppTooltip } from '@/components/ui/app-tooltip';
import { Skeleton } from '@mui/material';
import { Stack } from '@mui/material';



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
    const { confirm: confirmAction } = useConfirmation();
    const { showNotification } = useNotification();
    const [stages, setStages] = useState<Stage[]>([]);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);
    const [stats, setStats] = useState({ total_documents: 0, completed_checklists: 0 });
    const [currentPage, setCurrentPage] = useState(1);
    const [sortConfig, setSortConfig] = useState<{ column: string; direction: SortDirection }>({ 
        column: 'filename', 
        direction: 'asc' 
    });
    const [itemsPerPage, setItemsPerPage] = useState(10);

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
            showNotification('success', 'Document uploaded successfully');
        } catch (error) {
            console.error('Error uploading document:', error);
            showNotification('error', 'Failed to upload document');
        }
    };

    const handleDeleteDocument = async (documentId: string) => {
        confirmAction({
            title: 'Delete Document',
            description: 'Are you sure you want to delete this document? This action cannot be undone.',
            confirmText: 'Delete',
            variant: 'destructive',
            onConfirm: async () => {
                try {
                    await axios.delete(`/client-applications/${applicationId}/documents/${documentId}`);
                    fetchDocuments();
                    showNotification('success', 'Document deleted successfully');
                } catch (error) {
                    console.error('Error deleting document:', error);
                    showNotification('error', 'Failed to delete document');
                }
            }
        });
    };

    const handleDownloadAll = async () => {
        if (selectedDocuments.length === 0) {
            showNotification('error', 'Please select documents to download');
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
            showNotification('error', 'Failed to download documents');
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

    const handleSort = (column: string) => {
        setSortConfig(prev => ({
            column,
            direction: prev.column === column && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const sortedDocuments = [...documents].sort((a, b) => {
        if (!sortConfig.column || !sortConfig.direction) return 0;

        const { column, direction } = sortConfig;
        let valA: any, valB: any;

        if (column === 'addedBy') {
            valA = a.addedBy.name.toLowerCase();
            valB = b.addedBy.name.toLowerCase();
        } else {
            valA = (a as any)[column]?.toString().toLowerCase() || '';
            valB = (b as any)[column]?.toString().toLowerCase() || '';
        }

        if (valA < valB) return direction === 'asc' ? -1 : 1;
        if (valA > valB) return direction === 'asc' ? 1 : -1;
        return 0;
    });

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
    const totalPages = Math.ceil(sortedDocuments.length / itemsPerPage);
    const paginatedDocuments = sortedDocuments.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    if (loading) {
        return (
            <div className="flex gap-4 h-full p-6">
                <Stack spacing={2}>
                    <Skeleton width={200} height={40} />
                    <Skeleton width={200} height={40} />
                    <Skeleton variant='rounded' width={200} height={200} />
                </Stack>
                <Stack spacing={2} className='w-full'>
                    <Skeleton height={40} />
                    <Skeleton height={40} />
                    <Skeleton height={40} />
                    <Skeleton height={40} />
                    <Skeleton height={40} />
                    <Skeleton height={40} />
                </Stack>
            </div>
        );
    }

    return (
        <div className="flex gap-6 p-6">
            {/* Left Sidebar - Checklist */}
            <div className="w-72 shrink-0">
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
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-crm-grey-light-input border-b border-crm-stroke-light text-nowrap">
                                    <TableHead sortable sortDirection={sortConfig.column === 'filename' ? sortConfig.direction : null} onSort={() => handleSort('filename')} className="font-semibold text-xs py-3"> Filename</TableHead>
                                    <TableHead sortable sortDirection={sortConfig.column === 'stage' ? sortConfig.direction : null} onSort={() => handleSort('stage')} className="font-semibold text-xs text-center border-l border-crm-stroke-light py-3 px-6"> Stage</TableHead>
                                    <TableHead sortable sortDirection={sortConfig.column === 'addedBy' ? sortConfig.direction : null} onSort={() => handleSort('addedBy')} className="font-semibold text-xs text-center border-l border-crm-stroke-light py-3 px-6">Added by</TableHead>
                                    <TableHead sortable sortDirection={sortConfig.column === 'addedOn' ? sortConfig.direction : null} onSort={() => handleSort('addedOn')} className="font-semibold text-xs text-center border-l border-crm-stroke-light py-3 px-6">Added on</TableHead>
                                    <TableHead className="font-semibold text-xs text-center border-l border-crm-stroke-light py-3 px-6">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paginatedDocuments.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="py-12 text-center text-gray-500">
                                            No documents uploaded yet
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedDocuments.map((doc) => {
                                        const fileIcon = getFileIcon(doc.type);
                                        return (
                                            <TableRow key={doc.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedDocuments.includes(doc.id)}
                                                            onChange={() => toggleDocumentSelection(doc.id)}
                                                            className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                                        />
                                                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded`}>
                                                            <IconAssets 
                                                                name={(() => {
                                                                    const ext = doc.filename.split('.').pop()?.toLowerCase();
                                                                    if (ext === 'pdf') return 'pdf_primary';
                                                                    if (ext === 'doc') return 'doc_primary';
                                                                    if (ext === 'docx') return 'docx_primary';
                                                                    if (ext === 'xls' || ext === 'xlsx') return 'xls_primary';
                                                                    return 'pdf_primary';
                                                                })()} 
                                                                className="h-8 w-8"
                                                            />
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
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-sm text-gray-700">
                                                        {doc.stage}
                                                    </span>
                                                </TableCell>
                                                <TableCell >
                                                    <div className="flex items-center justify-left gap-2">
                                                        <Avatar className="items-center justify-center bg-crm-blue-normal/20 text-crm-blue-normal px-3 py-2 rounded-full">
                                                            <AvatarFallback>{doc.addedBy.name.charAt(0)}</AvatarFallback>
                                                        </Avatar>
                                                        <span className="text-sm text-gray-900">
                                                            {doc.addedBy.name}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell >
                                                    <span className="text-sm text-gray-700">
                                                        {doc.addedOn}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="border-l border-crm-stroke-light">
                                                    <div className="flex items-center justify-center gap-1">
                                                         <AppTooltip message="Delete Document">
                                                            <button
                                                                onClick={() => handleDeleteDocument(doc.id)}
                                                                className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600">
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </AppTooltip>
                                                        
                                                        <AppTooltip message="Download Document">
                                                            <a href={doc.download_url}
                                                                className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                                <Download className="h-4 w-4" />
                                                            </a>
                                                        </AppTooltip>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 0 && (
                        <Pagination 
                            currentPage={currentPage}
                            totalPages={totalPages}
                            itemsPerPage={itemsPerPage}
                            onPageChange={setCurrentPage}
                            onItemsPerPageChange={(newVal) => {
                                setItemsPerPage(newVal);
                                setCurrentPage(1);
                            }}
                        />
                    )}
                </div>
            </div >
        </div >
    );
}