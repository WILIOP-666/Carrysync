import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpDown,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Edit,
    Eye,
    Filter,
    Mail,
    MoreHorizontal,
    Plus,
    Search,
    Trash2,
    UserCog,
} from 'lucide-react';
import React from 'react';
import AddProspectModal from '@/components/client/addProspectModal';
import EditProspectModal from '@/components/client/editProspectModal';

interface Client {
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
        company: string;
        avatar?: string;
    };
    followers: {
        count: number;
        avatars: string[];
    };
    status: {
        colors: string[];
        count: number;
    };
    application: number;
    lastUpdated: string;
    avatar?: string;
    applications?: Application[];
}

interface Application {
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

interface Assignee {
    id: number;
    name: string;
    email: string;
}

interface Branch {
    id: number;
    name: string;
}

interface Props {
    clients: Client[];
    assignees: Assignee[];
    branches: Branch[];
}

export default function ClientIndexPage({ clients, assignees, branches }: Props) {
    const [expandedClientId, setExpandedClientId] = React.useState<
        string | null
    >(null);
    const [isProspectModalOpen, setIsProspectModalOpen] = React.useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
    const [selectedClient, setSelectedClient] = React.useState<Client | null>(null);

    React.useEffect(() => {
        console.log('📋 Assignees received in index page:', assignees);
        console.log('📋 Assignees count:', assignees?.length);
    }, [assignees]);

    const toggleClientExpansion = (clientId: string) => {
        setExpandedClientId(expandedClientId === clientId ? null : clientId);
    };

    const handleDelete = (clientId: string, clientName: string) => {
        if (confirm(`Are you sure you want to delete ${clientName}?`)) {
            router.delete(`/clients/${clientId}`, {
                onSuccess: () => {
                    console.log('Client deleted successfully');
                },
                onError: (errors) => {
                    console.error('Error deleting client:', errors);
                },
            });
        }
    };

    const handleEdit = (client: Client) => {
        setSelectedClient(client);
        setIsEditModalOpen(true);
    };

    const handleView = (clientId: string) => {
        router.visit(`/clients/${clientId}/detail`);
    };

    const getStatusBadgeColor = (status: string) => {
        const statusLower = status.toLowerCase();
        if (statusLower.includes('completed'))
            return 'bg-green-100 text-green-700';
        if (statusLower.includes('progress'))
            return 'bg-blue-100 text-blue-700';
        if (statusLower.includes('halt')) return 'bg-red-100 text-red-700';
        if (statusLower.includes('pending'))
            return 'bg-yellow-100 text-yellow-700';
        return 'bg-gray-100 text-gray-700';
    };

    return (
        <AppLayout breadcrumbs={[]}>
            <Head title="Clients" />

            {/* Header Section */}
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M13.5 4.50004C13.5 6.52508 11.8584 8.16671 9.83333 8.16671C7.80829 8.16671 6.16667 6.52508 6.16667 4.50004C6.16667 2.475 7.80829 0.833374 9.83333 0.833374C11.8584 0.833374 13.5 2.475 13.5 4.50004Z"
                                fill="#6363AE"
                            />
                            <path
                                d="M13.205 11.3776C12.7714 11.3828 12.3672 11.3987 12.0149 11.446C11.4256 11.5253 10.7806 11.7146 10.2476 12.2476C9.71461 12.7806 9.52524 13.4256 9.44601 14.0149C9.37481 14.5445 9.3749 15.1916 9.37501 15.8796V16.0372C9.3749 16.7252 9.37481 17.3722 9.44601 17.9018C9.5016 18.3153 9.61144 18.7563 9.85617 19.1667L9.83333 19.1667C2.5 19.1667 2.5 17.3199 2.5 15.0417C2.5 12.7635 5.78325 10.9167 9.83333 10.9167C11.049 10.9167 12.1956 11.0831 13.205 11.3776Z"
                                fill="#6363AE"
                            />
                            <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M11.2199 18.6969C11.6897 19.1667 12.4459 19.1667 13.9583 19.1667C15.4708 19.1667 16.227 19.1667 16.6968 18.6969C17.1667 18.227 17.1667 17.4708 17.1667 15.9584C17.1667 14.446 17.1667 13.6897 16.6968 13.2199C16.227 12.75 15.4708 12.75 13.9583 12.75C12.4459 12.75 11.6897 12.75 11.2199 13.2199C10.75 13.6897 10.75 14.446 10.75 15.9584C10.75 17.4708 10.75 18.227 11.2199 18.6969ZM15.7624 14.5108C15.9712 14.7196 15.9712 15.0582 15.7624 15.267L13.6235 17.4059C13.4147 17.6147 13.0761 17.6147 12.8673 17.4059L12.1543 16.693C11.9455 16.4841 11.9455 16.1456 12.1543 15.9367C12.3631 15.7279 12.7017 15.7279 12.9105 15.9367L13.2454 16.2716L15.0062 14.5108C15.215 14.302 15.5535 14.302 15.7624 14.5108Z"
                                fill="#6363AE"
                            />
                        </svg>
                        <h1 className="text-sm font-medium text-gray-700">
                            Clients
                        </h1>
                    </div>

                    <div className="flex items-center gap-2">
                        <Select defaultValue="kathmandu">
                            <SelectTrigger className="h-8 w-40 border-gray-300 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="kathmandu">
                                    Branch: Kathmandu
                                </SelectItem>
                                <SelectItem value="pokhara">
                                    Branch: Pokhara
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <Select>
                            <SelectTrigger className="h-8 w-28 border-gray-300 text-xs">
                                <SelectValue placeholder="Date" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="today">Today</SelectItem>
                                <SelectItem value="week">This Week</SelectItem>
                                <SelectItem value="month">
                                    This Month
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <button className="text-gray-400 hover:text-gray-600">
                            <MoreHorizontal className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center gap-2 px-4 py-3">
                    <div className="relative max-w-xs flex-1">
                        <Search className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                        <Input
                            placeholder="Search Particular"
                            className="h-8 border-gray-300 pl-8 text-xs"
                        />
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 border-gray-300 text-xs text-gray-700"
                    >
                        <Filter className="h-3 w-3" />
                        Saved Filters
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 border-gray-300 text-xs text-gray-700"
                    >
                        <Plus className="h-3 w-3" />
                        Add New Filters
                        <ChevronDown className="h-3 w-3" />
                    </Button>
                </div>
            </div>

            {/* Main Content */}
            <div className="bg-gray-50 px-4 py-4">
                {/* Prospects Button and Tabs */}
                <div className="flex items-center justify-between px-6 py-4">
                    <AddProspectModal
                        open={isProspectModalOpen}
                        onOpenChange={setIsProspectModalOpen}
                        assignees={assignees}
                        branches={branches}
                    />

                    <div className="flex items-center gap-6">
                        <span className="text-sm text-gray-600">
                            Prospects(18)
                        </span>
                        <span className="border-b-2 border-green-600 pb-1 text-sm font-medium text-green-600">
                            Clients(10)
                        </span>
                        <span className="text-sm text-gray-600">
                            Archived(0)
                        </span>
                    </div>
                </div>

                {/* Table Container - FIXED: Removed fixed min-width and made responsive */}
                <div className="w-full overflow-hidden">
                    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                        <Table className="w-full text-xs">
                            <TableHeader>
                                <TableRow className="border-b border-gray-200 bg-gray-50">
                                    <TableHead className="w-12 px-3 py-2.5">
                                        <Checkbox />
                                    </TableHead>
                                    <TableHead className="min-w-[200px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Name{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[180px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Email{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[140px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Added from{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[140px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Tags{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[120px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Internal ID{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[120px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Client ID{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[130px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Phone no{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[120px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Client Portal{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[160px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Assignee{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[120px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Followers{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[100px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Status{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[100px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Application{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[130px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Last Updated{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="min-w-[130px] px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            Added from{' '}
                                            <ArrowUpDown className="h-3 w-3" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-16 px-3 py-2.5"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {clients.map((client) => (
                                    <React.Fragment key={client.id}>
                                        <TableRow
                                            className="cursor-pointer border-b border-gray-200 hover:bg-gray-50"
                                            onClick={() =>
                                                toggleClientExpansion(client.id)
                                            }
                                        >
                                            <TableCell className="px-3 py-2.5">
                                                <Checkbox
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5">
                                                <div className="flex items-center gap-2">
                                                    {client.applications &&
                                                        client.applications
                                                            .length > 0 && (
                                                            <ChevronDown
                                                                className={`h-3 w-3 flex-shrink-0 text-gray-400 transition-transform ${expandedClientId ===
                                                                    client.id
                                                                    ? 'rotate-180'
                                                                    : ''
                                                                    }`}
                                                            />
                                                        )}
                                                    <Avatar className="h-7 w-7 flex-shrink-0">
                                                        <AvatarImage
                                                            src={client.avatar}
                                                        />
                                                        <AvatarFallback className="bg-orange-100 text-[10px] text-orange-600">
                                                            {client.name
                                                                .split(' ')
                                                                .map(
                                                                    (n) => n[0],
                                                                )
                                                                .join('')}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <Link
                                                        href={`/clients/${client.id}/detail`}
                                                        className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    >
                                                        {client.name}
                                                    </Link>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5">
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-3 w-3 flex-shrink-0 text-gray-400" />
                                                    <span className="truncate text-blue-600">
                                                        {client.email}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5 text-gray-900">
                                                {client.addedFrom}
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5">
                                                <div className="flex items-center gap-1">
                                                    {client.tags
                                                        ?.slice(0, 2)
                                                        .map((tag, index) => (
                                                            <Badge
                                                                key={index}
                                                                variant="secondary"
                                                                className="bg-gray-100 text-[10px] text-gray-700"
                                                            >
                                                                {tag} ×
                                                            </Badge>
                                                        ))}
                                                    {client.tags?.length >
                                                        2 && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-5 px-1 text-[10px]"
                                                            >
                                                                +
                                                                {client.tags
                                                                    .length - 2}
                                                            </Button>
                                                        )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5 text-gray-900">
                                                {client.internalId}
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5 text-gray-900">
                                                {client.clientId}
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5 text-gray-900">
                                                {client.phoneNo}
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5">
                                                <Badge
                                                    variant={
                                                        client.clientPortal ===
                                                            'Deactivated'
                                                            ? 'secondary'
                                                            : 'default'
                                                    }
                                                    className={`text-[10px] ${client.clientPortal === 'Deactivated' ? 'bg-gray-100 text-gray-700' : 'bg-green-100 text-green-700'}`}
                                                >
                                                    {client.clientPortal}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5">
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-6 w-6 flex-shrink-0">
                                                        {client.assignee
                                                            .avatar && (
                                                                <AvatarImage
                                                                    src={
                                                                        client
                                                                            .assignee
                                                                            .avatar
                                                                    }
                                                                />
                                                            )}
                                                        <AvatarFallback className="bg-blue-100 text-[10px] text-blue-600">
                                                            {client.assignee.name
                                                                .split(' ')
                                                                .map(
                                                                    (n) => n[0],
                                                                )
                                                                .join('')}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex min-w-0 flex-col">
                                                        <span className="truncate text-[10px] font-medium">
                                                            {
                                                                client.assignee
                                                                    .name
                                                            }
                                                        </span>
                                                        <span className="truncate text-[9px] text-gray-500">
                                                            {
                                                                client.assignee
                                                                    .company
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5">
                                                <div className="flex items-center gap-1">
                                                    <div className="flex -space-x-1">
                                                        {[
                                                            ...Array(
                                                                Math.min(
                                                                    3,
                                                                    client
                                                                        .followers
                                                                        .count,
                                                                ),
                                                            ),
                                                        ].map((_, i) => (
                                                            <Avatar
                                                                key={i}
                                                                className="h-5 w-5 border-2 border-white"
                                                            >
                                                                <AvatarFallback className="bg-blue-100 text-[9px] text-blue-600">
                                                                    {String.fromCharCode(
                                                                        65 + i,
                                                                    )}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                        ))}
                                                    </div>
                                                    {client.followers.count >
                                                        3 && (
                                                            <span className="text-[10px] text-gray-500">
                                                                +
                                                                {client.followers
                                                                    .count - 3}
                                                            </span>
                                                        )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5">
                                                <div className="flex items-center gap-1">
                                                    {client.status.colors.map(
                                                        (color, index) => (
                                                            <div
                                                                key={index}
                                                                className={`h-2 w-2 flex-shrink-0 rounded-full ${color ===
                                                                    'green'
                                                                    ? 'bg-green-500'
                                                                    : color ===
                                                                        'orange'
                                                                        ? 'bg-orange-500'
                                                                        : color ===
                                                                            'red'
                                                                            ? 'bg-red-500'
                                                                            : color ===
                                                                                'yellow'
                                                                                ? 'bg-yellow-500'
                                                                                : 'bg-gray-500'
                                                                    }`}
                                                            />
                                                        ),
                                                    )}
                                                    <span className="ml-1 text-xs text-gray-900">
                                                        {client.status.count}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5 text-gray-900">
                                                {client.application}
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5 text-gray-900">
                                                {client.lastUpdated}
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5 text-gray-900">
                                                {client.addedFrom}
                                            </TableCell>
                                            <TableCell className="px-3 py-2.5">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-6 w-6"
                                                        >
                                                            <MoreHorizontal className="h-3 w-3" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48">
                                                        <DropdownMenuItem
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleView(client.id);
                                                            }}
                                                        >
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEdit(client);
                                                            }}
                                                        >
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit Client
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                // Add manage assignee functionality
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
                                                                handleDelete(client.id, client.name);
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
                                        {expandedClientId === client.id &&
                                            client.applications &&
                                            client.applications.length > 0 && (
                                                <TableRow className="bg-gray-50">
                                                    <TableCell
                                                        colSpan={16}
                                                        className="px-3 py-2.5"
                                                    >
                                                        <div className="px-2 py-2">
                                                            <div className="rounded-lg border border-gray-200 bg-white">
                                                                <div className="grid grid-cols-8 gap-3 border-b bg-gray-50 px-3 py-2 text-[10px] font-medium text-gray-600">
                                                                    <div>
                                                                        Application
                                                                        Name
                                                                    </div>
                                                                    <div>
                                                                        Workflow
                                                                    </div>
                                                                    <div>
                                                                        Current
                                                                        State
                                                                    </div>
                                                                    <div>
                                                                        Sales
                                                                        Forecast
                                                                    </div>
                                                                    <div>
                                                                        Status
                                                                    </div>
                                                                    <div>
                                                                        Date
                                                                    </div>
                                                                    <div>
                                                                        Last
                                                                        Updated
                                                                    </div>
                                                                    <div></div>
                                                                </div>

                                                                {client.applications.map(
                                                                    (app) => (
                                                                        <div
                                                                            key={
                                                                                app.id
                                                                            }
                                                                            className="grid grid-cols-8 gap-3 border-b px-3 py-2 text-xs last:border-b-0"
                                                                        >
                                                                            <div className="break-words text-gray-900">
                                                                                {
                                                                                    app.name
                                                                                }
                                                                            </div>
                                                                            <div className="text-gray-900">
                                                                                {
                                                                                    app.workflow
                                                                                }
                                                                            </div>
                                                                            <div className="text-gray-900">
                                                                                {
                                                                                    app.currentState
                                                                                }
                                                                            </div>
                                                                            <div className="text-gray-900">
                                                                                {
                                                                                    app.salesForecast
                                                                                }
                                                                            </div>
                                                                            <div>
                                                                                <Badge
                                                                                    className={`text-[10px] ${getStatusBadgeColor(app.status)}`}
                                                                                >
                                                                                    {
                                                                                        app.status
                                                                                    }
                                                                                </Badge>
                                                                            </div>
                                                                            <div className="text-gray-900">
                                                                                {
                                                                                    app.startedDate
                                                                                }
                                                                            </div>
                                                                            <div className="text-gray-900">
                                                                                {
                                                                                    app.lastUpdated
                                                                                }
                                                                            </div>
                                                                            <div>
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="icon"
                                                                                    className="h-5 w-5"
                                                                                >
                                                                                    <MoreHorizontal className="h-3 w-3" />
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    ),
                                                                )}

                                                                <div className="px-3 py-2 text-xs text-gray-500">
                                                                    Add
                                                                    application
                                                                    name
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                    </React.Fragment>
                                ))}

                                <TableRow>
                                    <TableCell
                                        colSpan={16}
                                        className="px-3 py-2.5"
                                    >
                                        <span className="text-xs text-gray-500">
                                            Add Details
                                        </span>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </div>

                {/* Pagination */}
                <div className="mt-4 flex flex-col gap-3 border-t border-gray-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-full gap-1.5 text-xs sm:w-auto"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Previous
                    </Button>

                    <div className="flex flex-wrap justify-center gap-1">
                        <button className="h-8 w-8 rounded-lg bg-primary text-xs font-medium text-white">
                            1
                        </button>
                        <button className="h-8 w-8 rounded-lg bg-gray-100 text-xs font-medium text-gray-900 hover:bg-gray-200">
                            2
                        </button>
                        <button className="h-8 w-8 rounded-lg bg-gray-100 text-xs font-medium text-gray-900 hover:bg-gray-200">
                            3
                        </button>
                        <span className="flex items-center px-1 text-xs text-gray-500">
                            ...
                        </span>
                        <button className="h-8 w-8 rounded-lg bg-gray-100 text-xs font-medium text-gray-900 hover:bg-gray-200">
                            8
                        </button>
                        <button className="h-8 w-8 rounded-lg bg-gray-100 text-xs font-medium text-gray-900 hover:bg-gray-200">
                            9
                        </button>
                        <button className="h-8 w-8 rounded-lg bg-gray-100 text-xs font-medium text-gray-900 hover:bg-gray-200">
                            10
                        </button>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-full gap-1.5 text-xs sm:w-auto"
                    >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                </div>
            </div>

            {/* Edit Prospect Modal */}
            <EditProspectModal
                open={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                client={selectedClient}
                assignees={assignees}
                branches={branches}
            />
        </AppLayout>
    );
}