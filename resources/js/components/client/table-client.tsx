import React, { useMemo, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ChevronDown, Edit, Eye, Mail, MoreHorizontal, Trash2, UserCog } from 'lucide-react';
import { Link } from '@inertiajs/react';
import type { SortDirection } from '@/components/ui/table';
import Pagination from '../ui/pagination';
import { formatUTCDate } from '@/lib/utils/date';
import { AppTooltip } from '@/components/ui/app-tooltip';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';

export interface Application {
    id: string;
    name: string;
    workflow: string;
    currentState: string;
    product?: string;
    partner?: string;
    partnerSubtext?: string;
    salesForecast: string;
    status: string;
    startedDate: string;
    lastUpdated: string;
}

export interface Client {
    id: string;
    name: string;
    email: string;
    addedFrom: string;
    tags: string[];
    internalId: string;
    clientId: string;
    phoneNo: string;
    clientPortal: 'Deactivated' | 'Active';
    assignee: {
        name: string;
        email: string;
        avatar?: string;
    };
    followers: {
        count: number;
        avatars: string[];
    };
    status: {
        colors: string[];
        count: number;
        summary?: {
            color: string;
            count: number;
            label: string;
        }[];
    };
    application: number;
    lastUpdated: string;
    avatar?: string;
    applications?: Application[];
}

interface TableClientProps {
    clients: Client[];
    searchQuery?: string;
    onView: (id: string) => void;
    onEdit: (client: Client) => void;
    onDelete: (id: string, name: string) => void;
}


export default function TableClient({
    clients,
    searchQuery = '',
    onView,
    onEdit,
    onDelete
}: TableClientProps) {
    const [expandedClientId, setExpandedClientId] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [sortColumn, setSortColumn] = useState<string | null>(null);
    const [sortDir, setSortDir] = useState<SortDirection>(null);
    const [appSortColumn, setAppSortColumn] = useState<string | null>(null);
    const [appSortDir, setAppSortDir] = useState<SortDirection>(null);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

    const handleItemsPerPageChange = (count: number) => {
        setItemsPerPage(count);
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [itemsPerPage]);
    const toggleClientExpansion = (clientId: string) => {
        setExpandedClientId(expandedClientId === clientId ? null : clientId);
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

    const getSortDir = (col: string): SortDirection => (sortColumn === col ? sortDir : null);

    const handleAppSort = (col: string) => {
        if (appSortColumn !== col) {
            setAppSortColumn(col);
            setAppSortDir('asc');
        } else if (appSortDir === 'asc') {
            setAppSortDir('desc');
        } else {
            setAppSortDir(null);
            setAppSortColumn(null);
        }
    };

    const getAppSortDir = (col: string): SortDirection => (appSortColumn === col ? appSortDir : null);

    const handleDeleteConfirm = () => {
        if (!deleteTarget) return;
        onDelete(deleteTarget.id, deleteTarget.name);
        setDeleteTarget(null);
    };

    const filteredAndSorted = useMemo(() => {
        let result = [...clients];

        // Search filter
        const q = searchQuery.trim().toLowerCase();
        if (q) {
            result = result.filter(c =>
                c.name.toLowerCase().includes(q) ||
                c.email.toLowerCase().includes(q) ||
                c.internalId.toLowerCase().includes(q)
            );
        }

        // Sorting
        if (sortColumn && sortDir) {
            result.sort((a, b) => {
                const aVal = String(a[sortColumn as keyof Client] ?? '');
                const bVal = String(b[sortColumn as keyof Client] ?? '');
                const cmp = aVal.localeCompare(bVal);
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }
        return result;
    }, [clients, sortColumn, sortDir, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / itemsPerPage));
    const pagedClients = filteredAndSorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>
                            <Checkbox />
                        </TableHead>
                        <TableHead sortable sortDirection={getSortDir('name')} onSort={() => handleSort('name')}> Name </TableHead>
                        <TableHead sortable sortDirection={getSortDir('email')} onSort={() => handleSort('email')}> Email </TableHead>
                        <TableHead sortable sortDirection={getSortDir('addedFrom')} onSort={() => handleSort('addedFrom')}> Added from </TableHead>
                        <TableHead> Tags </TableHead>
                        <TableHead sortable sortDirection={getSortDir('internalId')} onSort={() => handleSort('internalId')}> Internal ID </TableHead>
                        <TableHead sortable sortDirection={getSortDir('clientId')} onSort={() => handleSort('clientId')}> Client ID </TableHead>
                        <TableHead sortable sortDirection={getSortDir('phoneNo')} onSort={() => handleSort('phoneNo')}> Phone no </TableHead>
                        <TableHead sortable sortDirection={getSortDir('clientPortal')} onSort={() => handleSort('clientPortal')}> Client Portal </TableHead>
                        <TableHead> Assignee </TableHead>
                        <TableHead> Followers </TableHead>
                        <TableHead> Status </TableHead>
                        <TableHead sortable sortDirection={getSortDir('application')} onSort={() => handleSort('application')}> Application </TableHead>
                        <TableHead className="w-12 text-center">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {pagedClients.map((client) => (
                        <React.Fragment key={client.id}>
                            <TableRow className="cursor-pointer border-b border-gray-200 hover:bg-gray-50" onClick={() => toggleClientExpansion(client.id)}>
                                <TableCell>
                                    <Checkbox onClick={(e) => e.stopPropagation()} />
                                </TableCell>
                                <TableCell className="max-w-48">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        {client.applications && client.applications.length > 0 && (
                                            <ChevronDown
                                                className={`h-3 w-3 shrink-0 text-gray-400 transition-transform ${expandedClientId === client.id ? 'rotate-180' : ''
                                                    }`}
                                            />
                                        )}
                                        <Avatar className="h-6 w-6 shrink-0">
                                            <AvatarImage src={client.avatar} />
                                            <AvatarFallback>
                                                {client.name.charAt(0).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <Link
                                            href={`/clients/${client.id}/detail`}
                                            className="truncate text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                                            onClick={(e) => e.stopPropagation()}
                                            title={client.name}
                                        >
                                            {client.name}
                                        </Link>
                                    </div>
                                </TableCell>
                                <TableCell className="max-w-40">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <Mail className="h-3 w-3 shrink-0 text-gray-400" />
                                        <span className="truncate text-blue-600" title={client.email}>
                                            {client.email}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell className="px-3 py-2.5 text-gray-900">
                                    {client.addedFrom}
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-1.5">
                                        {client.tags?.slice(0, 2).map((tag, index) => {
                                            const variants: ("info" | "success" | "warning" | "purple")[] = ["info", "success", "warning", "purple"];
                                            const variant = variants[index % variants.length];
                                            return (
                                                <Badge 
                                                    key={index} 
                                                    variant={variant}
                                                    className="px-2 py-0.5 font-medium"
                                                >
                                                    {tag}
                                                </Badge>
                                            );
                                        })}
                                        {client.tags?.length > 2 && (
                                            <Badge variant="secondary" className="px-1.5 py-0.5">
                                                +{client.tags.length - 2}
                                            </Badge>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>{client.internalId}</TableCell>
                                <TableCell>{client.clientId}</TableCell>
                                <TableCell>{client.phoneNo}</TableCell>
                                <TableCell>
                                    <Badge
                                        variant={client.clientPortal === 'Active' ? 'success' : 'secondary'}
                                        className="font-semibold">
                                        {client.clientPortal}
                                    </Badge>
                                </TableCell>
                                <TableCell className="max-w-40">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <Avatar>
                                            <AvatarFallback>
                                                {client.assignee.name.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex min-w-0 flex-col">
                                            <span className="truncate text-xs font-medium" title={client.assignee.name}>
                                                {client.assignee.name}
                                            </span>
                                            <span className="truncate text-xs text-gray-500" title={client.assignee.email}>
                                                {client.assignee.email}
                                            </span>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-1">
                                        <div className="flex -space-x-1">
                                            {[...Array(Math.min(3, client.followers.count))].map((_, i) => (
                                                <Avatar key={i} className="h-5 w-5 border-2 border-white">
                                                    <AvatarFallback className="bg-blue-100 text-[9px] text-blue-600">
                                                        {String.fromCharCode(65 + i)}
                                                    </AvatarFallback>
                                                </Avatar>
                                            ))}
                                        </div>
                                        {client.followers.count > 3 && (
                                            <span className="text-xs text-gray-500">+{client.followers.count - 3}</span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell onClick={(e) => e.stopPropagation()}>
                                    <div className="flex items-center -space-x-1.5 overflow-visible">
                                        {client.status.summary && client.status.summary.length > 0 ? (
                                            client.status.summary.map((status, index) => (
                                                <AppTooltip key={index} message={status.label}>
                                                    <div
                                                        className={cn(
                                                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white text-sm text-white shadow-sm ring-1 ring-black/5 transition-transform hover:scale-110",
                                                            status.color === 'green'
                                                                ? 'bg-[#12B76A]'
                                                                : status.color === 'orange'
                                                                ? 'bg-[#F79009]'
                                                                : status.color === 'red'
                                                                ? 'bg-[#F04438]'
                                                                : status.color === 'yellow'
                                                                ? 'bg-[#EAAA08]'
                                                                : 'bg-gray-500'
                                                        )}
                                                    >
                                                        {status.count}
                                                    </div>
                                                </AppTooltip>
                                            ))
                                        ) : (
                                            <span className="text-gray-400 text-xs">-</span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>{client.application}</TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-48">
                                            <DropdownMenuItem
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onView(client.id);
                                                }}
                                            >
                                                <Eye className="mr-2 h-4 w-4" />
                                                View Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onEdit(client);
                                                }}
                                            >
                                                <Edit className="mr-2 h-4 w-4" />
                                                Edit Client
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    console.log('Manage assignee:', client.id);
                                                }}
                                            >
                                                <UserCog className="mr-2 h-4 w-4" />
                                                Manage Assignee
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setDeleteTarget({ id: client.id, name: client.name });
                                                }}
                                                className="text-red-600 focus:text-red-600"
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Delete Client
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>

                            {/* Expanded Application Row */}
                            {expandedClientId === client.id && client.applications && client.applications.length > 0 && (
                                <TableRow>
                                    <TableCell colSpan={15} className="p-4">
                                        <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>
                                                            <Checkbox />
                                                        </TableHead>
                                                        <TableHead sortable sortDirection={getAppSortDir('name')} onSort={() => handleAppSort('name')}>
                                                            Application Name
                                                        </TableHead>
                                                        <TableHead sortable sortDirection={getAppSortDir('workflow')} onSort={() => handleAppSort('workflow')}>
                                                            Workflow
                                                        </TableHead>
                                                        <TableHead sortable sortDirection={getAppSortDir('currentState')} onSort={() => handleAppSort('currentState')}>
                                                            Current State
                                                        </TableHead>
                                                        <TableHead sortable sortDirection={getAppSortDir('salesForecast')} onSort={() => handleAppSort('salesForecast')}>
                                                            Sales Forecast
                                                        </TableHead>
                                                        <TableHead sortable sortDirection={getAppSortDir('status')} onSort={() => handleAppSort('status')}>
                                                            Status
                                                        </TableHead>
                                                        <TableHead sortable sortDirection={getAppSortDir('startedDate')} onSort={() => handleAppSort('startedDate')}>
                                                            Date
                                                        </TableHead>
                                                        <TableHead sortable sortDirection={getAppSortDir('lastUpdated')} onSort={() => handleAppSort('lastUpdated')}>
                                                            Last Updated
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {[...(client.applications || [])].sort((a, b) => {
                                                        if (!appSortColumn || !appSortDir) return 0;
                                                        const aVal = String(a[appSortColumn as keyof Application] ?? '');
                                                        const bVal = String(b[appSortColumn as keyof Application] ?? '');
                                                        const cmp = aVal.localeCompare(bVal, undefined, { numeric: true, sensitivity: 'base' });
                                                        return appSortDir === 'asc' ? cmp : -cmp;
                                                    }).map((app) => (
                                                        <TableRow key={app.id}>
                                                            <TableCell><Checkbox /></TableCell>
                                                            <TableCell> 
                                                                <a href={`/clients/${client.id}/detail?tab=Applications&app=${app.id}&appTab=activities`} className="flex flex-col items-start gap-1 overflow-hidden hover:text-crm-blue-normal">
                                                                    <span className="text-xs truncate" title={app.product}>{app.product}</span>
                                                                    <span className="text-[8px] truncate text-crm-grey-h3" title={app.partner}>{app.partner}</span>
                                                                </a>
                                                            </TableCell>
                                                            <TableCell>{app.workflow}</TableCell>
                                                            <TableCell>{app.currentState}</TableCell>
                                                            <TableCell>{app.salesForecast}</TableCell>
                                                            <TableCell
                                                                className={cn(
                                                                    'px-4 py-2 w-44 text-gray-900 ',
                                                                    app.status === 'In Progress'
                                                                        ? 'bg-purple-100'
                                                                        : app.status === 'At halt'
                                                                            ? 'bg-crm-warning-100'
                                                                            : app.status === 'Discontinued'
                                                                                ? 'bg-crm-danger-100'
                                                                                : app.status === 'Completed'
                                                                                    ? 'bg-crm-success-100'
                                                                                    : ''
                                                                )}>
                                                                {app.status}
                                                            </TableCell>
                                                            <TableCell>{formatUTCDate(app.startedDate)}</TableCell>
                                                            <TableCell>{formatUTCDate(app.lastUpdated)}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </React.Fragment>
                    ))}
                </TableBody>
            </Table>
            <Pagination totalPages={totalPages} currentPage={currentPage} onPageChange={setCurrentPage} itemsPerPage={itemsPerPage} onItemsPerPageChange={handleItemsPerPageChange} />
            <ConfirmationDialog
                open={!!deleteTarget}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
                title="Delete Client"
                description={
                    <>
                        Are you sure you want to delete{' '}
                        <span className="font-semibold text-gray-900">
                            "{deleteTarget?.name}"
                        </span>
                        ?
                        <br />
                        <span className="text-sm text-gray-500">
                            This action cannot be undone.
                        </span>
                    </>
                }
                confirmText="Delete"
                variant="destructive"
                onConfirm={handleDeleteConfirm}
            />
        </div>
    );
}
