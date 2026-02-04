import { IconAssets } from '@/components/icon-assets';
import { router } from '@inertiajs/react';
import { FormEvent, useEffect, useState } from 'react';
import RolePermissionsTable, { ModuleData } from './RolePermissionsTable';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { PermissionItem } from './RolePermissionsTable';

interface Permission {
    id: number;
    name: string;
    resource: string;
    action: string;
    display_name: string;
}

interface Role {
    id: number;
    name: string;
    desc: string;
    permissions: Permission[];
}

interface AddRoleModalProps {
    open: boolean;
    onClose: () => void;
    allPermissions?: any[];
    existingRoles?: any[];
}

const CHECKBOX = 'h-4 w-4 accent-[#6363AE] cursor-pointer';

// NEW DUMMY DATA with explicit action IDs
const DUMMY_DATA: ModuleData[] = [
    {
        id: 'crm',
        name: 'CRM',
        permissions: [
            {
                id: 'clients',
                name: 'Clients',
                actions: { read: 'clients_read', create: 'clients_create', update: 'clients_update', delete: 'clients_delete' }
            },
            {
                id: 'enquiries',
                name: 'Enquiries',
                actions: { read: 'enquiries_read', create: 'enquiries_create', update: 'enquiries_update', delete: 'enquiries_delete' }
            },
            {
                id: 'office_checkins',
                name: 'Office Check-ins',
                actions: { read: 'office_checkins_read', create: 'office_checkins_create', update: 'office_checkins_update', delete: 'office_checkins_delete' }
            },
            {
                id: 'services',
                name: 'Services',
                actions: { read: 'services_read', create: 'services_create', update: 'services_update', delete: 'services_delete' }
            },
            {
                id: 'partners',
                name: 'Partners',
                actions: { read: 'partners_read', create: 'partners_create', update: 'partners_update', delete: 'partners_delete' }
            },
            {
                id: 'products',
                name: 'Products',
                actions: { read: 'products_read', create: 'products_create', update: 'products_update', delete: 'products_delete' }
            },
            {
                id: 'accounts',
                name: 'Accounts',
                actions: { read: 'accounts_read', create: 'accounts_create', update: 'accounts_update', delete: 'accounts_delete' }
            },
        ]
    },
    {
        id: 'hrms',
        name: 'HRMS',
        permissions: [
            {
                id: 'employees',
                name: 'Employees',
                actions: { read: 'employees_read', create: 'employees_create', update: 'employees_update', delete: 'employees_delete' }
            },
            {
                id: 'attendance',
                name: 'Attendance',
                actions: { read: 'attendance_read', create: 'attendance_create', update: 'attendance_update', delete: 'attendance_delete' }
            },
            {
                id: 'leave',
                name: 'Leave Management',
                actions: { read: 'leave_read', create: 'leave_create', update: 'leave_update', delete: 'leave_delete' }
            },
            {
                id: 'payroll',
                name: 'Payroll',
                actions: { read: 'payroll_read', create: 'payroll_create', update: 'payroll_update', delete: 'payroll_delete' }
            },
        ]
    },
    {
        id: 'accounting',
        name: 'Accounting',
        permissions: [
            {
                id: 'invoices',
                name: 'Invoices',
                actions: { read: 'invoices_read', create: 'invoices_create', update: 'invoices_update', delete: 'invoices_delete' }
            },
            {
                id: 'expenses',
                name: 'Expenses',
                actions: { read: 'expenses_read', create: 'expenses_create', update: 'expenses_update', delete: 'expenses_delete' }
            },
            {
                id: 'budgets',
                name: 'Budgets',
                actions: { read: 'budgets_read', create: 'budgets_create', update: 'budgets_update', delete: 'budgets_delete' }
            },
        ]
    },
    {
        id: 'agrokart',
        name: 'Agrokart',
        permissions: [
            {
                id: 'orders',
                name: 'Orders',
                actions: { read: 'orders_read', create: 'orders_create', update: 'orders_update', delete: 'orders_delete' }
            },
        ]
    }
];

export default function AddRoleModal({
    open,
    onClose,
    allPermissions = [],
    existingRoles = [],
}: AddRoleModalProps) {
    const [formData, setFormData] = useState({
        role_name: '',
        description: '',
        copy_from: '',
    });

    const [isCreatingNewResource, setIsCreatingNewResource] = useState(false);

    // Changed to array of string (dummy) or number (if real)
    const [selectedPermissions, setSelectedPermissions] = useState<(string | number)[]>([]);

    // Lock body scroll when modal is open
    useEffect(() => {
        if (open) {
            const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
            document.body.style.paddingRight = `${scrollbarWidth}px`;
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
        }

        return () => {
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
        };
    }, [open]);

    // State for Add New Module logic
    const [creatingNewPermissions, setCreatingNewPermissions] = useState<{
        [key: string]: {
            permission_name: string;
            resource: string;
            can_create: boolean;
            can_read: boolean;
            can_update: boolean;
            can_delete: boolean;
        };
    }>({});

    const [showAddNewPermission, setShowAddNewPermission] = useState(false);
    const [newPermTemp, setNewPermTemp] = useState({
        permission_name: '',
        resource: '',
        can_create: false,
        can_read: false,
        can_update: false,
        can_delete: false,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const toSnakeCase = (str: string): string => {
        return str
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '_')
            .replace(/[^\w_]/g, '')
            .replace(/_+/g, '_')
            .replace(/^_|_$/g, '');
    };

    const handleAddNewPermission = () => {
        if (!newPermTemp.permission_name || !newPermTemp.resource) {
            alert('Please fill in permission name and resource');
            return;
        }

        // Check if at least one CRUD action is selected
        if (!newPermTemp.can_create && !newPermTemp.can_read &&
            !newPermTemp.can_update && !newPermTemp.can_delete) {
            alert('Please select at least one action (Create, Read, Update, or Delete)');
            return;
        }

        const tempId = `new_${Date.now()}`;
        setCreatingNewPermissions((prev) => ({
            ...prev,
            [tempId]: { ...newPermTemp },
        }));

        setNewPermTemp({
            permission_name: '',
            resource: '',
            can_create: false,
            can_read: false,
            can_update: false,
            can_delete: false,
        });
        setIsCreatingNewResource(false);
        setShowAddNewPermission(false);
    };

    const removeNewPermission = (tempId: string) => {
        setCreatingNewPermissions((prev) => {
            const newState = { ...prev };
            delete newState[tempId];
            return newState;
        });
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        // Convert new permissions with CRUD flags to individual permissions
        const newPermissionsArray: Array<{
            permission_name: string;
            resource: string;
            action: string;
            display_name: string;
        }> = [];

        Object.values(creatingNewPermissions).forEach((perm) => {
            const actions: Array<{ key: keyof typeof perm; action: string }> = [
                { key: 'can_create', action: 'create' },
                { key: 'can_read', action: 'read' },
                { key: 'can_update', action: 'update' },
                { key: 'can_delete', action: 'delete' },
            ];

            actions.forEach(({ key, action }) => {
                if (perm[key]) {
                    const baseName = perm.permission_name.replace(/\.(create|read|update|delete)$/, '');
                    newPermissionsArray.push({
                        permission_name: `${baseName}.${action}`,
                        resource: perm.resource,
                        action: action,
                        display_name: `${action.charAt(0).toUpperCase() + action.slice(1)} ${baseName}`,
                    });
                }
            });
        });

        router.post(
            '/roles',
            {
                role_name: formData.role_name,
                description: formData.description,
                permissions: selectedPermissions,
                new_permissions: newPermissionsArray,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    handleClose();
                },
                onError: (errors) => {
                    setErrors(errors);
                    setIsSubmitting(false);
                },
            },
        );
    };

    const handleClose = () => {
        setFormData({ role_name: '', description: '', copy_from: '' });
        setSelectedPermissions([]);
        setCreatingNewPermissions({});
        setShowAddNewPermission(false);
        setErrors({});
        setIsSubmitting(false);
        onClose();
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
                className="absolute inset-0 bg-black/40"
                onClick={handleClose}
            />

            <div className="relative w-[96%] max-w-7xl overflow-hidden rounded-lg bg-white shadow-lg">
                {/* HEADER */}
                <div className="flex items-center justify-between border-b bg-white px-6 py-4">
                    <h2 className="text-lg font-bold text-gray-800">
                        Define Roles & Permissions
                    </h2>
                    <button onClick={handleClose} disabled={isSubmitting}>
                        <IconAssets
                            name="Round close"
                            className="h-5 w-5 text-gray-500 hover:text-gray-700"
                        />
                    </button>
                </div>

                {errors.permissions && (
                    <div className="px-6 pt-4 text-sm text-red-500">
                        {errors.permissions}
                    </div>
                )}

                {/* BODY */}
                <form onSubmit={handleSubmit}>
                    <div className="max-h-[80vh] overflow-y-auto p-6 bg-[#F8F9FC]">
                        {/* FORM SECTION */}
                        <div className="mb-6 space-y-4 bg-white p-6 rounded-lg border border-gray-100">
                            <div>
                                <h3 className="text-base font-semibold text-gray-800 mb-4">Select a role</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Role Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            value={formData.role_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    role_name: e.target.value,
                                                })
                                            }
                                            className={`w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border ${errors.role_name ? 'border-red-500' : ''}`}
                                            required
                                            disabled={isSubmitting}
                                        />
                                        {errors.role_name && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.role_name}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Copy Permission from
                                        </label>
                                        <Select
                                            value={formData.copy_from}
                                            onValueChange={(val) => setFormData({ ...formData, copy_from: val })}
                                        >
                                            <SelectTrigger className="w-full bg-white">
                                                <SelectValue placeholder="Select a Parent role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">None</SelectItem>
                                                {existingRoles && existingRoles.length > 0 ? (
                                                    existingRoles.map((role: any) => (
                                                        <SelectItem key={role.id} value={String(role.id)}>{role.name}</SelectItem>
                                                    ))
                                                ) : (
                                                    <SelectItem value="dummy_admin">Super Admin (Dummy)</SelectItem>
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="col-span-1 md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Permission Description
                                        </label>
                                        <input
                                            value={formData.description}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    description: e.target.value,
                                                })
                                            }
                                            placeholder="Enter a description"
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
                                            maxLength={100}
                                            disabled={isSubmitting}
                                        />
                                        <p className="mt-1 text-xs text-gray-400">
                                            * Max 100 Characters
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ADD NEW PERMISSION COMPONENT (Legacy/Functional logic for form) */}
                        {showAddNewPermission && (
                            <div className="mb-6 rounded-lg border-2 border-green-500 bg-green-50 p-4 transition-all">
                                <h4 className="mb-3 font-medium text-green-900 border-b border-green-200 pb-2">
                                    Create New Permission Module
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium">Permission Name *</label>
                                        <input
                                            type="text"
                                            value={newPermTemp.permission_name}
                                            onChange={(e) => setNewPermTemp({
                                                ...newPermTemp,
                                                permission_name: toSnakeCase(e.target.value),
                                            })}
                                            className="mt-1 w-full rounded-md border px-3 py-2 text-sm bg-white"
                                            placeholder="e.g., task_management"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium">Module/Resource *</label>
                                        {!isCreatingNewResource ? (
                                            <div>
                                                <select
                                                    value={newPermTemp.resource}
                                                    onChange={(e) => {
                                                        if (e.target.value === '__new__') {
                                                            setIsCreatingNewResource(true);
                                                            setNewPermTemp({ ...newPermTemp, resource: '' });
                                                        } else {
                                                            setNewPermTemp({ ...newPermTemp, resource: e.target.value });
                                                        }
                                                    }}
                                                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm bg-white"
                                                >
                                                    <option value="">-- Select or Create New --</option>
                                                    <option value="__new__">+ Create New Resource</option>
                                                    {/* Use a set from allPermissions if available */}
                                                    {[...new Set(allPermissions.map((p: any) => p.resource))].map(r => (
                                                        <option key={r} value={r}>{r}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        ) : (
                                            <div>
                                                <input
                                                    type="text"
                                                    value={newPermTemp.resource}
                                                    placeholder="Enter new resource name"
                                                    onChange={(e) => setNewPermTemp({ ...newPermTemp, resource: e.target.value })}
                                                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm bg-white"
                                                    autoFocus
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsCreatingNewResource(false);
                                                        setNewPermTemp({ ...newPermTemp, resource: '' });
                                                    }}
                                                    className="mt-1 text-xs text-blue-600 hover:underline"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center gap-6">
                                    {['can_create', 'can_read', 'can_update', 'can_delete'].map((action) => (
                                        <label key={action} className="flex items-center gap-2 text-sm cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={newPermTemp[action as keyof typeof newPermTemp] as boolean}
                                                onChange={(e) => setNewPermTemp({ ...newPermTemp, [action]: e.target.checked })}
                                                className={CHECKBOX}
                                            />
                                            <span className="capitalize">{action.replace('can_', '')}</span>
                                        </label>
                                    ))}
                                </div>
                                <div className="mt-4 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddNewPermission(false)}
                                        className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleAddNewPermission}
                                        className="px-4 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700 shadow-sm"
                                    >
                                        Add to List
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* PERMISSIONS TABLE */}
                        <RolePermissionsTable
                            data={DUMMY_DATA}
                            selectedIds={selectedPermissions}
                            onChange={setSelectedPermissions}
                            headerAction={
                                <button
                                    type="button"
                                    onClick={() => setShowAddNewPermission(!showAddNewPermission)}
                                    className={`flex items-center gap-2 text-sm font-medium transition-colors ${showAddNewPermission ? 'text-gray-500' : 'text-[#6363AE] hover:text-[#525296]'}`}
                                >
                                    <IconAssets
                                        name="dashboard-square-add"
                                        className={`w-5 h-5 ${showAddNewPermission ? 'opacity-50 grayscale' : ''}`}
                                    />
                                    Add New Module
                                </button>
                            }
                        />

                    </div>

                    {/* FOOTER */}
                    <div className="flex justify-between items-center border-t px-6 py-4 bg-white">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-[#6363AE] hover:bg-[#525296] text-white px-6 py-2 rounded-md text-sm font-medium shadow-sm transition-colors"
                        >
                            {isSubmitting ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}