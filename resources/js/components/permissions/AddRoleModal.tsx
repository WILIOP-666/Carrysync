import { IconAssets } from '@/components/icon-assets';
import { router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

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
    allPermissions: Permission[];
    existingRoles: Role[];
}

const GRID = 'grid-cols-[minmax(300px,2fr)_repeat(4,90px)]';
const CHECKBOX = 'h-4 w-4 accent-[#6363AE] cursor-pointer';

export default function AddRoleModal({
    open,
    onClose,
    allPermissions,
    existingRoles,
}: AddRoleModalProps) {
    const [formData, setFormData] = useState({
        role_name: '',
        description: '',
    });

    const [isCreatingNewResource, setIsCreatingNewResource] = useState(false);
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
    const [expandedResources, setExpandedResources] = useState<{
        [key: string]: boolean;
    }>({ CRM: true });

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

    const groupedPermissions = allPermissions.reduce(
        (acc, permission) => {
            const resource = permission.resource || 'Other';
            if (!acc[resource]) acc[resource] = [];
            acc[resource].push(permission);
            return acc;
        },
        {} as Record<string, Permission[]>,
    );

    const newPermissionsByResource = Object.values(
        creatingNewPermissions,
    ).reduce(
        (acc, perm) => {
            const resource = perm.resource || 'Other';
            if (!acc[resource]) acc[resource] = [];
            acc[resource].push(perm);
            return acc;
        },
        {} as Record<string, typeof newPermTemp[]>,
    );

    const togglePermission = (permissionId: number) => {
        setSelectedPermissions((prev) =>
            prev.includes(permissionId)
                ? prev.filter((id) => id !== permissionId)
                : [...prev, permissionId],
        );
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
                    // Create a separate permission for each action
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

        // ✅ VALIDATION: Check if at least one permission is selected
        if (selectedPermissions.length === 0 && newPermissionsArray.length === 0) {
            setErrors({ permissions: 'Please select at least one permission or create a new one' });
            setIsSubmitting(false);
            return;
        }

        router.post(
            '/roles',
            {
                role_name: formData.role_name,
                description: formData.description,
                permissions: selectedPermissions.length > 0 ? selectedPermissions : [], // ✅ Send empty array if none selected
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
        setFormData({ role_name: '', description: '' });
        setSelectedPermissions([]);
        setCreatingNewPermissions({});
        setShowAddNewPermission(false);
        setErrors({});
        setIsSubmitting(false);
        onClose();
    };

    const toggleResource = (resource: string) => {
        setExpandedResources((prev) => ({
            ...prev,
            [resource]: !prev[resource],
        }));
    };

    const collapseAll = () => {
        setExpandedResources({});
    };

    if (!open) return null;

    const allResources = [
        ...new Set([
            ...Object.keys(groupedPermissions),
            ...Object.keys(newPermissionsByResource),
        ]),
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
                className="absolute inset-0 bg-black/40"
                onClick={handleClose}
            />

            <div className="relative w-[96%] max-w-7xl overflow-hidden rounded-lg bg-white shadow-lg">
                {/* HEADER */}
                <div className="flex items-center justify-between border-b bg-gray-100 px-6 py-4">
                    <h2 className="text-lg font-semibold">
                        Add New Role & Permissions
                    </h2>
                    <button onClick={handleClose} disabled={isSubmitting}>
                        <IconAssets
                            name="Round close"
                            className="h-5 w-5 text-gray-500"
                        />
                    </button>
                </div>

                {errors.permissions && (
                    <p className="mb-3 text-sm text-red-500">
                        {errors.permissions}
                    </p>
                )}

                {/* BODY */}
                <form onSubmit={handleSubmit}>
                    <div className="max-h-[72vh] overflow-y-auto p-6">
                        {/* FORM */}
                        <div className="mb-6 grid grid-cols-2 gap-6">
                            <div>
                                <label className="text-sm font-medium">
                                    Role Name{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    value={formData.role_name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            role_name: e.target.value,
                                        })
                                    }
                                    className={`mt-1 w-full rounded-md border px-3 py-2 text-sm ${errors.role_name ? 'border-red-500' : ''}`}
                                    required
                                    disabled={isSubmitting}
                                />
                                {errors.role_name && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.role_name}
                                    </p>
                                )}
                            </div>

                            <div className="col-span-2">
                                <label className="text-sm font-medium">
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
                                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                                    maxLength={100}
                                    disabled={isSubmitting}
                                />
                                <p className="mt-1 text-xs text-gray-400">
                                    * Max 100 characters
                                </p>
                            </div>
                        </div>

                        {/* HEADER */}
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="font-semibold">
                                Select Permissions
                            </h3>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowAddNewPermission(
                                            !showAddNewPermission,
                                        )
                                    }
                                    className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                                    disabled={isSubmitting}
                                >
                                    <div className="flex items-center gap-1">
                                        <IconAssets
                                            name="plus"
                                            className="h-4 w-4"
                                        />
                                        Add New Module
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    onClick={collapseAll}
                                    className="rounded border px-3 py-1 text-sm text-gray-500 hover:bg-gray-50"
                                    disabled={isSubmitting}
                                >
                                    Collapse All
                                </button>
                            </div>
                        </div>

                        {/* ADD NEW PERMISSION FORM */}
                        {showAddNewPermission && (
                            <div className="mb-4 rounded-lg border-2 border-green-500 bg-green-50 p-4">
                                <h4 className="mb-3 font-medium text-green-900">
                                    Create New Permission Module
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium">
                                            Permission Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={newPermTemp.permission_name}
                                            onChange={(e) => {
                                                const snakeCased = toSnakeCase(
                                                    e.target.value,
                                                );
                                                setNewPermTemp({
                                                    ...newPermTemp,
                                                    permission_name: snakeCased,
                                                });
                                            }}
                                            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                                            placeholder="e.g., task_management"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium">
                                            Module/Resource *
                                        </label>
                                        {!isCreatingNewResource ? (
                                            // Show dropdown when not creating new
                                            <div>
                                                <select
                                                    value={newPermTemp.resource}
                                                    onChange={(e) => {
                                                        if (e.target.value === '__new__') {
                                                            setIsCreatingNewResource(true);
                                                            setNewPermTemp({
                                                                ...newPermTemp,
                                                                resource: '',
                                                            });
                                                        } else {
                                                            setNewPermTemp({
                                                                ...newPermTemp,
                                                                resource: e.target.value,
                                                            });
                                                        }
                                                    }}
                                                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                                                >
                                                    <option value="">-- Select or Create New --</option>
                                                    {/* Existing resources */}
                                                    {[...new Set(allPermissions.map(p => p.resource))].sort().map((resource) => (
                                                        <option key={resource} value={resource}>
                                                            {resource}
                                                        </option>
                                                    ))}
                                                    <option value="__new__">+ Create New Resource</option>
                                                </select>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Existing modules: {[...new Set(allPermissions.map(p => p.resource))].join(', ') || 'None yet'}
                                                </p>
                                            </div>
                                        ) : (
                                            // Show input when creating new
                                            <div>
                                                <input
                                                    type="text"
                                                    value={newPermTemp.resource}
                                                    placeholder="Enter new resource name (e.g., HR, Finance)"
                                                    onChange={(e) => {
                                                        setNewPermTemp({
                                                            ...newPermTemp,
                                                            resource: e.target.value,
                                                        });
                                                    }}
                                                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                                                    autoFocus
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsCreatingNewResource(false);
                                                        setNewPermTemp({
                                                            ...newPermTemp,
                                                            resource: '',
                                                        });
                                                    }}
                                                    className="mt-2 text-xs text-blue-600 hover:text-blue-800"
                                                >
                                                    ← Back to select existing
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-3 flex items-center gap-4">
                                    {[
                                        'can_create',
                                        'can_read',
                                        'can_update',
                                        'can_delete',
                                    ].map((action) => (
                                        <label
                                            key={action}
                                            className="flex items-center gap-2 text-sm"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={
                                                    newPermTemp[
                                                    action as keyof typeof newPermTemp
                                                    ] as boolean
                                                }
                                                onChange={(e) =>
                                                    setNewPermTemp({
                                                        ...newPermTemp,
                                                        [action]:
                                                            e.target.checked,
                                                    })
                                                }
                                                className={CHECKBOX}
                                            />
                                            {action
                                                .replace('can_', '')
                                                .charAt(0)
                                                .toUpperCase() +
                                                action.slice(5)}
                                        </label>
                                    ))}
                                </div>
                                <div className="mt-3 flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowAddNewPermission(false)
                                        }
                                        className="rounded border px-3 py-1 text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleAddNewPermission}
                                        className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                                    >
                                        Add to List
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* TABLE */}
                        <div className="overflow-hidden rounded-lg border">
                            {/* TABLE HEAD */}
                            <div
                                className={`grid ${GRID} border-b bg-gray-50 px-4 py-2 text-sm font-medium text-gray-600`}
                            >
                                <span>Module</span>
                                {['Read', 'Create', 'Update', 'Delete'].map(
                                    (h) => (
                                        <span
                                            key={h}
                                            className="flex items-center justify-center"
                                        >
                                            {h}
                                        </span>
                                    ),
                                )}
                            </div>

                            {/* RESOURCES */}
                            {allResources.map((resource) => {
                                const existingPerms =
                                    groupedPermissions[resource] || [];
                                const newPerms =
                                    newPermissionsByResource[resource] || [];

                                return (
                                    <div key={resource} className="border-b">
                                        <div className="px-4 py-3">
                                            <div
                                                className={`grid ${GRID} items-center`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="checkbox"
                                                        className={CHECKBOX}
                                                    />
                                                    <span className="font-medium">
                                                        {resource.toUpperCase()}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            toggleResource(
                                                                resource,
                                                            )
                                                        }
                                                        className="text-xs text-blue-500 hover:text-blue-700"
                                                    >
                                                        {expandedResources[
                                                            resource
                                                        ]
                                                            ? 'Hide'
                                                            : 'Show'}{' '}
                                                        {existingPerms.length +
                                                            newPerms.length}{' '}
                                                        Permissions
                                                    </button>
                                                </div>
                                                {[
                                                    'read',
                                                    'create',
                                                    'update',
                                                    'delete',
                                                ].map((action) => (
                                                    <div
                                                        key={action}
                                                        className="flex items-center justify-center"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            className={CHECKBOX}
                                                        />
                                                    </div>
                                                ))}
                                            </div>

                                            {/* CHILD PERMISSIONS */}
                                            {expandedResources[resource] && (
                                                <div className="mt-2">
                                                    {/* Group existing permissions by base name */}
                                                    {(() => {
                                                        // Group permissions by base name (without action)
                                                        const groupedByBase = existingPerms.reduce((acc, perm) => {
                                                            const baseName = perm.name.replace(/\.(create|read|update|delete)$/, '');
                                                            if (!acc[baseName]) {
                                                                acc[baseName] = {
                                                                    permissions: [],
                                                                    actions: {} as Record<string, Permission>
                                                                };
                                                            }
                                                            acc[baseName].permissions.push(perm);
                                                            acc[baseName].actions[perm.action] = perm;
                                                            return acc;
                                                        }, {} as Record<string, { permissions: Permission[], actions: Record<string, Permission> }>);

                                                        return Object.entries(groupedByBase).map(([baseName, data]) => {
                                                            const allIds = data.permissions.map(p => p.id);
                                                            const allSelected = allIds.every(id => selectedPermissions.includes(id));
                                                            const someSelected = allIds.some(id => selectedPermissions.includes(id));

                                                            return (
                                                                <div
                                                                    key={baseName}
                                                                    className={`grid ${GRID} items-center px-4 py-2 text-sm`}
                                                                >
                                                                    <div className="flex items-center gap-2 pl-10 text-gray-700">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={allSelected}
                                                                            ref={(el) => {
                                                                                if (el) el.indeterminate = someSelected && !allSelected;
                                                                            }}
                                                                            onChange={() => {
                                                                                if (allSelected) {
                                                                                    // Unselect all
                                                                                    setSelectedPermissions(prev =>
                                                                                        prev.filter(id => !allIds.includes(id))
                                                                                    );
                                                                                } else {
                                                                                    // Select all
                                                                                    setSelectedPermissions(prev =>
                                                                                        [...new Set([...prev, ...allIds])]
                                                                                    );
                                                                                }
                                                                            }}
                                                                            className={CHECKBOX}
                                                                        />
                                                                        {baseName.split('_').map(word =>
                                                                            word.charAt(0).toUpperCase() + word.slice(1)
                                                                        ).join(' ')}
                                                                    </div>
                                                                    {['read', 'create', 'update', 'delete'].map((action) => (
                                                                        <div
                                                                            key={action}
                                                                            className="flex items-center justify-center"
                                                                        >
                                                                            {data.actions[action] ? (
                                                                                <input
                                                                                    type="checkbox"
                                                                                    checked={selectedPermissions.includes(data.actions[action].id)}
                                                                                    onChange={() => togglePermission(data.actions[action].id)}
                                                                                    className={CHECKBOX}
                                                                                />
                                                                            ) : (
                                                                                <span className="text-gray-300">—</span>
                                                                            )}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            );
                                                        });
                                                    })()}

                                                    {/* New permissions */}
                                                    {Object.entries(
                                                        creatingNewPermissions,
                                                    )
                                                        .filter(
                                                            ([_, perm]) =>
                                                                perm.resource ===
                                                                resource,
                                                        )
                                                        .map(
                                                            ([
                                                                tempId,
                                                                perm,
                                                            ]) => (
                                                                <div
                                                                    key={tempId}
                                                                    className={`grid ${GRID} items-center bg-green-50 px-4 py-2 text-sm`}
                                                                >
                                                                    <div className="flex items-center gap-2 pl-10 text-green-900">
                                                                        <IconAssets
                                                                            name="plus"
                                                                            className="h-3 w-3"
                                                                        />
                                                                        {perm.permission_name.split('_').map(word =>
                                                                            word.charAt(0).toUpperCase() + word.slice(1)
                                                                        ).join(' ')}
                                                                        <span className="text-xs text-green-600">
                                                                            (NEW)
                                                                        </span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                removeNewPermission(
                                                                                    tempId,
                                                                                )
                                                                            }
                                                                            className="ml-auto text-red-600 hover:text-red-800"
                                                                        >
                                                                            <IconAssets
                                                                                name="Trash"
                                                                                className="h-4 w-4"
                                                                            />
                                                                        </button>
                                                                    </div>
                                                                    {[
                                                                        'can_read',
                                                                        'can_create',
                                                                        'can_update',
                                                                        'can_delete',
                                                                    ].map(
                                                                        (action) => (
                                                                            <div
                                                                                key={action}
                                                                                className="flex items-center justify-center"
                                                                            >
                                                                                <span
                                                                                    className={
                                                                                        perm[action as keyof typeof perm]
                                                                                            ? 'text-green-600'
                                                                                            : 'text-gray-300'
                                                                                    }
                                                                                >
                                                                                    {perm[action as keyof typeof perm]
                                                                                        ? '✓'
                                                                                        : '✗'}
                                                                                </span>
                                                                            </div>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            ),
                                                        )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Selected Count */}
                        <div className="mt-4 text-sm text-gray-600">
                            {selectedPermissions.length} existing permission(s)
                            + {Object.values(creatingNewPermissions).reduce((acc, perm) => {
                                return acc + [perm.can_create, perm.can_read, perm.can_update, perm.can_delete].filter(Boolean).length;
                            }, 0)} new permission(s) selected
                        </div>
                    </div>

                    {/* FOOTER */}
                    <div className="flex justify-end gap-3 border-t px-6 py-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="text-sm text-gray-500 hover:text-gray-700"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="rounded-md bg-[#4747A4] px-5 py-2 text-sm text-white hover:bg-[#3F3F94] disabled:opacity-50"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Creating...' : 'Create Role'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}