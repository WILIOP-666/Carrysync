import { useRef, useEffect } from 'react';

// Confirmation Modal (Unified)
const ConfirmationModal = ({
    isOpen,
    data,
    itemLabel = "Item", // Default fallback
    onCancel,
    onConfirm
}: {
    isOpen: boolean,
    data: { id: number, newStatus: string, itemName: string } | null,
    itemLabel?: string,
    onCancel: () => void,
    onConfirm: () => void
}) => {
    if (!isOpen || !data) return null;

    const isDeactivating = data.newStatus === 'Inactive';
    const title = isDeactivating ? "Deactivate" : "Activate";
    const buttonColor = isDeactivating ? "bg-[#EF4444] hover:bg-[#DC2626]" : "bg-[#4CAF50] hover:bg-[#43A047]";
    const buttonText = isDeactivating ? "Inactive" : "Active";

    return (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel}></div>

            {/* Modal Content */}
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-[500px] p-6 animate-in zoom-in-95 duration-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 mb-8">
                    Are you sure you want to set <span className="font-bold text-gray-900">"{data.itemName}"</span> {itemLabel.toLowerCase()} to <span className="font-bold text-gray-900">{isDeactivating ? "inactive" : "active"}</span>?
                </p>

                <div className="flex items-center justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`px-4 py-2 text-sm font-medium text-white rounded-md shadow-sm transition-colors ${buttonColor}`}
                    >
                        {buttonText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
