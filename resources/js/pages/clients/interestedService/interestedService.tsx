import { Plus } from 'lucide-react';
import { useState } from 'react';
import AddServiceModal from './AddServiceModal';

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

interface Props {
    services?: any[];
}

export default function InterestedServices({ services = [] }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <div className="p-6 relative">

            {/* Header dengan tombol ADD */}
            {/* PERUBAHAN DISINI: pr-8 ditambahkan agar tombol geser ke kiri */}
            <div className="flex justify-end mb-6 pr-8">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 rounded px-6 py-2 text-sm font-bold text-white transition-colors bg-indigo-600 shadow-sm hover:bg-indigo-700 uppercase"
                >
                    <Plus className="h-4 w-4" strokeWidth={3} />
                    Add
                </button>
            </div>

            {/* Content Area */}
            {services.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-lg border border-dashed border-gray-300 min-h-[400px]">
                    <EmptyStateIllustration />

                    <h3 className="text-gray-500 text-sm font-medium mb-1">
                        Looks like you haven't created any records yet.
                    </h3>

                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="text-[#4CABF5] text-sm font-medium hover:underline"
                    >
                        Create one.
                    </button>
                </div>
            ) : (
                <div className="p-4 border rounded bg-gray-50">
                    Data services akan muncul disini...
                </div>
            )}

            <AddServiceModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
}