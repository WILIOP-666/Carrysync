import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { SortDirection } from '@/components/ui/table';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useNotification } from '@/contexts/NotificationContext';
import { Check, Copy, MoreVertical,Delete, Trash2, ShieldCheck, ShieldMinus, SquarePen } from 'lucide-react';
import React from 'react';
import Pagination from '../ui/pagination';
import Edit from '@/pages/Workflow/edit';

interface EmailAccountData {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'inactive';
    location?: string;
    phone?: string;
    tags?: Array<{ label: string; variant?: string }>;
    sharedUsers?: Array<{
        id: number;
        name: string;
        avatar?: string;
    }>;
}

interface ContentEmailProps {
    accounts: EmailAccountData[];
    selectedIds: number[];
    copiedId: number | null;
    onSelectAll: (checked: boolean) => void;
    onSelectOne: (id: number, checked: boolean) => void;
    onEditClick: (account: EmailAccountData) => void;
    onToggleStatus: (id: number) => void;
    onCopyEmail: (email: string, id: number) => void;
    onDelete: (id: number) => void;
    currentPage?: number;
    totalPages?: number;
    startIndex?: number;
    itemsPerPage?: number;
    totalItems?: number;
    onPageChange?: (page: number) => void;
    onItemsPerPageChange?: (limit: number) => void;
    style?: string;
}

export function ContentEmail({
    accounts,
    selectedIds,
    copiedId,
    onSelectAll,
    onSelectOne,
    onEditClick,
    onToggleStatus,
    onCopyEmail,
    onDelete,
    currentPage = 1,
    totalPages = 1,
    startIndex = 0,
    itemsPerPage = 10,
    totalItems = 0,
    style = 'rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden', 
    onPageChange,
    onItemsPerPageChange,
}: ContentEmailProps) {
    const { showNotification } = useNotification();

    const [sortColumn, setSortColumn] = React.useState<
        keyof EmailAccountData | null
    >(null);
    const [sortDir, setSortDir] = React.useState<SortDirection>(null);

    // Fungsi ini akan dipanggil saat judul kolom diklik
    const handleSort = (col: keyof EmailAccountData) => {
        // Jika user mengklik kolom yang BERBEDA dari sebelumnya
        if (sortColumn !== col) {
            setSortColumn(col);
            setSortDir('asc'); // Mulai dari urutan naik (A-Z)
        }
        // Jika user mengklik kolom yang SAMA, dan posisinya sedang 'asc'
        else if (sortDir === 'asc') {
            setSortDir('desc'); // Ubah jadi urutan turun (Z-A)
        }
        // Jika diklik lagi (kondisi 'desc')
        else {
            setSortDir(null); // Matikan sorting
            setSortColumn(null);
        }
    };
    // Fungsi kecil untuk memberi tahu UI tabel, apakah kolom ini sedang diurutkan
    const getSortDir = (col: keyof EmailAccountData): SortDirection => {
        return sortColumn === col ? sortDir : null;
    };
    const sortedAccounts = React.useMemo(() => {
        if (!sortColumn || !sortDir) return accounts;
        return [...accounts].sort((a, b) => {
            const aVal = String(a[sortColumn] || '');
            const bVal = String(b[sortColumn] || '');
            const cmp = aVal.localeCompare(bVal);
            return sortDir === 'asc' ? cmp : -cmp;
        });
    }, [accounts, sortColumn, sortDir]);

    return (
        <div className={style}>
            <Table className="">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-12 ">
                            <Checkbox
                                checked={selectedIds.length === accounts.length}
                                onCheckedChange={onSelectAll}
                            />
                        </TableHead>
                        <TableHead
                            sortable
                            sortDirection={getSortDir('email')}
                            onSort={() => handleSort('email')}
                        >
                            Email Id
                        </TableHead>
                        <TableHead
                            sortable
                            sortDirection={getSortDir('name')}
                            onSort={() => handleSort('name')}
                        >
                            Nipuna Email
                        </TableHead>
                        <TableHead
                            sortable
                            sortDirection={getSortDir('sharedUsers')}
                            onSort={() => handleSort('sharedUsers')}
                        >
                            User Sharing
                        </TableHead>
                        <TableHead
                            sortable
                            sortDirection={getSortDir('status')}
                            onSort={() => handleSort('status')}
                        >
                            Status
                        </TableHead>
                        <TableHead>
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {sortedAccounts.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="h-32 text-center">
                                <div className="flex flex-col items-center justify-center py-8">
                                    <p className="mb-2 text-lg font-medium text-muted-foreground">
                                        No email accounts found
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Try adjusting your search or filters
                                    </p>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        sortedAccounts.map((account) => (
                            <TableRow
                                key={account.id}
                                className="hover:bg-muted/50"
                            >
                            <TableCell className="">
                                <Checkbox
                                    checked={selectedIds.includes(account.id)}
                                    onCheckedChange={(checked) =>
                                        onSelectOne(
                                            account.id,
                                            checked as boolean,
                                        )
                                    }
                                />
                            </TableCell>
                            <TableCell>
                                <button className="text-blue-600 hover:underline">
                                    {account.email}
                                </button>
                            </TableCell>
                            <TableCell>
                                <div className="font-mono text-sm">
                                    MZEUKWCPIQ3XKRTKVNHA4KS..
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-wrap items-center gap-1">
                                    {account.sharedUsers &&
                                    account.sharedUsers.length > 0 ? (
                                        <>
                                            {account.sharedUsers
                                                .slice(0, 2)
                                                .map((user) => (
                                                    <Badge
                                                        key={user.id}
                                                        variant="secondary"
                                                        className="bg-gray-100 px-2 py-0.5 text-xs text-gray-700 hover:bg-gray-200"
                                                    >
                                                        <span className="truncate max-w-[120px]">{user.name}</span>
                                                        <button className="ml-1 hover:text-gray-900">
                                                            ×
                                                        </button>
                                                    </Badge>
                                                ))}
                                            {account.sharedUsers.length > 2 && (
                                                <span className="text-sm text-muted-foreground">
                                                    +
                                                    {account.sharedUsers
                                                        .length - 2}
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        <Badge
                                            variant="secondary"
                                            className="bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
                                        >
                                            Label
                                        </Badge>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge
                                    variant={
                                        account.status === 'active'
                                            ? 'success'
                                            : 'destructive'
                                    }
                                    className="flex items-center gap-1.5"
                                >
                                    {/* Elemen untuk titik indikator */}
                                    <span
                                        className={`h-2 w-2 rounded-full ${
                                            account.status === 'active'
                                                ? 'bg-green-500'
                                                : 'bg-red-500'
                                        }`}
                                    />

                                    {account.status === 'active'
                                        ? 'Active'
                                        : 'Inactive'}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <div className="">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                            >
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onEditClick(account)
                                                }
                                            >
                                                <SquarePen className="h-4 w-4" />
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onToggleStatus(account.id)
                                                }
                                            >
                                                {account.status === 'active' ? (
                                                    <ShieldMinus className="h-4 w-4" />
                                                ) : (
                                                    <ShieldCheck className="h-4 w-4 text-green-500" />
                                                )}
                                                {account.status === 'active'
                                                    ? 'Deactivate'
                                                    : 'Activate'}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    onCopyEmail(
                                                        account.email,
                                                        account.id,
                                                    );
                                                    showNotification(
                                                        'success',
                                                        'Nipuna Email copied to clipboard!',
                                                    );
                                                }}
                                            >
                                                <div className="flex items-center gap-2">
                                                    {copiedId === account.id ? (
                                                        <>
                                                            <Check className="h-4 w-4" />
                                                            Copied!
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="h-4 w-4" />
                                                            Copy Nipuna Email
                                                        </>
                                                    )}
                                                </div>
                                            </DropdownMenuItem>

                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onDelete(account.id)
                                                }
                                                className="text-destructive"
                                            >
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </TableCell>
                        </TableRow>

                    )))}
                </TableBody>
            </Table>

            {/* Pagination */}
            {onPageChange && onItemsPerPageChange && (
                <div className="flex items-center justify-between ">
                    <Pagination
                        totalPages={totalPages}
                        currentPage={currentPage}
                        itemsPerPage={itemsPerPage}
                        onPageChange={onPageChange}
                        onItemsPerPageChange={onItemsPerPageChange}
                    />
                </div>
            )}
        </div>
    );
}
