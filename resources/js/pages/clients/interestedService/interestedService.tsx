import { Plus, Pencil } from 'lucide-react';
import { useState } from 'react';
import AddServiceModal from './addServiceModal';
import EditServiceSheet from './editServiceSheet';
// Import komponen baru

// Ilustrasi Empty State (Tetap sama)
const EmptyStateIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-4">
        <rect x="30" y="20" width="60" height="80" rx="4" fill="#F2F4F7" />
        <rect x="30" y="20" width="60" height="80" rx="4" stroke="#D0D5DD" strokeWidth="2" />
        <rect x="40" y="35" width="40" height="6" rx="3" fill="#D0D5DD" />
        <rect x="40" y="50" width="30" height="4" rx="2" fill="#EAECF0" />
        <rect x="40" y="60" width="35" height="4" rx="2" fill="#EAECF0" />
        <rect x="40" y="70" width="25" height="4" rx="2" fill="#EAECF0" />
        <circle cx="25" cy="25" r="8" stroke="#E45698" strokeWidth="2" fill="none" opacity="0.8" />
    </svg>
);

// DATA HARDCODE (Dummy Data untuk visualisasi Gambar 1)
const DUMMY_SERVICES = [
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
    const displayServices = services.length > 0 ? services : DUMMY_SERVICES;
    // const displayServices = services; // Gunakan baris ini nanti jika ingin logic real empty state

    const handleEdit = (service: any) => {
        setSelectedService(service);
        setIsEditSheetOpen(true);
    };

    return (
        <div className="p-6 relative">

            {/* Header dengan tombol ADD */}
            <div className="flex justify-end mb-6 pr-8">
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 rounded px-6 py-2 text-sm font-bold text-white  transition-colors uppercase bg-indigo-600 shadow-sm hover:bg-indigo-700"
                >
                    <Plus className="h-4 w-4" strokeWidth={3} />
                    Add
                </button>
            </div>

            {/* Content Area */}
            {displayServices.length === 0 ? (
                // --- EMPTY STATE ---
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-lg border border-dashed border-gray-300 min-h-[400px]">
                    <EmptyStateIllustration />
                    <h3 className="text-gray-500 text-sm font-medium mb-1">
                        Looks like you haven't created any records yet.
                    </h3>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="text-[#4CABF5] text-sm font-medium hover:underline"
                    >
                        Create one.
                    </button>
                </div>
            ) : (
                // --- GRID DATA VIEW (Gambar 1) ---
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayServices.map((service) => (
                        <div
                            key={service.id}
                            className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow relative"
                        >
                            {/* Header Card: Title & Edit Icon */}
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 leading-tight">
                                        {service.name}
                                    </h4>
                                    <span className="text-xs text-gray-400 font-normal">
                                        {service.workflow}
                                    </span>
                                </div>
                                <button
                                    onClick={() => handleEdit(service)}
                                    className="p-1.5 border border-blue-200 rounded text-[#6363AE] hover:bg-blue-50 transition-colors"
                                >
                                    <Pencil className="w-3.5 h-3.5" />
                                </button>
                            </div>

                            {/* Details: Partner & Product */}
                            <div className="mb-6 space-y-1">
                                <p className="text-sm text-[#6363AE] font-medium">{service.partner}</p>
                                <p className="text-sm text-[#6363AE] font-medium">{service.product}</p>
                            </div>

                            {/* Dates */}
                            <div className="space-y-1 mb-6">
                                <div className="flex items-center text-xs text-gray-500">
                                    <span className="w-28 text-gray-400">Expected Start Date:</span>
                                    <span className="font-medium text-gray-600">{service.startDate}</span>
                                </div>
                                <div className="flex items-center text-xs text-gray-500">
                                    <span className="w-28 text-gray-400">Expected Win Date:</span>
                                    <span className="font-medium text-gray-600">{service.winDate}</span>
                                </div>
                            </div>

                            {/* Footer: Status Badge */}
                            <div className="pt-4 border-t border-gray-100 flex items-center gap-2">
                                <span className="text-xs text-gray-400">Status</span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                    {service.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Tambah (Yang sudah dibuat sebelumnya) */}
            <AddServiceModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />

            {/* Slide-over Edit (Komponen Baru) */}
            <EditServiceSheet
                isOpen={isEditSheetOpen}
                onClose={() => setIsEditSheetOpen(false)}
                serviceData={selectedService}
            />
        </div>
    );
}