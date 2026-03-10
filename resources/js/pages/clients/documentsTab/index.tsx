import React from 'react';
import { Search, Plus, Eye, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import Pagination from '@/components/ui/pagination';
import { formatUTCDate } from '@/lib/utils/date';
import { IconAssets } from '@/components/icon-assets';
import { useConfirmation } from '@/contexts/ConfirmationContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Document {
    id: string;
    document_name: string;
    file: string;
    uploaded_by: string;
    created_at: string;
    updated_at: string;
}

interface DocumentsTabProps {
    documents: Document[];
    onAddDocument?: () => void;
    onEditDocument?: (document: Document) => void;
    onDeleteDocument?: (documentId: string) => void;
    onViewDocument?: (document: Document) => void;
}   

export default function DocumentsTab({ 
    documents = [],
    onAddDocument,
    onEditDocument,
    onDeleteDocument,
    onViewDocument,
}: DocumentsTabProps) {

    // ── Sort state ────────────────────────────────────────────────────────────
    const [sortColumn, setSortColumn] = React.useState<string | null>(null);
    const [sortDir, setSortDir] = React.useState<SortDirection>(null);

    const { confirm } = useConfirmation();

    const handleDeleteClick = async (doc: Document) => {
        const yes = await confirm(
            'Delete Document',
            `Are you sure you want to delete "${doc.document_name}"? This action cannot be undone.`
        );
        
        if (yes && onDeleteDocument) {
            onDeleteDocument(doc.id);
        }
    };

    const handleSort = (col: string) => {
        if (sortColumn !== col) {
            setSortColumn(col);
            setSortDir('asc');
        } else if (sortDir === 'asc') {
            setSortDir('desc');
        } else {
            setSortDir(null);
            setSortColumn(null);
        }
    };

    const getSortDir = (col: string): SortDirection =>
        sortColumn === col ? sortDir : null;


    // Pagination
    const [currentPage, setCurrentPage] = React.useState(1);
    const [itemsPerPage, setItemsPerPage] = React.useState(10);
    const [searchQuery, setSearchQuery] = React.useState('');

    const filteredAndSortedDocs = React.useMemo(() => {
        let result = [...documents];

        // Search
        if (searchQuery) {
            result = result.filter((doc) =>
                doc.document_name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Sort
        if (sortColumn && sortDir) {
            result.sort((a: any, b: any) => {
                const valA = a[sortColumn] || '';
                const valB = b[sortColumn] || '';
                if (valA < valB) return sortDir === 'asc' ? -1 : 1;
                if (valA > valB) return sortDir === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [documents, searchQuery, sortColumn, sortDir]);

    const totalPages = Math.max(1, Math.ceil(filteredAndSortedDocs.length / itemsPerPage));
    
    // Ensure current page is within bounds
    React.useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage]);

    const displayedDocuments = React.useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredAndSortedDocs.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredAndSortedDocs, currentPage, itemsPerPage]);

    const handleItemsPerPageChange = (newItems: number) => {
        setItemsPerPage(newItems);
        setCurrentPage(1);
    };

    return (
        <div className="flex flex-col h-full px-6">
            {/* Header / Filter style like application.tsx */}
            <div className="flex justify-between items-center py-4">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                            placeholder="Search Document"
                            className="pl-10 w-64"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                </div>

                <Button className="gap-2" onClick={() => onAddDocument?.()}>
                    <Plus className="h-4 w-4" />
                    Add Document
                </Button>
            </div>

            {/* Table wrapper and layout like application.tsx */}
            <div className="rounded-xl border bg-white shadow-sm overflow-hidden mb-6">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-12">
                                <Checkbox />
                            </TableHead>
                            <TableHead sortable sortDirection={getSortDir('document_name')} onSort={() => handleSort('document_name')}> Document Name </TableHead>
                            <TableHead sortable sortDirection={getSortDir('uploaded_by')} onSort={() => handleSort('uploaded_by')}> Uploaded by </TableHead>
                            <TableHead sortable sortDirection={getSortDir('created_at')} onSort={() => handleSort('created_at')}> Date Added </TableHead>
                            <TableHead className="w-12 text-center">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {displayedDocuments.length > 0 ? (
                            displayedDocuments.map((document) => (
                                <TableRow key={document.id} className="hover:bg-gray-50">
                                    <TableCell>
                                        <Checkbox />
                                    </TableCell>
                                    <TableCell>
                                        <div className='flex items-center gap-2 max-w-lg truncate font-medium text-crm-grey-h1'>
                                            <IconAssets 
                                                name={(() => {
                                                    const ext = document.document_name.split('.').pop()?.toLowerCase();
                                                    if (ext === 'pdf') return 'pdf_primary';
                                                    if (ext === 'doc') return 'doc_primary';
                                                    if (ext === 'docx') return 'docx_primary';
                                                    if (ext === 'xls' || ext === 'xlsx') return 'xls_primary';
                                                    return 'pdf_primary';
                                                })()} 
                                                className="h-8 w-8" 
                                            />
                                            {document.document_name}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs text-crm-grey-h1">
                                        <div className="flex items-center gap-2">
                                            <Avatar>
                                                <AvatarImage src={document.uploaded_by} />
                                                <AvatarFallback>{document.uploaded_by.charAt(0).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            {document.uploaded_by}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs text-crm-grey-h1">
                                        {formatUTCDate(document.created_at)}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem 
                                                    onClick={() => document.file ? window.open(document.file, '_blank') : onViewDocument?.(document)}
                                                    className="cursor-pointer">
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View
                                                </DropdownMenuItem>
                                                <DropdownMenuItem 
                                                    onClick={() => handleDeleteClick(document)}
                                                    className="cursor-pointer text-crm-danger-500 focus:text-crm-danger-500">
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="h-20 text-center text-gray-500">
                                    No documents found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                    onItemsPerPageChange={handleItemsPerPageChange}
                />
            </div>
        </div>
    );
}

