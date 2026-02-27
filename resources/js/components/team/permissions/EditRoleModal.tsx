import { IconAssets } from '@/components/icon-assets';
import { router } from '@inertiajs/react';
import { FormEvent, useEffect, useState, useMemo } from 'react';
import RolePermissionsTable, { ModuleData, PermissionGroup } from './RolePermissionsTable';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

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
    desc?: string;
    permissions: Permission[];
}

interface EditRoleModalProps {
    open: boolean;
    onClose: () => void;
    allPermissions: Permission[];
    existingRoles: Role[];
    editRole: Role | null;
    onSuccess?: (msg: string) => void;
}

const CHECKBOX = 'h-4 w-4 accent-crm-primary-normal cursor-pointer';

export default function EditRoleModal({
    open,
    onClose,
    allPermissions,
    existingRoles,
    editRole,
    onSuccess,
}: EditRoleModalProps) {
    const [formData, setFormData] = useState({
        role_name: '',
        description: '',
        copy_from: '',
    });

    const [isCreatingNewResource, setIsCreatingNewResource] = useState(false);
    const [selectedPermissions, setSelectedPermissions] = useState<(string | number)[]>([]);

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

    // Initialize form with edit data
    useEffect(() => {
        if (editRole) {
            setFormData({
                role_name: editRole.name,
                description: editRole.desc || '',
                copy_from: '',
            });
            // Map existing permissions to their IDs
            setSelectedPermissions(editRole.permissions.map((p) => p.id));
        }
    }, [editRole]);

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

    const toSnakeCase = (str: string): string => {
        return str
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '_')
            .replace(/[^\w_]/g, '')
            .replace(/_+/g, '_')
            .replace(/^_|_$/g, '');
    };

    // Transform permissions into Table Types
    const tableData = useMemo(() => {
        const modules: Record<string, ModuleData> = {};

        // 1. Process Existing Permissions
        allPermissions.forEach(perm => {
            const resource = perm.resource || 'Other';
            if (!modules[resource]) {
                modules[resource] = {
                    id: resource,
                    name: resource.charAt(0).toUpperCase() + resource.slice(1).replace(/_/g, ' '),
                    permissions: []
                };
            }

            // Identify base name
            const baseName = perm.name.replace(/\.(create|read|update|delete)$/, '');

            // Find or create permission group
            let group = modules[resource].permissions.find(p => p.id === baseName);
            if (!group) {
                // Try to create a nice name from display_name or baseName
                // PRIORITY: Use display_name and strip action prefix to preserve "Office Check-ins"
                const niceName = perm.display_name
                    ? perm.display_name.replace(/^(Create|Read|Update|Delete)\s+/, '')
                    : baseName.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

                group = {
                    id: baseName,
                    name: niceName,
                    actions: {}
                };
                modules[resource].permissions.push(group);
            }

            // Assign action ID
            if (['read', 'create', 'update', 'delete'].includes(perm.action)) {
                (group.actions as any)[perm.action] = perm.id;
            }
        });

        // 2. Process "New" Permissions (if you want them to show in the table immediately)
        // ... (Skipped for now to match strict requirements, but could be added here)

        return Object.values(modules);
    }, [allPermissions]);


    const handleCopyPermission = (roleId: string) => {
        if (roleId === 'none') {
            setFormData(prev => ({ ...prev, copy_from: '' }));
            // Revert to original state (from database)
            if (editRole) {
                setSelectedPermissions(editRole.permissions.map(p => p.id));
            }
            return;
        }

        const roleToCopy = existingRoles.find(r => r.id === parseInt(roleId));
        if (roleToCopy) {
            setFormData(prev => ({ ...prev, copy_from: roleId }));
            // Overwrite selected permissions
            setSelectedPermissions(roleToCopy.permissions.map(p => p.id));
        }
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

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!editRole) return;

        setIsSubmitting(true);
        setErrors({});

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

        router.put(
            `/roles/${editRole.id}`,
            {
                role_name: formData.role_name,
                description: formData.description,
                permissions: selectedPermissions,
                new_permissions: newPermissionsArray,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onSuccess?.('Roles & Permission has been edited Successfully');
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


    if (!open || !editRole) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
                className="absolute inset-0 bg-black/40"
                onClick={handleClose}
            />

            <div className="relative w-[96%] max-w-7xl overflow-hidden rounded-lg bg-white shadow-lg">
                {/* HEADER */}
                <div className="flex items-center justify-between border-b bg-white px-6 py-4">
                    <h2 className="text-lg font-bold text-crm-grey-h1">
                        Edit Role & Permissions
                    </h2>
                    <button onClick={handleClose} disabled={isSubmitting}>
                        <IconAssets
                            name="Round close"
                            className="h-5 w-5 text-crm-grey-muted-text hover:text-crm-grey-h2"
                        />
                    </button>
                </div>

                {errors.permissions && (
                    <div className="px-6 pt-4 text-sm text-crm-danger-500">
                        {errors.permissions}
                    </div>
                )}

                {/* BODY */}
                <form onSubmit={handleSubmit}>
                    <div className="max-h-[80vh] overflow-y-auto p-6 bg-crm-main-fill-bg">
                        {/* FORM SECTION */}
                        <div className="mb-6 space-y-4 bg-white p-6 rounded-lg border border-crm-stroke-light">
                            <div>
                                <h3 className="text-base font-semibold text-crm-grey-h1 mb-4">Role Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-crm-grey-h2 mb-1">
                                            Role Name <span className="text-crm-danger-500">*</span>
                                        </label>
                                        <input
                                            value={formData.role_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    role_name: e.target.value,
                                                })
                                            }
                                            className={`w-full rounded-md border-crm-stroke-hard bg-crm-grey-input shadow-sm focus:border-crm-primary-normal focus:outline-none focus:ring-1 focus:ring-crm-primary-normal sm:text-sm px-3 py-2 border ${errors.role_name ? 'border-crm-danger-500' : ''}`}
                                            required
                                            disabled={isSubmitting}
                                        />
                                        {errors.role_name && (
                                            <p className="mt-1 text-xs text-crm-danger-500">
                                                {errors.role_name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-crm-grey-h2 mb-1">
                                            Copy Permission from
                                        </label>
                                        <Select
                                            value={formData.copy_from}
                                            onValueChange={handleCopyPermission}
                                        >
                                            <SelectTrigger className="w-full bg-white">
                                                <SelectValue placeholder="Select a Parent role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">None</SelectItem>
                                                {existingRoles
                                                    .filter(r => r.id !== editRole.id) // Don't copy from self
                                                    .map((role) => (
                                                        <SelectItem key={role.id} value={String(role.id)}>
                                                            {role.name}
                                                        </SelectItem>
                                                    ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="col-span-1 md:col-span-2">
                                        <label className="block text-sm font-medium text-crm-grey-h2 mb-1">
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
                                            className="w-full rounded-md border-crm-stroke-hard bg-crm-grey-input focus:border-crm-primary-normal focus:ring-crm-primary-normal sm:text-sm px-3 py-2 border"
                                            maxLength={300}
                                            disabled={isSubmitting}
                                        />
                                        <p className="mt-1 text-xs text-crm-grey-muted-text">
                                            * Max 300 characters
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ADD NEW PERMISSION COMPONENT */}
                        {showAddNewPermission && (
                            <div className="mb-6 rounded-lg border-2 border-crm-success-500 bg-crm-success-50 p-4 transition-all">
                                <h4 className="mb-3 font-medium text-crm-success-800 border-b border-crm-success-200 pb-2">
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
                                            className="mt-1 w-full rounded-md border border-crm-stroke-hard bg-crm-grey-input px-3 py-2 text-sm focus:outline-none focus:border-crm-primary-normal focus:ring-1 focus:ring-crm-primary-normal"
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
                                                    className="mt-1 w-full rounded-md border border-crm-stroke-hard bg-crm-grey-input px-3 py-2 text-sm focus:outline-none focus:border-crm-primary-normal focus:ring-1 focus:ring-crm-primary-normal"
                                                >
                                                    <option value="">-- Select or Create New --</option>
                                                    <option value="__new__">+ Create New Resource</option>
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
                                                    className="mt-1 w-full rounded-md border border-crm-stroke-hard bg-crm-grey-input px-3 py-2 text-sm focus:outline-none focus:border-crm-primary-normal focus:ring-1 focus:ring-crm-primary-normal"
                                                    autoFocus
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsCreatingNewResource(false);
                                                        setNewPermTemp({ ...newPermTemp, resource: '' });
                                                    }}
                                                    className="mt-1 text-xs text-crm-blue-normal hover:underline"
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
                                        className="px-3 py-1.5 text-sm text-crm-grey-h2 hover:text-crm-grey-h1"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleAddNewPermission}
                                        className="px-4 py-1.5 text-sm bg-crm-success-600 text-white rounded hover:bg-crm-success-700 shadow-sm"
                                    >
                                        Add to List
                                    </button>
                                </div>
                            </div>
                        )}

                        <RolePermissionsTable
                            data={tableData}
                            selectedIds={selectedPermissions}
                            onChange={setSelectedPermissions}
                            headerAction={
                                <button
                                    type="button"
                                    onClick={() => setShowAddNewPermission(!showAddNewPermission)}
                                    className={`flex items-center gap-2 text-sm font-medium transition-colors ${showAddNewPermission ? 'text-crm-grey-muted-text' : 'text-crm-primary-normal hover:text-crm-primary-dark-hover'}`}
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
                    <div className="flex justify-between items-center border-t border-crm-stroke-light px-6 py-4 bg-white">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-6 py-2 rounded-md border border-crm-stroke-hard bg-white text-crm-grey-h2 text-sm font-medium hover:bg-crm-grey-backdrop shadow-sm transition-colors"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-crm-primary-normal hover:bg-crm-primary-dark-hover text-white px-6 py-2 rounded-md text-sm font-medium shadow-sm transition-colors"
                        >
                            {isSubmitting ? 'Updating...' : 'Update Role'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}