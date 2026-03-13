import { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import HeaderContent from '@/components/ui/header-content';
import { type BreadcrumbItem } from '@/types';
import BannerNotification from '@/components/common/banner-notification';
import ConfirmationModal from '@/components/serviceSettingComponent/confirmationModal';
import ServiceTabs from '@/components/serviceSettingComponent/serviceTabs';
import ServiceHeader from '@/components/serviceSettingComponent/serviceHeader';
import ServiceActions from '@/components/serviceSettingComponent/serviceActions';
import ServiceTable from '@/components/serviceSettingComponent/serviceTable';
import { ServiceItem, TabType, FilterStatusType, EditingCell } from '@/components/serviceSettingComponent/types';
import DiscontinueReasons from '../../components/serviceSettingComponent/discontinueReasons';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { useNotification } from '@/contexts/NotificationContext';

// Helper to prevent TypeScript error on route()
declare function route(name: string, params?: any): string;

interface PageProps {
    initialData: any[];
    initialTab: TabType;
    masterCategories: string[];
    allData: Record<string, any[]>;
}

function ServiceSettingsContent({ initialData, initialTab, masterCategories, allData }: PageProps) {
    const [data, setData] = useState<ServiceItem[]>([]);
    const [dataCache, setDataCache] = useState<Record<string, ServiceItem[]>>(allData || {});
    const [activeTab, setActiveTab] = useState<TabType>(initialTab || 'Products');

    // EFFECT: Format Data from Backend
    useEffect(() => {
        const formattedData = Array.isArray(initialData) ? initialData.map(item => ({
            id: item.id,
            category: item.category || '-',
            // Mapping Logic:
            type: item.type || item.name || '',  // 'type' used for Product
            name: item.name || item.type || '',  // 'name' used for Discontinue Reason
            status: item.status || (item.isActive ? 'Active' : 'Inactive'),
            isActive: !!item.isActive
        })) : [];

        setData(formattedData);
        if (initialTab) {
            setActiveTab(initialTab);
            setDataCache(prev => ({ ...prev, [initialTab]: formattedData }));
        }
    }, [initialData, initialTab]);

    // --- STATE UI ---
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<FilterStatusType>('All');
    const [sortConfig, setSortConfig] = useState<{ key: keyof ServiceItem; direction: 'asc' | 'desc' } | null>(null);
    const [isAdding, setIsAdding] = useState(false);
    const [isAddingReason, setIsAddingReason] = useState(false);

    const defaultCat = masterCategories && masterCategories.length > 0 ? masterCategories[0] : '';
    const [newEntry, setNewEntry] = useState({ category: defaultCat, type: '', status: 'Active' });

    const [editingCell, setEditingCell] = useState<EditingCell>(null);
    const { showNotification } = useNotification();
    const [pendingStatusChange, setPendingStatusChange] = useState<{ id: number, newStatus: string, itemName: string } | null>(null);
    const [deleteContext, setDeleteContext] = useState<{ type: 'single' | 'bulk', id?: number, ids?: number[], name?: string } | null>(null);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);

    const ITEMS_PER_PAGE = 10;
    const [currentPage, setCurrentPage] = useState(1);

    // --- HANDLERS ---
    const handleTabChange = (tab: string) => {
        setActiveTab(tab as TabType);
        if (dataCache[tab]) {
            setData(dataCache[tab]);
        } else {
            setData([]);
        }

        setSearchQuery('');
        setFilterStatus('All');
        setCurrentPage(1);
        setIsAdding(false);
        setIsAddingReason(false);
        setSelectedItems([]);

        router.get('/service-settings', { tab }, {
            preserveState: true,
            preserveScroll: true,
            only: ['initialData', 'initialTab', 'allData']
        });
    };

    const handleDelete = (id: number, name: string) => {
        setDeleteContext({ type: 'single', id, name });
    };

    const handleBulkDelete = () => {
        if (selectedItems.length === 0) return;
        setDeleteContext({ type: 'bulk', ids: selectedItems });
    };

    const getDeleteDescription = () => {
        if (!deleteContext) return '';
        if (deleteContext.type === 'single') {
            return `Are you sure you want to delete "${deleteContext.name}"?`;
        }
        return `Are you sure you want to delete ${deleteContext.ids?.length} selected items?`;
    };

    const handleConfirmDelete = () => {
        if (!deleteContext) return;

        if (deleteContext.type === 'single' && deleteContext.id) {
            const { id } = deleteContext;
            const updatedData = data.filter(item => item.id !== id);
            setData(updatedData);
            setDataCache(prev => ({ ...prev, [activeTab]: updatedData }));

            router.delete(`/service-settings/${id}`, {
                data: { tab: activeTab },
                preserveScroll: true,
                replace: true,
                onSuccess: () => {
                    showNotification('success', 'Item Deleted Successfully.');
                    setSelectedItems(prev => prev.filter(i => i !== id));
                    setDeleteContext(null);
                },
                onError: () => {
                    router.reload({ only: ['initialData', 'allData'] });
                    showNotification('error', 'Failed to Delete Item.');
                    setDeleteContext(null);
                }
            });
        } else if (deleteContext.type === 'bulk' && deleteContext.ids) {
            router.post('/service-settings/bulk-delete', {
                ids: deleteContext.ids,
                tab: activeTab
            }, {
                preserveScroll: true,
                replace: true,
                onSuccess: () => {
                    showNotification('success', 'Selected items deleted successfully.');

                    const updatedData = data.filter(item => !deleteContext.ids?.includes(item.id));
                    setData(updatedData);
                    setDataCache(prev => ({ ...prev, [activeTab]: updatedData }));

                    setSelectedItems([]);
                    setDeleteContext(null);
                },
                onError: (errors) => {
                    showNotification('error', errors.error || 'Failed to delete selected items');
                    setDeleteContext(null);
                }
            });
        }
    };

    const handleSaveNew = () => {
        if (!newEntry.category || !newEntry.type.trim()) {
            showNotification('error', 'Please fill in all required fields.');
            return;
        }
        router.post('/service-settings', {
            tab: activeTab,
            category: newEntry.category,
            type: newEntry.type,
            status: newEntry.status
        }, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
            onSuccess: () => {
                setIsAdding(false);
                setNewEntry({ category: defaultCat, type: '', status: 'Active' });

                // Instead of jumping to the last page, return to Page 1 because new items are added to the top
                setCurrentPage(1);

                showNotification('success', 'Item Added Successfully.');
            },
            onError: () => showNotification('error', 'Failed to add item.')
        });
    };

    const updateItem = (id: number, field: string, value: any) => {
        if (field === 'status') {
            const item = data.find(i => i.id === id);
            if (item && item.status === value) return;
            setPendingStatusChange({ id, newStatus: value, itemName: item ? item.type : 'Item' });
            return;
        }

        const updatedData = data.map(item =>
            item.id === id ? { ...item, [field]: value } : item
        );
        setData(updatedData);
        setDataCache(prev => ({ ...prev, [activeTab]: updatedData }));

        router.put(`/service-settings/${id}`, {
            tab: activeTab,
            field: field,
            value: value
        }, {
            preserveScroll: true,
            replace: true
        });
    };

    const confirmStatusChange = () => {
        if (!pendingStatusChange) return;
        const { id, newStatus } = pendingStatusChange;
        const updatedData = data.map(item =>
            item.id === id ? { ...item, status: newStatus } : item
        );
        setData(updatedData);
        setDataCache(prev => ({ ...prev, [activeTab]: updatedData }));

        router.put(`/service-settings/${id}`, {
            tab: activeTab,
            field: 'status',
            value: newStatus
        }, {
            preserveScroll: true,
            replace: true,
            onSuccess: () => {
                showNotification('success', 'Status Updated Successfully.');
                setPendingStatusChange(null);
            }
        });
    };

    const handleSort = (key: keyof ServiceItem) => {
        setSortConfig((current) => {
            if (current?.key === key) {
                if (current.direction === 'asc') return { key, direction: 'desc' };
                if (current.direction === 'desc') return null;
            }
            return { key, direction: 'asc' };
        });
    };

    // --- LOGIC FILTER & PAGINATION (FIXED: Single Block) ---
    const processedData = [...data];

    // 1. Sorting
    if (sortConfig) {
        processedData.sort((a, b) => {
            const { key, direction } = sortConfig;
            // @ts-ignore
            const aVal = (a[key] || '').toString().toLowerCase();
            // @ts-ignore
            const bVal = (b[key] || '').toString().toLowerCase();
            if (aVal < bVal) return direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    }

    // 2. Filtering
    const filteredData = processedData.filter(item => {
        // 'name' property access is safe because it's added in the interface
        const text = (item.type || item.name || '') + (item.category || '');
        const matchesSearch = text.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'All' || item.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    // 3. Pagination
    const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
    const paginatedData = filteredData.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    // Auto-Pagination Logic: Redirect to previous page if current page is empty
    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        } else if (totalPages === 0 && currentPage !== 1) {
            setCurrentPage(1);
        }
    }, [totalPages, currentPage]);

    // Handle delayed jump to last page (after adding new item) - DELETED

    return (
        <>
            <Head title="Service Settings" />
            <HeaderContent title="Service Settings" iconName="service-bold" searchQuery={searchQuery} onSearchChange={setSearchQuery} />

            <ConfirmationModal
                isOpen={!!pendingStatusChange}
                data={pendingStatusChange}
                itemLabel={activeTab === 'Products' ? 'Product Type' : activeTab === 'Partners' ? 'Partner Type' : 'Item'}
                onCancel={() => setPendingStatusChange(null)}
                onConfirm={confirmStatusChange}
            />

            <ConfirmationDialog
                open={!!deleteContext}
                onOpenChange={(open) => !open && setDeleteContext(null)}
                title={deleteContext?.type === 'bulk' ? `Delete ${activeTab}` : `Delete ${activeTab === 'Products' ? 'Product' : 'Partner'}`}
                description={getDeleteDescription()}
                onConfirm={handleConfirmDelete}
            />

            <div className="flex flex-col w-full min-h-screen bg-white pb-10">
                <ServiceTabs activeTab={activeTab} setActiveTab={(val) => handleTabChange(val)} />
                <ServiceHeader
                    activeTab={activeTab}
                    selectedCount={activeTab !== 'Discontinue' ? selectedItems.length : 0}
                    onBulkDelete={handleBulkDelete}
                />

                <div className="px-8 py-6 bg-white flex-1">
                    {activeTab === 'Discontinue' ? (
                        <>
                            <div className="mb-6 flex gap-4">
                                <Button
                                    className="bg-crm-primary-normal hover:bg-crm-primary-dark-hover text-white shadow-sm font-medium px-6 rounded-md h-10"
                                    onClick={() => setIsAddingReason(true)}
                                >
                                    <Plus className="size-5 mr-2" /> Add New
                                </Button>
                            </div>
                            <DiscontinueReasons
                                // FIX: Map ServiceItem data to ReasonItem to match types
                                initialReasons={filteredData.map(d => ({
                                    id: d.id,
                                    name: d.type || d.name || '', // Ensure it is always a string
                                    isActive: d.status === 'Active' // Convert status string to boolean
                                }))}
                                isAdding={isAddingReason}
                                setIsAdding={setIsAddingReason}
                                onShowNotification={showNotification}
                            />
                        </>
                    ) : (
                        <>
                            <ServiceActions
                                setIsAdding={setIsAdding}
                                filterStatus={filterStatus}
                                setFilterStatus={setFilterStatus}
                            />

                            <ServiceTable
                                data={paginatedData}
                                sortConfig={sortConfig}
                                onSort={handleSort}
                                editingCell={editingCell}
                                setEditingCell={setEditingCell}
                                onUpdateItem={updateItem}
                                isAdding={isAdding}
                                setIsAdding={setIsAdding}
                                newEntry={newEntry}
                                setNewEntry={setNewEntry}
                                onSaveNew={handleSaveNew}
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                                activeTab={activeTab}
                                masterCategories={masterCategories || []}
                                selectedItems={selectedItems}
                                toggleSelection={(id) => setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
                                toggleSelectAll={() => setSelectedItems(selectedItems.length === filteredData.length ? [] : filteredData.map(d => d.id))}
                                fullDataCount={filteredData.length}
                                onDeleteItem={(id) => {
                                    const item = data.find(i => i.id === id);
                                    handleDelete(id, item?.type || item?.name || 'Item');
                                }}
                            />
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

export default function ServiceSettings(props: PageProps) {
    return (
        <AppLayout breadcrumbs={[]}>
            <ServiceSettingsContent {...props} />
        </AppLayout>
    );
}