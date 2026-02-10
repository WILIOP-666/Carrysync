import { IconAssets } from '@/components/icon-assets';
import { router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';

interface Permission {
    id: number;
    name: string;
    resource: string;
    action: string;
    display_name: string;
}

interface ManagePermissionsModalProps {
    open: boolean;
    onClose: () => void;
    permissions: Permission[];
    onSuccess?: (message: string) => void;
    onError?: (message: string) => void;
}

export default function ManagePermissionsModal({
    open,
    onClose,
    permissions,
    onSuccess,
    onError,
}: ManagePermissionsModalProps) {
    const [expandedResources, setExpandedResources] = useState<{
        [key: string]: boolean;
    }>({});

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

    // Reset expanded state when modal opens/closes
    useEffect(() => {
        setExpandedResources({});
    }, [open]);

    const [searchQuery, setSearchQuery] = useState('');

    // Group permissions by resource
    const groupedPermissions = permissions.reduce((acc, permission) => {
        const resource = permission.resource || 'Other';
        if (!acc[resource]) acc[resource] = [];
        acc[resource].push(permission);
        return acc;
    }, {} as Record<string, Permission[]>);

    // Filter by search query
    const filteredResources = Object.entries(groupedPermissions).filter(([resource, perms]) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            resource.toLowerCase().includes(query) ||
            perms.some(p =>
                p.name.toLowerCase().includes(query) ||
                p.display_name.toLowerCase().includes(query)
            )
        );
    });

    // Further group by base name within each resource
    const getGroupedByBase = (perms: Permission[]) => {
        return perms.reduce((acc, perm) => {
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
    };

    const toggleResource = (resource: string) => {
        setExpandedResources(prev => ({
            ...prev,
            [resource]: !prev[resource]
        }));
    };

    const expandAll = () => {
        const allResources = Object.keys(groupedPermissions).reduce((acc, resource) => {
            acc[resource] = true;
            return acc;
        }, {} as Record<string, boolean>);
        setExpandedResources(allResources);
    };

    const collapseAll = () => {
        setExpandedResources({});
    };

    // --- DELETE CONFIRMATION STATE ---
    const [deleteConfirmation, setDeleteConfirmation] = useState<{
        open: boolean;
        title: string;
        description: string;
        action: () => void;
    }>({
        open: false,
        title: '',
        description: '',
        action: () => { },
    });

    const closeDeleteConfirmation = () => {
        setDeleteConfirmation((prev) => ({ ...prev, open: false }));
    };

    const handleDeletePermission = (permission: Permission) => {
        setDeleteConfirmation({
            open: true,
            title: 'Delete Permission',
            description: `Are you sure you want to delete the permission "${permission.display_name}"? This will remove it from all roles using it.`,
            action: () => {
                router.delete(`/permissions/${permission.id}`, {
                    preserveScroll: true,
                    onSuccess: (page) => {
                        const flash = (page.props as any).flash;
                        const errors = (page.props as any).errors;
                        console.log('Delete permission response props:', page.props);
                        closeDeleteConfirmation();

                        if (flash && flash.error) {
                            onError?.(flash.error);
                        } else if (errors && errors.error) {
                            onError?.(errors.error);
                        } else {
                            // Modal stays open to see results
                            const successMsg = (flash && flash.success) ? flash.success : 'Permission deleted successfully!';
                            onSuccess?.(successMsg);
                        }
                    },
                    onError: (errors) => {
                        closeDeleteConfirmation();
                        if (errors.error) {
                            onError?.(errors.error);
                        } else {
                            onError?.('Failed to delete permission.');
                        }
                    },
                });
            },
        });
    };

    const handleDeleteModule = (resource: string, count: number) => {
        setDeleteConfirmation({
            open: true,
            title: 'Delete Module',
            description: `Are you sure you want to delete the entire "${resource}" module with all ${count} permissions? This action cannot be undone and will remove these permissions from all roles.`,
            action: () => {
                router.post('/permissions/delete-resource', {
                    resource: resource
                }, {
                    preserveScroll: true,
                    onSuccess: (page) => {
                        const flash = (page.props as any).flash;
                        const errors = (page.props as any).errors;
                        console.log('Delete resource response props:', page.props);
                        closeDeleteConfirmation();

                        if (flash && flash.error) {
                            onError?.(flash.error);
                        } else if (errors && errors.error) {
                            onError?.(errors.error);
                        } else {
                            // Modal stays open to see results
                            const successMsg = (flash && flash.success) ? flash.success : 'Module deleted successfully!';
                            onSuccess?.(successMsg);
                        }
                    },
                    onError: (errors) => {
                        closeDeleteConfirmation();
                        if (errors.error) {
                            onError?.(errors.error);
                        } else {
                            onError?.('Failed to delete module.');
                        }
                    },
                });
            },
        });
    };

    if (!open) return null;

    return (
        <>
            <ConfirmationDialog
                open={deleteConfirmation.open}
                onOpenChange={(open) => setDeleteConfirmation((prev) => ({ ...prev, open }))}
                title={deleteConfirmation.title}
                description={deleteConfirmation.description}
                onConfirm={deleteConfirmation.action}
                confirmText="Delete"
                variant="destructive"
            />

            <div className="fixed inset-0 z-50 flex items-center justify-center">
                <div
                    className="absolute inset-0 bg-black/40"
                    onClick={onClose}
                />

                <div className="relative w-[96%] max-w-6xl overflow-hidden rounded-lg bg-white shadow-lg">
                    {/* HEADER */}
                    <div className="flex items-center justify-between border-b bg-gray-100 px-6 py-4">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Manage Permissions
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                View and manage all system permissions organized by module
                            </p>
                        </div>
                        <button onClick={onClose}>
                            <IconAssets
                                name="Round close"
                                className="h-5 w-5 text-gray-500 hover:text-gray-700"
                            />
                        </button>
                    </div>

                    {/* SEARCH & ACTIONS */}
                    <div className="border-b bg-gray-50 px-6 py-4">
                        <div className="flex items-center justify-between gap-4">
                            {/* Search */}
                            <div className="relative flex-1 max-w-md">
                                <IconAssets
                                    name="search"
                                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    placeholder="Search permissions or modules..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border rounded-md text-sm"
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={expandAll}
                                    className="text-sm text-gray-600 hover:text-gray-800 px-3 py-1 border rounded"
                                >
                                    Expand All
                                </button>
                                <button
                                    onClick={collapseAll}
                                    className="text-sm text-gray-600 hover:text-gray-800 px-3 py-1 border rounded"
                                >
                                    Collapse All
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* BODY */}
                    <div className="max-h-[60vh] overflow-y-auto p-6">
                        {filteredResources.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                <IconAssets name="search" className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                                <p>No permissions found</p>
                                {searchQuery && (
                                    <p className="text-sm mt-1">
                                        Try a different search term
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {filteredResources.map(([resource, perms]) => {
                                    const groupedByBase = getGroupedByBase(perms);

                                    return (
                                        <div
                                            key={resource}
                                            className="border rounded-lg overflow-hidden"
                                        >
                                            {/* Resource Header */}
                                            <div className="bg-gray-50 hover:bg-gray-100 transition-colors">
                                                <div className="px-4 py-3 flex items-center justify-between">
                                                    <button
                                                        onClick={() => toggleResource(resource)}
                                                        className="flex items-center gap-3 flex-1 text-left"
                                                    >
                                                        <IconAssets
                                                            name="chevron-down"
                                                            className={`w-4 h-4 text-gray-500 transition-transform ${expandedResources[resource] ? 'rotate-180' : ''
                                                                }`}
                                                        />
                                                        <span className="font-semibold text-gray-800">
                                                            {resource.toUpperCase()}
                                                        </span>
                                                        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border">
                                                            {perms.length} permissions
                                                        </span>
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDeleteModule(resource, perms.length);
                                                        }}
                                                        className="text-red-600 hover:text-red-800 flex items-center gap-1 text-sm px-3 py-1 border border-red-200 rounded hover:bg-red-50 transition-colors"
                                                        title="Delete entire module"
                                                    >
                                                        <IconAssets name="Trash" className="w-4 h-4" />
                                                        Delete Module
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Resource Content */}
                                            {expandedResources[resource] && (
                                                <div className="bg-white border-t">
                                                    {Object.entries(groupedByBase).map(([baseName, data], index) => (
                                                        <div
                                                            key={baseName}
                                                            className={`px-4 py-4 ${index !== Object.entries(groupedByBase).length - 1
                                                                ? 'border-b border-gray-100'
                                                                : ''
                                                                }`}
                                                        >
                                                            <h4 className="font-medium text-gray-700 mb-3">
                                                                {baseName.split('_').map(word =>
                                                                    word.charAt(0).toUpperCase() + word.slice(1)
                                                                ).join(' ')}
                                                            </h4>
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                                                                {['create', 'read', 'update', 'delete'].map((action) => {
                                                                    const perm = data.actions[action];
                                                                    return (
                                                                        <div
                                                                            key={action}
                                                                            className={`group flex items-center justify-between p-3 rounded-lg border transition-all ${perm
                                                                                ? 'bg-green-50 border-green-200 hover:bg-green-100'
                                                                                : 'bg-gray-50 border-gray-200'
                                                                                }`}
                                                                        >
                                                                            <div className="flex items-center gap-2">
                                                                                {perm ? (
                                                                                    <>
                                                                                        <span className="text-green-600 font-bold">✓</span>
                                                                                        <span className="text-sm font-medium text-gray-700">
                                                                                            {action.charAt(0).toUpperCase() + action.slice(1)}
                                                                                        </span>
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                        <span className="text-gray-300">—</span>
                                                                                        <span className="text-sm text-gray-400">
                                                                                            {action.charAt(0).toUpperCase() + action.slice(1)}
                                                                                        </span>
                                                                                    </>
                                                                                )}
                                                                            </div>
                                                                            {perm && (
                                                                                <button
                                                                                    onClick={() => handleDeletePermission(perm)}
                                                                                    className="opacity-0 group-hover:opacity-100 text-red-600 hover:text-red-800 transition-opacity"
                                                                                    title="Delete this permission"
                                                                                >
                                                                                    <IconAssets name="Trash" className="w-4 h-4" />
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* FOOTER */}
                    <div className="flex justify-between items-center border-t px-6 py-4 bg-gray-50">
                        <div className="text-sm text-gray-600">
                            Total: {permissions.length} permissions across {Object.keys(groupedPermissions).length} modules
                        </div>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md text-sm transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}