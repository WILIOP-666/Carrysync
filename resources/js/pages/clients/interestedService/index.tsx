import { Plus, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import AddServiceModal from './create';
import EditServiceSheet from './edit';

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

// DATA HARDCODE (Dummy Data untuk visualisasi Gambar)
const interestedServices = [
    {
        id: 1,
        name: 'Australia Education International',
        workflow: 'Workflow',
        partner: '[Partner Name]',
        product: '[Product Name]',
        startDate: '20-10-2026',
        winDate: '20-10-2026',
        status: 'In Draft'
    },
    {
        id: 2,
        name: 'Australia Education International',
        workflow: 'Workflow',
        partner: '[Partner Name]',
        product: '[Product Name]',
        startDate: '20-10-2026',
        winDate: '20-10-2026',
        status: 'In Draft'
    },
    {
        id: 3,
        name: 'Australia Education International',
        workflow: 'Workflow',
        partner: '[Partner Name]',
        product: '[Product Name]',
        startDate: '20-10-2026',
        winDate: '20-10-2026',
        status: 'In Draft'
    }
];

interface Props {
    services?: any[];
}

export default function InterestedServices({ services = [] }: Props) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
    const [selectedService, setSelectedService] = useState<any>(null);

    // Gunakan data dummy jika props services kosong (untuk keperluan demo ini)
    const displayServices = services.length > 0 ? services : interestedServices;
    // const displayServices = services; // Gunakan baris ini nanti jika ingin logic real empty state

    const handleEdit = (service: any) => {
        setSelectedService(service);
        setIsEditSheetOpen(true);
    };

    return (
        <div className="p-6 pr-14">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-gray-900">Interested Service</h2>
                    <Badge variant="secondary" className="bg-gray-100 text-gray-600 hover:bg-gray-100">
                        {interestedServices.length}
                    </Badge>
                </div>
                <Button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-indigo-600 shadow-sm hover:bg-indigo-700"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    New Service
                </Button>
            </div>

            {/* List or Empty State */}
            {displayServices.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                    <EmptyStateIllustration />
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">No interested services yet</h3>
                    <p className="text-sm text-gray-500 mb-6 text-center max-w-sm">
                        Start tracking services you're interested in by creating your first record.
                    </p>
                    <Button onClick={() => setIsAddModalOpen(true)} variant="outline">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Record
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {displayServices.map((service) => (
                        <Card key={service.id} className="p-4 hover:shadow-md transition-shadow">
                            {/* Card Header */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="3" width="18" height="18" rx="2" />
                                            <path d="M9 3v18" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-1">{service.name}</h3>
                                        <p className="text-xs text-gray-500">{service.serviceId}</p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-gray-400 hover:text-gray-600"
                                    onClick={() => handleEdit(service)}
                                >
                                    <Pencil className="w-4 h-4" />
                                </Button>
                            </div>

                            {/* Card Body */}
                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Partner</span>
                                    <span className="font-medium text-gray-900 truncate max-w-[120px]">{service.partner}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Product</span>
                                    <span className="font-medium text-gray-900 truncate max-w-[120px]">{service.product}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Exp. Win Date</span>
                                    <span className="font-medium text-gray-900">{service.winDate}</span>
                                </div>
                            </div>

                            {/* Card Footer */}
                            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                                <span className="text-xs text-gray-500">Status</span>
                                {/* REUSE: Badge Component */}
                                <Badge variant="outline" className="bg-gray-50 text-gray-600 font-medium border-gray-200 text-[10px] px-2 py-0.5">
                                    {service.status}
                                </Badge>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <AddServiceModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />

            <EditServiceSheet
                isOpen={isEditSheetOpen}
                onClose={() => setIsEditSheetOpen(false)}
                serviceData={selectedService}
            />
        </div>
    );
}