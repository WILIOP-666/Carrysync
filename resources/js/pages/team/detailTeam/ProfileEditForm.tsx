import React from 'react';
import { useForm } from '@inertiajs/react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from '@/components/ui/select';
import { Loader2, Save } from 'lucide-react';

// ── Badge colour map (mirrors EditUserModal / UserTeamController) ──────────────
const badgeStyles: Record<string, string> = {
    green:  'bg-crm-success-25 text-crm-success-600 border border-crm-success-100',
    red:    'bg-crm-danger-25 text-crm-danger-600 border border-crm-danger-100',
    yellow: 'bg-crm-warning-25 text-crm-warning-600 border border-crm-warning-100',
    orange: 'bg-orange-50 text-orange-700 border border-orange-200',
    blue:   'bg-crm-hover-table-selection text-crm-primary-normal border border-crm-stroke-hard',
    purple: 'bg-purple-50 text-purple-700 border border-purple-200',
    gray:   'bg-crm-grey-input text-crm-grey-h2 border border-crm-stroke-light',
};

const roleColour = (roleName: string): string => {
    switch (roleName.toLowerCase()) {
        case 'superadmin':
        case 'super admin': return 'green';
        case 'admin':
        case 'administrator': return 'red';
        case 'manager': return 'yellow';
        case 'staff': return 'blue';
        case 'editor': return 'purple';
        case 'viewer': return 'yellow';
        default: return 'gray';
    }
};

const branchColour = (branchName: string): string => {
    switch (branchName.toLowerCase()) {
        case 'head office': return 'gray';
        case 'kathmandu': return 'blue';
        case 'pokhara': return 'gray';
        case 'nepalgunj': return 'green';
        case 'home branch': return 'orange';
        case 'birgunj': return 'orange';
        default: return 'gray';
    }
};

const statusColour = (status: string): string =>
    status === 'Active' ? 'green' : 'red';

// ── Badge pill component ───────────────────────────────────────────────────────
function Badge({ label, colour }: { label: string; colour: string }) {
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeStyles[colour] ?? badgeStyles.gray}`}>
            {label}
        </span>
    );
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface Role   { role_id: number; role_name: string; }
interface Branch { office_branch_id: number; office_name: string; }

interface ProfileEditFormProps {
    user: {
        id: number;
        name: string;
        email: string;
        title: string;
        status: string;
        role_id: number | null;
        branch_id: number | null;
    };
    roles: Role[];
    branches: Branch[];
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ProfileEditForm({ user, roles, branches }: ProfileEditFormProps) {
    const { data, setData, put, processing, errors, isDirty, setDefaults } = useForm({
        name:             user.name,
        email:            user.email,
        title:            user.title,
        role:             roles.find((r) => r.role_id === user.role_id)?.role_name || '',
        branch:           branches.find((b) => b.office_branch_id === user.branch_id)?.office_name || '',
        status:           user.status,
    });

    React.useEffect(() => {
        setDefaults({
            name:             user.name,
            email:            user.email,
            title:            user.title,
            role:             roles.find((r) => r.role_id === user.role_id)?.role_name || '',
            branch:           branches.find((b) => b.office_branch_id === user.branch_id)?.office_name || '',
            status:           user.status,
        });
    }, [user, roles, branches, setDefaults]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/users/${user.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">

                {/* Name */}
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="profile_name" className="text-xs text-gray-500">
                        User Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="profile_name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className={errors.name ? 'border-red-500' : ''}
                        placeholder="Full name"
                    />
                    {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="profile_email" className="text-xs text-gray-500">
                        Email Address
                    </Label>
                    <Input
                        id="profile_email"
                        type="email"
                        value={data.email}
                        placeholder="user@example.com"
                        disabled
                        className="disabled:opacity-100"
                    />
                </div>

                {/* Title / Position */}
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="profile_title" className="text-xs text-gray-500">
                        Position
                    </Label>
                    <Input
                        id="profile_title"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        placeholder="e.g. Manager, Staff"
                    />
                    {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
                </div>

                {/* Role — badge pills in trigger + options */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-gray-500">
                        Role <span className="text-red-500">*</span>
                    </Label>
                    <Select value={data.role} onValueChange={(v) => setData('role', v)}>
                        <SelectTrigger className={errors.role ? 'border-red-500' : ''}>
                            <div className="flex items-center gap-1">
                                {data.role ? (
                                    <Badge
                                        label={data.role}
                                        colour={roleColour(data.role)}
                                    />
                                ) : (
                                    <span className="text-gray-400 text-sm">Select role</span>
                                )}
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            {roles.map((role) => (
                                <SelectItem key={role.role_id} value={role.role_name}>
                                    <Badge label={role.role_name} colour={roleColour(role.role_name)} />
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.role && <p className="text-xs text-red-500">{errors.role}</p>}
                </div>

                {/* Branch */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-gray-500">Branch</Label>
                    <Select value={data.branch} onValueChange={(v) => setData('branch', v)}>
                        <SelectTrigger>
                            <div className="flex items-center gap-1">
                                {data.branch ?
                                    <Badge
                                    label={data.branch}
                                    colour={branchColour(data.branch)}
                                    /> : <span className="text-gray-400 text-sm">Select branch</span>
                                }
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            {branches.map((b) => (
                                <SelectItem key={b.office_branch_id} value={b.office_name}>
                                    <Badge label={b.office_name} colour={branchColour(b.office_name)} />
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.branch && <p className="text-xs text-red-500">{errors.branch}</p>}
                </div>

                {/* Status — badge pills in trigger + options */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-gray-500">Status</Label>
                    <Select value={data.status} onValueChange={(v) => setData('status', v)}>
                        <SelectTrigger>
                            <div className="flex items-center gap-1">
                                <Badge label={data.status} colour={statusColour(data.status)} />
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            {['Active', 'Inactive'].map((s) => (
                                <SelectItem key={s} value={s}>
                                    <Badge label={s} colour={statusColour(s)} />
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

            </div>

            {/* Save Button — only active when something changed */}
            <div className="flex items-center justify-end pt-2 border-t border-gray-100">
                {isDirty && !processing && (
                    <p className="text-xs text-amber-600 mr-auto">You have unsaved changes.</p>
                )}
                <Button type="submit" disabled={!isDirty || processing} className="gap-2">
                    {processing ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4" />
                            Save Changes
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
