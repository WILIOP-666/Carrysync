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
import { Check, Copy, MoreVertical } from 'lucide-react';
import React from 'react';
import Pagination from '../ui/pagination';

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
    style = 'border bg-white rounded-xl',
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
        return[...accounts].sort((a, b) => {
            const aVal = String(a[sortColumn] || '');
            const bVal = String(b[sortColumn] || '');
            const cmp = aVal.localeCompare(bVal);
            return sortDir === 'asc' ? cmp : -cmp;
        });
    }, [accounts, sortColumn, sortDir]);

    return (
        <div className={style}>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-12">
                            <Checkbox
                                checked={selectedIds.length === accounts.length}
                                onCheckedChange={onSelectAll}
                            />
                        </TableHead>
                        <TableHead sortable sortDirection={getSortDir('email')} onSort={() => handleSort('email')}>
                            email id
                        </TableHead>
                        <TableHead sortable sortDirection={getSortDir('name')} onSort={() => handleSort('name')}>
                            Nipuna Email
                        </TableHead>
                        <TableHead sortable sortDirection={getSortDir('sharedUsers')} onSort={() => handleSort('sharedUsers')}>
                            User Sharing
                        </TableHead>
                        <TableHead sortable sortDirection={getSortDir('status')} onSort={() => handleSort('status')}>
                            Status
                        </TableHead>
                        <TableHead className="text-right font-normal text-muted-foreground">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {sortedAccounts .map((account) => (
                        <TableRow
                            key={account.id}
                            className="hover:bg-muted/50"
                        >
                            <TableCell>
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
                                                        Label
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
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                        onClick={() => onDelete(account.id)}
                                    >
                                        <svg
                                            width="17"
                                            height="19"
                                            viewBox="0 0 17 19"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M11.6668 4.16683V3.50016C11.6668 2.56674 11.6668 2.10003 11.4852 1.74351C11.3254 1.42991 11.0704 1.17494 10.7568 1.01515C10.4003 0.833496 9.93358 0.833496 9.00016 0.833496H7.66683C6.73341 0.833496 6.2667 0.833496 5.91018 1.01515C5.59658 1.17494 5.34161 1.42991 5.18182 1.74351C5.00016 2.10003 5.00016 2.56674 5.00016 3.50016V4.16683M6.66683 8.75016V12.9168M10.0002 8.75016V12.9168M0.833496 4.16683H15.8335M14.1668 4.16683V13.5002C14.1668 14.9003 14.1668 15.6004 13.8943 16.1351C13.6547 16.6055 13.2722 16.988 12.8018 17.2277C12.267 17.5002 11.567 17.5002 10.1668 17.5002H6.50016C5.10003 17.5002 4.39997 17.5002 3.86519 17.2277C3.39478 16.988 3.01233 16.6055 2.77265 16.1351C2.50016 15.6004 2.50016 14.9003 2.50016 13.5002V4.16683"
                                                stroke="currentColor"
                                                strokeWidth="1.66667"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </Button>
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
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onToggleStatus(account.id)
                                                }
                                            >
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
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {/* Pagination */}
            {onPageChange && onItemsPerPageChange && (
                <div className="flex items-center justify-between py-4">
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
