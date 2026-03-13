import { Plus } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Pagination from '@/components/ui/pagination-svc';
import CustomFilter, { ActiveFilter } from '@/components/client/applicationComponent/customFilter';
import AddServiceModal from './create';
import EditServiceSheet from './edit';
import ServiceCard from '@/components/client/interestedServiceComponent/ServiceCard';

const EmptyStateIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-4">
        {/* ... svg path ... */}
        <rect x="30" y="20" width="60" height="80" rx="4" fill="#F2F4F7" />
        <rect x="30" y="20" width="60" height="80" rx="4" stroke="#D0D5DD" strokeWidth="2" />
        <rect x="40" y="35" width="40" height="6" rx="3" fill="#D0D5DD" />
        <rect x="40" y="50" width="30" height="4" rx="2" fill="#EAECF0" />
        <rect x="40" y="60" width="35" height="4" rx="2" fill="#EAECF0" />
        <rect x="40" y="70" width="25" height="4" rx="2" fill="#EAECF0" />
        <circle cx="25" cy="25" r="8" stroke="#E45698" strokeWidth="2" fill="none" opacity="0.8" />
        <path d="M60 60L70 70" stroke="#D0D5DD" strokeWidth="2" />
    </svg>
);

interface Workflow { id: number; name: string; }
interface Partner  { id: number; name: string; }
interface Product  { id: number; name: string; }
interface OfficeBranch { id: number; name: string; }

interface Props {
    services?:  any[];
    clientId:   number;
    workflows:  Workflow[];
    partners:   Partner[];
    products:   Product[];
    officeBranches: OfficeBranch[];
}

const PAGE_SIZE = 9;

export default function InterestedServices({ services = [], clientId, workflows, partners, products, officeBranches }: Props) {
    const [isAddModalOpen, setIsAddModalOpen]   = useState(false);
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
    const [selectedService, setSelectedService] = useState<any>(null);

    // --- Filter state ---
    const STATUS_FILTERS = ['In Draft', 'Active', 'On Hold', 'Cancelled'] as const;
    const [activeStatuses, setActiveStatuses] = useState<string[]>([]);
    const [activeProducts, setActiveProducts] = useState<string[]>([]);

    const handleFiltersChange = (filters: ActiveFilter[]) => {
        const statusF = filters.find(f => f.field === 'status');
        setActiveStatuses(statusF ? statusF.values : []);

        const productF = filters.find(f => f.field === 'product');
        setActiveProducts(productF ? productF.values : []);
        setCurrentPage(1);
    };

    // --- Pagination state ---
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(9); // Default to 9 (3x3 grid)

    const handleEdit = (service: any) => {
        setSelectedService(service);
        setIsEditSheetOpen(true);
    };

    // Auto-remove any existing service cards that are missing required data
    useEffect(() => {
        const incomplete = services.filter(
            (s) => !s.partner_id || !s.product_id || !s.workflow_id
        );
        incomplete.forEach((s) => {
            router.delete(`/clients/${clientId}/interested-services/${s.id}`, {
                preserveScroll: true,
                preserveState: true,
            });
        });
    }, []);

    // Apply filter
    const filteredServices = useMemo(() => {
        const filtered = services.filter(s => {
            const matchesStatus = activeStatuses.length === 0 || activeStatuses.includes(s.status ?? 'Unknown');
            const matchesProduct = activeProducts.length === 0 || activeProducts.includes(s.product_id?.toString());
            return matchesStatus && matchesProduct;
        });

        // Sort newest to oldest (by id descending)
        return filtered.sort((a, b) => {
            return (b.id || 0) - (a.id || 0);
        });
    }, [services, activeStatuses, activeProducts]);

    // Apply pagination
    const totalPages  = Math.max(1, Math.ceil(filteredServices.length / itemsPerPage));
    const safePage    = Math.min(currentPage, totalPages);
    const pageStart   = (safePage - 1) * itemsPerPage;
    const pagedServices = filteredServices.slice(pageStart, pageStart + itemsPerPage);

    return (
        <div className="px-6 pb-6 pt-2">
            <CustomFilter
                hideSearch
                prefixNode={
                    <>
                        <h2 className="text-lg font-semibold text-gray-900 break-keep whitespace-nowrap">Interested Service</h2>
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600 hover:bg-gray-100">
                            {filteredServices.length}
                        </Badge>
                    </>
                }
                newButtonLabel="New Service"
                setShowModal={setIsAddModalOpen}
                filterFields={[
                    { key: 'status', label: 'Status' },
                    { key: 'product', label: 'Product' }
                ]}
                statusOptions={[
                    { value: 'In Draft', dot: 'bg-blue-500' },
                    { value: 'Active', dot: 'bg-green-500' },
                    { value: 'On Hold', dot: 'bg-orange-500' },
                    { value: 'Cancelled', dot: 'bg-red-500' },
                ]}
                productOptions={products}
                onFiltersChange={handleFiltersChange}
            />

            {/* List or Empty State — grid unchanged */}
            {filteredServices.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                    <EmptyStateIllustration />
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {(activeStatuses.length > 0 || activeProducts.length > 0) ? `No services match the selected filters` : 'No interested services yet'}
                    </h3>
                    <p className="text-sm text-gray-500 mb-6 text-center max-w-sm">
                        {(activeStatuses.length > 0 || activeProducts.length > 0)
                            ? 'Try selecting different filters or clearing them to see all services.'
                            : "Start tracking services you're interested in by creating your first record."}
                    </p>
                    {activeStatuses.length === 0 && activeProducts.length === 0 && (
                        <Button onClick={() => setIsAddModalOpen(true)} variant="outline">
                            <Plus className="w-4 h-4 mr-2" />
                            Create Record
                        </Button>
                    )}
                </div>
            ) : (
                <div className="mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 content-start mb-4">
                        {pagedServices.map((service) => (
                            <ServiceCard
                                key={service.id}
                                service={service}
                                onEdit={handleEdit}
                            />
                        ))}
                    </div>

                    {/* Pagination */}
                    <div className="mt-4">
                        <Pagination
                            currentPage={safePage}
                            totalPages={totalPages}
                            itemsPerPage={itemsPerPage}
                            onPageChange={setCurrentPage}
                            onItemsPerPageChange={(newPerPage) => {
                                setItemsPerPage(newPerPage);
                                // Reset to page 1 if list count shrinks heavily
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                </div>
            )}

            <AddServiceModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                clientId={clientId}
                workflows={workflows}
                partners={partners}
                products={products}
                officeBranches={officeBranches}
            />

            <EditServiceSheet
                isOpen={isEditSheetOpen}
                onClose={() => setIsEditSheetOpen(false)}
                serviceData={selectedService}
                clientId={clientId}
                workflows={workflows}
                partners={partners}
                products={products}
                officeBranches={officeBranches}
            />
        </div>
    );
}