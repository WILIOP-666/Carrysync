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
    green:  'bg-emerald-50  text-emerald-700  border border-emerald-200',
    red:    'bg-red-50      text-red-700      border border-red-200',
    yellow: 'bg-amber-50   text-amber-700    border border-amber-200',
    orange: 'bg-orange-50  text-orange-700   border border-orange-200',
    blue:   'bg-blue-50    text-blue-700     border border-blue-200',
    purple: 'bg-purple-50  text-purple-700   border border-purple-200',
    gray:   'bg-gray-100   text-gray-600     border border-gray-200',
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
    const { data, setData, put, processing, errors, isDirty, reset } = useForm({
        name:             user.name,
        email:            user.email,
        title:            user.title,
        role_id:          String(user.role_id ?? ''),
        office_branch_id: String(user.branch_id ?? ''),
        status:           user.status,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/users/${user.id}`, {
            onSuccess: () => reset(),
        });
    };

    // Derive selected role name for the trigger badge
    const selectedRole = roles.find((r) => String(r.role_id) === data.role_id);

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
                        Email Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="profile_email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className={errors.email ? 'border-red-500' : ''}
                        placeholder="user@example.com"
                    />
                    {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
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
                    <Select value={data.role_id} onValueChange={(v) => setData('role_id', v)}>
                        <SelectTrigger className={errors.role_id ? 'border-red-500' : ''}>
                            <div className="flex items-center gap-1">
                                {selectedRole ? (
                                    <Badge
                                        label={selectedRole.role_name}
                                        colour={roleColour(selectedRole.role_name)}
                                    />
                                ) : (
                                    <span className="text-gray-400 text-sm">Select role</span>
                                )}
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            {roles.map((role) => (
                                <SelectItem key={role.role_id} value={String(role.role_id)}>
                                    <Badge label={role.role_name} colour={roleColour(role.role_name)} />
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.role_id && <p className="text-xs text-red-500">{errors.role_id}</p>}
                </div>

                {/* Branch */}
                <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-gray-500">Branch</Label>
                    <Select value={data.office_branch_id} onValueChange={(v) => setData('office_branch_id', v)}>
                        <SelectTrigger>
                            <div className="flex items-center gap-1">
                                {branches.find((b) => String(b.office_branch_id) === data.office_branch_id)?.office_name
                                    ? <span className="text-sm text-gray-700">{branches.find((b) => String(b.office_branch_id) === data.office_branch_id)?.office_name}</span>
                                    : <span className="text-gray-400 text-sm">Select branch</span>
                                }
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            {branches.map((b) => (
                                <SelectItem key={b.office_branch_id} value={String(b.office_branch_id)}>
                                    {b.office_name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.office_branch_id && <p className="text-xs text-red-500">{errors.office_branch_id}</p>}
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
