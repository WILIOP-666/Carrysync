import { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import BannerNotification from '@/components/serviceSettingComponent/bannerNotification';
import ConfirmationModal from '@/components/serviceSettingComponent/confirmationModal';
import ServiceTabs from '@/components/serviceSettingComponent/serviceTabs';
import ServiceHeader from '@/components/serviceSettingComponent/serviceHeader';
import ServiceActions from '@/components/serviceSettingComponent/serviceActions';
import ServiceTable from '@/components/serviceSettingComponent/serviceTable';
import { ServiceItem, TabType, FilterStatusType, EditingCell, NotificationState } from '@/components/serviceSettingComponent/types';
import DiscontinueReasons from './discontinueReasons';
import DeleteConfirmationDialog from '@/components/tagsComponent/deleteConfirmationDialog';

// Helper agar TypeScript tidak error pada route()
declare function route(name: string, params?: any): string;

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Settings', href: '/settings/profile' },
    { title: 'Services', href: '/service-settings' },
];

interface PageProps {
    initialData: any[];
    initialTab: TabType;
    masterCategories: string[];
    allData: Record<string, any[]>;
}

export default function ServiceSettings({ initialData, initialTab, masterCategories, allData }: PageProps) {
    const [data, setData] = useState<ServiceItem[]>([]);
    const [dataCache, setDataCache] = useState<Record<string, ServiceItem[]>>(allData || {});
    const [activeTab, setActiveTab] = useState<TabType>(initialTab || 'Products');

    // EFFECT: Format Data dari Backend
    useEffect(() => {
        const formattedData = Array.isArray(initialData) ? initialData.map(item => ({
            id: item.id,
            category: item.category || '-',
            // Mapping Logic:
            type: item.type || item.name || '',  // 'type' dipakai untuk Product
            name: item.name || item.type || '',  // 'name' dipakai untuk Discontinue Reason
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
    const [notification, setNotification] = useState<NotificationState>(null);
    const [pendingStatusChange, setPendingStatusChange] = useState<{ id: number, newStatus: string, itemName: string } | null>(null);
    const [deleteContext, setDeleteContext] = useState<{ id: number, name: string } | null>(null);

    const ITEMS_PER_PAGE = 6;
    const [currentPage, setCurrentPage] = useState(1);
    const jumpToLastPageRef = useRef(false);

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

        router.get('/service-settings', { tab }, {
            preserveState: true,
            preserveScroll: true,
            only: ['initialData', 'initialTab', 'allData']
        });
    };

    const handleDelete = (id: number, name: string) => {
        setDeleteContext({ id, name });
    };

    const handleConfirmDelete = () => {
        if (!deleteContext) return;
        const { id } = deleteContext;

        const updatedData = data.filter(item => item.id !== id);
        setData(updatedData);
        setDataCache(prev => ({ ...prev, [activeTab]: updatedData }));

        router.delete(`/service-settings/${id}`, {
            data: { tab: activeTab },
            preserveScroll: true,
            onSuccess: () => {
                showNotification('success', 'Item deleted successfully.');
                setDeleteContext(null);
            },
            onError: () => {
                router.reload({ only: ['initialData', 'allData'] });
                showNotification('error', 'Failed to delete item.');
                setDeleteContext(null);
            }
        });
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
            onSuccess: () => {
                setIsAdding(false);
                setNewEntry({ category: defaultCat, type: '', status: 'Active' });

                // Trigger delayed jump to the last page (handled by useEffect)
                jumpToLastPageRef.current = true;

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
        }, { preserveScroll: true });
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

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    };

    // --- LOGIC FILTER & PAGINATION (FIXED: Single Block) ---
    let processedData = [...data];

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
        // Akses properti 'name' aman karena sudah ditambahkan di interface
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

    // Handle delayed jump to last page (after adding new item)
    useEffect(() => {
        if (jumpToLastPageRef.current) {
            const newTotalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
            if (newTotalPages > 0) {
                setCurrentPage(newTotalPages);
            }
            jumpToLastPageRef.current = false;
        }
    }, [filteredData.length]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Service Settings" />
            <BannerNotification notification={notification} onClose={() => setNotification(null)} />
            <ConfirmationModal
                isOpen={!!pendingStatusChange}
                data={pendingStatusChange}
                itemLabel={activeTab === 'Products' ? 'Product Type' : activeTab === 'Partners' ? 'Partner Type' : 'Item'}
                onCancel={() => setPendingStatusChange(null)}
                onConfirm={confirmStatusChange}
            />

            <DeleteConfirmationDialog
                open={!!deleteContext}
                onOpenChange={(open) => !open && setDeleteContext(null)}
                title={`Delete ${activeTab === 'Products' ? 'Product' : 'Partner'}`}
                description={`Are you sure you want to delete the ${activeTab === 'Products' ? 'product' : 'partner'} "${deleteContext?.name}"?`}
                onConfirm={handleConfirmDelete}
            />

            <div className="flex flex-col w-full min-h-screen bg-white pb-10">
                <ServiceTabs activeTab={activeTab} setActiveTab={(val) => handleTabChange(val)} />
                <ServiceHeader activeTab={activeTab} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

                <div className="px-8 py-6 bg-white flex-1">
                    {activeTab === 'Discontinue' ? (
                        <>
                            <div className="mb-6">
                                <Button
                                    className="bg-[#5c5c9a] hover:bg-[#4a4a8a] text-white shadow-sm font-medium px-6 rounded-md h-10"
                                    onClick={() => setIsAddingReason(true)}
                                >
                                    <Plus className="size-5 mr-2" /> Add New
                                </Button>
                            </div>
                            <DiscontinueReasons
                                // FIX: Map data ServiceItem ke ReasonItem agar tipe cocok
                                initialReasons={filteredData.map(d => ({
                                    id: d.id,
                                    name: d.type || d.name || '', // Pastikan selalu string
                                    isActive: d.status === 'Active' // Konversi string status ke boolean
                                }))}
                                isAdding={isAddingReason}
                                setIsAdding={setIsAddingReason}
                                onShowNotification={showNotification}
                            />
                        </>
                    ) : (
                        <>
                            <ServiceActions setIsAdding={setIsAdding} filterStatus={filterStatus} setFilterStatus={setFilterStatus} />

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
                                onDeleteItem={(id) => {
                                    const item = data.find(i => i.id === id);
                                    handleDelete(id, item?.type || item?.name || 'Item');
                                }}
                            />
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}