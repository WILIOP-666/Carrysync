import { useState, useRef, useMemo, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Table, TableBody, TableCell,
    TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import Pagination from '@/components/ui/pagination';
import { Separator } from '@/components/ui/separator';
import { IconAssets } from '@/components/icon-assets';
import { Camera, CheckCircle2, X, Upload, Loader2 } from 'lucide-react';
import ResetPasswordForm from './ResetPasswordForm';
import ProfileEditForm from './ProfileEditForm';

// Helper to prevent TypeScript error on route()
declare function route(name: string, params?: any): string;

// ── Types ─────────────────────────────────────────────────────────────────────

interface RoleLabel   { label: string; color: string; }
interface StatusLabel { label: string; color: string; }
interface BranchLabel { label: string; color: string; }

interface UserDetail {
    id: number;
    name: string;
    email: string;
    title: string;
    avatar: string;
    status: string;           // raw status string e.g. 'Active'
    status_label: StatusLabel;
    roles: RoleLabel[];
    role_id: number | null;
    branch: BranchLabel;
    branch_id: number | null;
    joinedAt: string;
}

interface AssignedClient {
    id: number | string;
    name: string;
    email: string;
    clientId: string;
    branch: string;
    status: string;
    createdAt: string;
    updatedAt: string;
}

interface Role {
    role_id: number;
    role_name: string;
}

interface Branch {
    office_branch_id: number;
    office_name: string;
}

interface DetailTeamProps {
    user: UserDetail;
    assignedClients: AssignedClient[];
    appInProgress: number;
    appCompleted: number;
    roles: Role[];
    branches: Branch[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const badgeColour: Record<string, string> = {
    green:  'bg-emerald-50  text-emerald-700  border border-emerald-200',
    red:    'bg-red-50      text-red-700      border border-red-200',
    yellow: 'bg-amber-50   text-amber-700    border border-amber-200',
    orange: 'bg-orange-50  text-orange-700   border border-orange-200',
    blue:   'bg-blue-50    text-blue-700     border border-blue-200',
    purple: 'bg-purple-50  text-purple-700   border border-purple-200',
    gray:   'bg-gray-100   text-gray-600     border border-gray-200',
};

const getInitials = (name: string) =>
    name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

const getAvatarColour = (name: string): string => {
    const colours = [
        'bg-rose-500', 'bg-pink-500', 'bg-fuchsia-500',
        'bg-violet-500', 'bg-indigo-500', 'bg-blue-500',
        'bg-sky-500', 'bg-teal-500', 'bg-emerald-500',
        'bg-green-500', 'bg-lime-500', 'bg-amber-500',
        'bg-orange-500', 'bg-red-500', 'bg-cyan-500',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colours[Math.abs(hash) % colours.length];
};

const CLIENTS_PER_PAGE = 10;

// ── Page component ────────────────────────────────────────────────────────────

export default function DetailTeam({ user, assignedClients, appInProgress, appCompleted, roles, branches }: DetailTeamProps) {
    const [clientSearch, setClientSearch] = useState('');
    const [clientPage, setClientPage] = useState(1);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

    // ── Avatar preview state ──────────────────────────────────────────────────
    const [previewUrl, setPreviewUrl]   = useState<string | null>(null);
    const [pendingFile, setPendingFile] = useState<File | null>(null);
    const [uploading, setUploading]     = useState(false);
    const [toastMsg, setToastMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

    const showToast = useCallback((type: 'error' | 'success', text: string) => {
        setToastMsg({ type, text });
        setTimeout(() => setToastMsg(null), 4000);
    }, []);

    const handleSort = (key: string) => {
        setSortConfig((current) => {
            if (current?.key === key) {
                if (current.direction === 'asc') return { key, direction: 'desc' };
                return null;
            }
            return { key, direction: 'asc' };
        });
    };

    // Filter by search
    const filteredClients = useMemo(() => {
        return assignedClients.filter(c =>
            c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
            c.email.toLowerCase().includes(clientSearch.toLowerCase())
        );
    }, [assignedClients, clientSearch]);

    // Apply sorting
    const sortedClients = useMemo(() => {
        let clients = [...filteredClients];
        if (sortConfig) {
            clients.sort((a: any, b: any) => {
                let aValue = a[sortConfig.key] || "";
                let bValue = b[sortConfig.key] || "";

                if (typeof aValue === 'string') aValue = aValue.toLowerCase();
                if (typeof bValue === 'string') bValue = bValue.toLowerCase();

                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return clients;
    }, [filteredClients, sortConfig]);

    const totalClientPages = Math.max(1, Math.ceil(sortedClients.length / CLIENTS_PER_PAGE));
    const pagedClients = sortedClients.slice(
        (clientPage - 1) * CLIENTS_PER_PAGE,
        clientPage * CLIENTS_PER_PAGE,
    );

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleAvatarClick = () => {
        if (!uploading) fileInputRef.current?.click();
    };

    // Step 1: File selected → show local preview, don't upload yet
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const maxSize = 2 * 1024 * 1024;
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];

        if (file.size > maxSize) {
            showToast('error', 'Warning: File is too large. Max size is 2MB.');
            return;
        }
        if (!allowedTypes.includes(file.type)) {
            showToast('error', 'Warning: Invalid file type. Only PNG, JPG are allowed.');
            return;
        }

        // Revoke old preview blob to avoid memory leaks
        if (previewUrl) URL.revokeObjectURL(previewUrl);

        setPreviewUrl(URL.createObjectURL(file));
        setPendingFile(file);

        // Reset the input so the same file can be re-selected
        e.target.value = '';
    };

    const handleSaveAvatar = useCallback(() => {
        if (!pendingFile) return;
        setUploading(true);

        router.post(`/users/${user.id}/avatar`, {
            avatar: pendingFile,
        }, {
            forceFormData: true,
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setPreviewUrl(null);
                setPendingFile(null);
                showToast('success', 'Avatar updated successfully.');
            },
            onError: (errors) => {
                const msg = Object.values(errors).flat().join('\n');
                showToast('error', msg || 'Failed to update avatar.');
            },
            onFinish: () => {
                setUploading(false);
            }
        });
    }, [pendingFile, user.id, showToast]);

    // Cancel: discard preview without uploading
    const handleCancelAvatar = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setPendingFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };



    // Derived stats
    const totalClients = assignedClients.length;

    // Public profile URL (read-only display)
    const profileUrl = `${window.location.origin}/team/user-detail?id=${user.id}`;

    return (
        <AppLayout breadcrumbs={[{ title: 'Team', href: '/users' }, { title: user.name, href: '#' }]}>
            <Head title={`${user.name} – Team Detail`} />

            {/* Custom Toast Notification Overlay */}
            {toastMsg && (
                <div className="fixed top-20 right-8 z-100 flex items-center space-x-3 rounded-md bg-white p-4 shadow-xl border border-gray-200 animate-in slide-in-from-top-4 fade-in duration-300">
                    {toastMsg.type === 'error' ? (
                        <X className="h-5 w-5 text-red-500" />
                    ) : (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                    )}
                    <span className="text-sm font-medium text-gray-800">{toastMsg.text}</span>
                    <button onClick={() => setToastMsg(null)} className="ml-2 text-gray-400 hover:text-gray-600 focus:outline-none">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            <div className="flex flex-col gap-6 p-6">

                {/* ── TOP ROW ────────────────────────────────────────────── */}
                <div className="flex flex-col lg:flex-row gap-6">

                    {/* LEFT: Profile card */}
                    <div className="w-full lg:w-72 shrink-0 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col items-center py-8 px-6 gap-5">

                        {/* Avatar */}
                        <div className="flex flex-col items-center gap-3">
                            {/* Clickable avatar circle */}
                            <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                                <Avatar className="w-24 h-24 ring-4 ring-white shadow-md transition-transform group-hover:scale-105">
                                    {/* Show local preview if pending, otherwise saved avatar */}
                                    <AvatarImage
                                        src={previewUrl ?? user.avatar ?? ''}
                                        alt={user.name}
                                        className="object-cover"
                                    />
                                    <AvatarFallback className={`text-2xl font-bold text-white ${getAvatarColour(user.name)}`}>
                                        {getInitials(user.name)}
                                    </AvatarFallback>
                                </Avatar>

                                {/* Camera badge */}
                                <div
                                    className={`absolute bottom-0 right-0 w-8 h-8 rounded-full border-2 bg-crm-primary-normal shadow flex items-center justify-center transition-transform duration-200 group-hover:scale-110
                                        ${user.status_label.label === 'Active' ? 'border-crm-primary-normal text-white' : 'border-gray-400 text-white'}
                                    `}
                                    title="Change avatar"
                                >
                                    <Camera size={14} />
                                </div>

                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleAvatarChange}
                                    className="hidden"
                                    accept=".png,.jpg,.jpeg"
                                />
                            </div>

                            {/* Save / Cancel buttons — only shown when a file is pending */}
                            {pendingFile && (
                                <div className="flex flex-col items-center gap-2 w-full">
                                    <p className="text-[11px] text-amber-600 font-medium text-center">Preview — not saved yet</p>
                                    <div className="flex gap-2 w-full">
                                        <button
                                            onClick={handleCancelAvatar}
                                            disabled={uploading}
                                            className="flex-1 flex items-center justify-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                                        >
                                            <X size={12} /> Cancel
                                        </button>
                                        <button
                                            onClick={handleSaveAvatar}
                                            disabled={uploading}
                                            className="flex-1 flex items-center justify-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-crm-primary-normal text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                                        >
                                            {uploading
                                                ? <><Loader2 size={12} className="animate-spin" /> Saving...</>
                                                : <><Upload size={12} /> Save Avatar</>
                                            }
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Name + title */}
                        <div className="text-center">
                            <p className="font-semibold text-gray-900 text-base">{user.name}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                        </div>

                        <Separator />

                        {/* Stats rows – matches design "Opportunities applied / won / current" */}
                        <div className="w-full flex flex-col gap-0">
                            <StatRow label="Client Handled"           value={totalClients}   colour="text-blue-600" />
                            <StatRow label="In Progress Application"  value={appInProgress}  colour="text-amber-600" />
                            <StatRow label="Completed Application"    value={appCompleted}   colour="text-emerald-600" />
                        </div>
                        </div>

                    {/* RIGHT: Profile Information | Reset Password tabs */}
                    <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <Tabs defaultValue="profile" className="flex flex-col h-full">

                            {/* Tab strip */}
                            <div className="border-b border-gray-200 px-6 pt-4">
                                <TabsList variant="underline" className="gap-5">
                                    <TabsTrigger variant="underline" value="profile">
                                        Profile Information
                                    </TabsTrigger>
                                    <TabsTrigger variant="underline" value="reset-password">
                                        Reset Password
                                    </TabsTrigger>
                                </TabsList>
                            </div>

                            {/* Profile Information tab */}
                            <TabsContent value="profile" className="p-6">
                                <ProfileEditForm user={user} roles={roles} branches={branches} />
                            </TabsContent>

                            {/* Reset Password tab */}
                            <TabsContent value="reset-password" className="p-6">
                                <ResetPasswordForm user={user} />
                            </TabsContent>

                        </Tabs>
                    </div>
                </div>

                {/* ── BOTTOM: Clients table ──────────────────────── */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold text-gray-700">Clients</h2>
                            <Badge variant="secondary" className="px-1.5 py-0 text-[10px] leading-4">
                                {filteredClients.length}
                            </Badge>
                        </div>

                        {/* Search bar */}
                        <div className="relative w-full md:w-64">
                            <IconAssets
                                name="search"
                                className="absolute left-3 top-2 w-4 h-4 text-gray-400"
                            />
                            <Input
                                type="text"
                                placeholder="Search clients..."
                                value={clientSearch}
                                onChange={(e) => {
                                    setClientSearch(e.target.value);
                                    setClientPage(1); // Reset to first page on search
                                }}
                                className="pl-9 h-8 text-xs bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead
                                        sortable
                                        sortDirection={sortConfig?.key === 'name' ? sortConfig.direction : null}
                                        onSort={() => handleSort('name')}
                                    >
                                        Client Name
                                    </TableHead>
                                    <TableHead
                                        sortable
                                        sortDirection={sortConfig?.key === 'email' ? sortConfig.direction : null}
                                        onSort={() => handleSort('email')}
                                    >
                                        Client Email
                                    </TableHead>
                                    <TableHead
                                        sortable
                                        sortDirection={sortConfig?.key === 'branch' ? sortConfig.direction : null}
                                        onSort={() => handleSort('branch')}
                                    >
                                        Assigned Office Name
                                    </TableHead>
                                    <TableHead
                                        sortable
                                        sortDirection={sortConfig?.key === 'createdAt' ? sortConfig.direction : null}
                                        onSort={() => handleSort('createdAt')}
                                    >
                                        Date Added
                                    </TableHead>
                                    <TableHead
                                        sortable
                                        sortDirection={sortConfig?.key === 'updatedAt' ? sortConfig.direction : null}
                                        onSort={() => handleSort('updatedAt')}
                                        >
                                        Last Updated
                                    </TableHead>
                                    <TableHead
                                        sortable
                                        sortDirection={sortConfig?.key === 'status' ? sortConfig.direction : null}
                                        onSort={() => handleSort('status')}
                                    >
                                        Client Status
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pagedClients.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="py-10 text-center">
                                            <div className="flex flex-col items-center gap-2 text-gray-400">
                                                <IconAssets name="profile-2user" className="w-8 h-8 opacity-30" />
                                                <p className="text-sm">No clients assigned to this user.</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    pagedClients.map((client) => (
                                        <TableRow key={client.id}>
                                            <TableCell>
                                                <Link
                                                    href={`/clients/${client.id}/detail`}
                                                    className="text-xs font-medium text-blue-600 hover:underline"
                                                >
                                                    {client.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell className="text-xs text-blue-600">{client.email}</TableCell>
                                            <TableCell className="text-xs text-gray-600">{client.branch}</TableCell>
                                            <TableCell className="text-xs text-gray-500">{client.createdAt}</TableCell>
                                            <TableCell className="text-xs text-gray-500">{client.updatedAt}</TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={client.status.toLowerCase() === 'active' ? 'success' : 'secondary'}
                                                    className="text-[10px]"
                                                >
                                                    {client.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <Pagination
                        currentPage={clientPage}
                        totalPages={totalClientPages}
                        onPageChange={setClientPage}
                        className="border-t border-gray-100"
                    />
                </div>

            </div>
        </AppLayout>
    );
}

// ── Helper sub-components ─────────────────────────────────────────────────────

/** StatRow – numbered stat inside the profile card, matches reference design rows */
function StatRow({ label, value, colour }: { label: string; value: number; colour: string }) {
    return (
        <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                <CheckCircle2 className="w-3.5 h-3.5 text-gray-400" />
                {label}
            </div>
            <span className={`text-sm font-bold ${colour}`}>{value}</span>
        </div>
    );
}

/** FormField – read-only label + value, using the shared Input and Label UI components */
function FormField({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-gray-500">{label}</Label>
            <Input readOnly value={value || '—'} className="bg-gray-50 cursor-default" />
        </div>
    );
}