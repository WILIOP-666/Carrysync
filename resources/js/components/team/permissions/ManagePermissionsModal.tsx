import { IconAssets } from '@/components/icon-assets';
import { router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2 } from 'lucide-react';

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
                    replace: true,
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
                    replace: true,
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

                <div className="relative w-[96%] max-w-5xl overflow-hidden rounded-lg bg-white shadow-lg">
                    {/* HEADER */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-hard bg-crm-grey-backdrop px-6 py-4">
                        <div>
                            <h2 className="text-lg font-semibold text-crm-grey-h1">
                                Manage Permissions
                            </h2>
                            <p className="text-sm text-crm-grey-h2 mt-1">
                                View and manage all system permissions organized by module
                            </p>
                        </div>
                        <button onClick={onClose}>
                            <IconAssets
                                name="Round close"
                                className="h-5 w-5 text-crm-grey-muted-text hover:text-crm-grey-h2"
                            />
                        </button>
                    </div>

                    {/* SEARCH & ACTIONS */}
                    <div className="border-b border-crm-stroke-hard bg-crm-selected-table px-6 py-4">
                        <div className="flex items-center justify-between gap-4">
                            {/* Search */}
                            <div className="relative flex-1 max-w-md">
                                <IconAssets
                                    name="search"
                                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-crm-grey-muted-text"
                                />
                                <Input
                                    type="text"
                                    placeholder="Search permissions or modules..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 h-9 border border-crm-stroke-hard bg-crm-grey-input shadow-none rounded-md text-sm focus:outline-none focus:border-crm-primary-normal focus:ring-1 focus:ring-crm-primary-normal"
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={expandAll}
                                    className="text-sm text-crm-grey-h2 hover:text-crm-grey-h1 px-3 py-1 border border-crm-stroke-hard rounded bg-white hover:bg-crm-grey-backdrop transition-colors"
                                >
                                    Expand All
                                </button>
                                <button
                                    onClick={collapseAll}
                                    className="text-sm text-crm-grey-h2 hover:text-crm-grey-h1 px-3 py-1 border border-crm-stroke-hard rounded bg-white hover:bg-crm-grey-backdrop transition-colors"
                                >
                                    Collapse All
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* BODY */}
                    <div className="max-h-[60vh] overflow-y-auto p-6 bg-crm-main-fill-bg">
                        {filteredResources.length === 0 ? (
                            <div className="text-center py-12 text-crm-grey-muted-text">
                                <IconAssets name="search" className="w-12 h-12 mx-auto mb-3 text-crm-grey-muted-text opacity-50" />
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
                                            <div className="bg-crm-grey-backdrop hover:bg-crm-stroke-light transition-colors border-b border-crm-stroke-light">
                                                <div className="px-4 py-3 flex items-center justify-between">
                                                    <button
                                                        onClick={() => toggleResource(resource)}
                                                        className="flex items-center gap-3 flex-1 text-left"
                                                    >
                                                        <IconAssets
                                                            name="chevron-down"
                                                            className={`w-4 h-4 text-crm-grey-muted-text transition-transform ${expandedResources[resource] ? 'rotate-180' : ''
                                                                }`}
                                                        />
                                                        <span className="font-semibold text-crm-grey-h1 text-sm">
                                                            {resource.toUpperCase()}
                                                        </span>
                                                        <span className="text-xs text-crm-grey-h4 bg-white px-2 py-1 rounded border border-crm-stroke-hard">
                                                            {perms.length} permissions
                                                        </span>
                                                    </button>
                                                    <Button
                                                        variant="outline"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDeleteModule(resource, perms.length);
                                                        }}
                                                        className="h-8 gap-1.5 text-crm-danger-600 hover:text-crm-danger-700 text-sm px-3 border-crm-danger-200 hover:bg-crm-danger-50 transition-colors shadow-none"
                                                        title="Delete entire module"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                        Delete Module
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Resource Content */}
                                            {expandedResources[resource] && (
                                                <div className="bg-white border-t">
                                                    {Object.entries(groupedByBase).map(([baseName, data], index) => (
                                                        <div
                                                            key={baseName}
                                                            className={`px-4 py-4 ${index !== Object.entries(groupedByBase).length - 1
                                                                ? 'border-b border-crm-stroke-light'
                                                                : ''
                                                                }`}
                                                        >
                                                            <h4 className="font-medium text-crm-grey-h2 text-sm mb-3">
                                                                {baseName.split('_').map(word =>
                                                                    word.charAt(0).toUpperCase() + word.slice(1)
                                                                ).join(' ')}
                                                            </h4>
                                                            {/* Grid diubah menjadi flex-wrap dengan max-width per elemen agar seragam dan tidak melar ke samping */}
                                                            <div className="flex flex-wrap gap-3">
                                                                {['create', 'read', 'update', 'delete'].map((action) => {
                                                                    const perm = data.actions[action];
                                                                    return (
                                                                        <div
                                                                            key={action}
                                                                            className={`group flex items-center justify-between p-3 rounded-lg border transition-all flex-1 min-w-[140px] max-w-[300px] ${perm
                                                                                ? 'bg-crm-success-50 border-crm-success-200 hover:bg-crm-success-100'
                                                                                : 'bg-crm-grey-backdrop border-crm-stroke-light'
                                                                                }`}
                                                                        >
                                                                            <div className="flex items-center gap-2">
                                                                                {perm ? (
                                                                                    <>
                                                                                        <span className="text-crm-success-600 font-bold">✓</span>
                                                                                        <span className="text-sm font-medium text-crm-success-700">
                                                                                            {action.charAt(0).toUpperCase() + action.slice(1)}
                                                                                        </span>
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                        <span className="text-crm-stroke-hard font-bold">—</span>
                                                                                        <span className="text-sm text-crm-grey-muted-text">
                                                                                            {action.charAt(0).toUpperCase() + action.slice(1)}
                                                                                        </span>
                                                                                    </>
                                                                                )}
                                                                            </div>
                                                                            {perm && (
                                                                                <button
                                                                                    onClick={() => handleDeletePermission(perm)}
                                                                                    className="opacity-0 group-hover:opacity-100 text-crm-danger-600 hover:text-crm-danger-700 transition-opacity"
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
                    <div className="flex justify-between items-center border-t border-crm-stroke-hard px-6 py-4 bg-crm-selected-table">
                        <div className="text-sm text-crm-grey-h2">
                            Total: {permissions.length} permissions across {Object.keys(groupedPermissions).length} modules
                        </div>
                        <button
                            onClick={onClose}
                            className="px-6 py-2 rounded-md border border-crm-stroke-hard bg-white text-crm-grey-h2 text-sm font-medium hover:bg-crm-grey-backdrop shadow-sm transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}