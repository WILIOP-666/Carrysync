import { IconAssets } from '@/components/icon-assets';
import { router } from '@inertiajs/react';
import { FormEvent, useEffect, useState, useMemo } from 'react';
import RolePermissionsTable, { ModuleData } from './RolePermissionsTable';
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
    desc: string;
    permissions: Permission[];
}

interface AddRoleModalProps {
    open: boolean;
    onClose: () => void;
    allPermissions?: any[];
    existingRoles?: any[];
    onSuccess?: (msg: string) => void;
    onModuleAdded?: (msg: string) => void;
}

const CHECKBOX = 'h-4 w-4 accent-crm-primary-normal cursor-pointer';



export default function AddRoleModal({
    open,
    onClose,
    allPermissions = [],
    existingRoles = [],
    onSuccess,
    onModuleAdded,
}: AddRoleModalProps & { onSuccess?: (msg: string) => void, onModuleAdded?: (msg: string) => void }) {
    // Process allPermissions into table data structure
    const structuredData = useMemo(() => {
        if (!allPermissions) return [];

        // Group by resource (e.g., 'CRM' -> ['clients', 'enquiries'])
        const groups: Record<string, any[]> = {};

        allPermissions.forEach((p: any) => {
            const resourceName = p.resource || 'Other';
            if (!groups[resourceName]) groups[resourceName] = [];
            groups[resourceName].push(p);
        });

        // Convert grouped permissions into ModuleData structure
        return Object.keys(groups).map((resourceName) => {
            const permsInResource = groups[resourceName];

            // Further group by feature name (e.g. 'clients.create', 'clients.read' -> 'clients')
            const featureGroups: Record<string, any> = {};

            permsInResource.forEach((p: any) => {
                // permission_name is like "clients.create"
                const parts = p.name.split('.');
                const featureBase = parts[0]; // "clients"

                if (!featureGroups[featureBase]) {
                    // DERIVE NAME FROM DISPLAY_NAME (Preserve Hyphens/Case)
                    // e.g. "Read Office Check-ins" -> "Office Check-ins"
                    // Fallback to snake_case formatter if display_name missing
                    const niceName = p.display_name
                        ? p.display_name.replace(/^(Create|Read|Update|Delete)\s+/, '')
                        : featureBase.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());

                    featureGroups[featureBase] = {
                        id: featureBase,
                        name: niceName,
                        actions: {}
                    };
                }

                // Map action to ID
                featureGroups[featureBase].actions[p.action] = p.id;
            });

            return {
                id: resourceName.toLowerCase(), // e.g. 'crm'
                name: resourceName,             // e.g. 'CRM'
                permissions: Object.values(featureGroups)
            };
        });
    }, [allPermissions]);

    const [formData, setFormData] = useState({
        role_name: '',
        description: '',
        copy_from: '',
    });

    const handleCopyPermission = (roleId: string) => {
        if (roleId === 'none') {
            setFormData(prev => ({ ...prev, copy_from: '' }));
            // Clear all permissions for new role
            setSelectedPermissions([]);
            return;
        }

        const roleToCopy = existingRoles.find(r => r.id === parseInt(roleId));
        if (roleToCopy) {
            setFormData(prev => ({ ...prev, copy_from: roleId }));
            // Overwrite selected permissions
            setSelectedPermissions(roleToCopy.permissions.map((p: any) => p.id));
        }
    };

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

    const sanitizePermissionName = (str: string): string => {
        // Allow alphanumeric, spaces, underscores, and dashes
        return str.replace(/[^a-zA-Z0-9\s\-_]/g, '');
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

        setIsSubmitting(true);

        const permissionsToCreate: any[] = [];
        const actions = [
            { key: 'can_create', action: 'create' },
            { key: 'can_read', action: 'read' },
            { key: 'can_update', action: 'update' },
            { key: 'can_delete', action: 'delete' },
        ];

        actions.forEach(({ key, action }) => {
            if (newPermTemp[key as keyof typeof newPermTemp]) {
                const permissionName = `${newPermTemp.permission_name}.${action}`;
                permissionsToCreate.push({
                    name: permissionName,
                    action: action,
                    display_name: `${action.charAt(0).toUpperCase() + action.slice(1)} ${newPermTemp.permission_name}`
                });
            }
        });

        router.post('/permissions/store', {
            resource: newPermTemp.resource,
            permissions: permissionsToCreate
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                onModuleAdded?.('Module added successfully!');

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
                setIsSubmitting(false);
            },
            onError: (errors) => {
                if (errors.error) {
                    alert(errors.error);
                } else {
                    alert('Failed to add module. Please check inputs.');
                }
                setIsSubmitting(false);
            }
        });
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
                    onSuccess?.('Roles & Permission has been added Successfully');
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
                    <h2 className="text-lg font-bold text-crm-grey-h1">
                        Define Roles & Permissions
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
                                <h3 className="text-base font-semibold text-crm-grey-h1 mb-4">Select a role</h3>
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
                                            className="w-full rounded-md border-crm-stroke-hard bg-crm-grey-input shadow-sm focus:border-crm-primary-normal focus:outline-none focus:ring-1 focus:ring-crm-primary-normal sm:text-sm px-3 py-2 border"
                                            maxLength={300}
                                            disabled={isSubmitting}
                                        />
                                        <p className="mt-1 text-xs text-crm-grey-muted-text">
                                            * Max 300 Characters
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ADD NEW PERMISSION COMPONENT (Legacy/Functional logic for form) */}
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
                                                permission_name: sanitizePermissionName(e.target.value),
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

                        {/* PERMISSIONS TABLE */}
                        <RolePermissionsTable
                            data={structuredData}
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
                    <div className="flex justify-between items-center border-t px-6 py-4 bg-white">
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
                            {isSubmitting ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}