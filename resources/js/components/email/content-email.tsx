import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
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
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, Copy, Check } from 'lucide-react';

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
    onPageChange,
}: ContentEmailProps) {
    return (
        <div className="px-2 m-8 border-2 bg-white rounded-sm">
            <Table>
                <TableHeader className="border-b">
                    <TableRow>
                        <TableHead className="w-12">
                            <Checkbox
                                checked={selectedIds.length === accounts.length}
                                onCheckedChange={onSelectAll}
                            />
                        </TableHead>
                        <TableHead className="text-muted-foreground font-normal">Email Id</TableHead>
                        <TableHead className="text-muted-foreground font-normal">Nipuna Email</TableHead>
                        <TableHead className="text-muted-foreground font-normal">User Sharing</TableHead>
                        <TableHead className="text-muted-foreground font-normal">Status</TableHead>
                        <TableHead className="text-muted-foreground font-normal text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {accounts.map((account) => (
                        <TableRow key={account.id} className="hover:bg-muted/50">
                            <TableCell>
                                <Checkbox
                                    checked={selectedIds.includes(account.id)}
                                    onCheckedChange={(checked) => onSelectOne(account.id, checked as boolean)}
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
                                <div className="flex items-center gap-1 flex-wrap">
                                    {account.sharedUsers && account.sharedUsers.length > 0 ? (
                                        <>
                                            {account.sharedUsers.slice(0, 2).map((user) => (
                                                <Badge key={user.id} variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-200 px-2 py-0.5 text-xs">
                                                    Label
                                                    <button className="ml-1 hover:text-gray-900">
                                                        ×
                                                    </button>
                                                </Badge>
                                            ))}
                                            {account.sharedUsers.length > 2 && (
                                                <span className="text-sm text-muted-foreground">
                                                    +{account.sharedUsers.length - 2}
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        <Badge variant="secondary" className="bg-gray-100 text-gray-700 px-2 py-0.5 text-xs">
                                            Label
                                        </Badge>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge 
                                    variant={account.status === 'active' ? 'default' : 'destructive'}
                                    className={account.status === 'active' ? 'bg-green-500 hover:bg-green-600' : ''}
                                >
                                    {account.status === 'active' ? 'Active' : 'Inactive'}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center justify-end gap-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                        onClick={() => onDelete(account.id)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M3 6h18"/>
                                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                                        </svg>
                                    </Button>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => onEditClick(account)}>
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => onToggleStatus(account.id)}>
                                                {account.status === 'active' ? 'Deactivate' : 'Activate'}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => onCopyEmail(account.email, account.id)}>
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
            {onPageChange && (
                <div className="flex items-center justify-between px-4 py-4 border-t">
                    <div className="text-sm text-muted-foreground">
                        Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} results
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </Button>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }).map((_, i) => (
                                <Button
                                    key={i + 1}
                                    variant={currentPage === i + 1 ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => onPageChange(i + 1)}
                                    className="w-8 h-8 p-0"
                                >
                                    {i + 1}
                                </Button>
                            ))}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
