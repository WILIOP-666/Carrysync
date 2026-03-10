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
    const buttonColor = isDeactivating ? "bg-crm-danger-600 hover:bg-crm-danger-700" : "bg-crm-success-600 hover:bg-crm-success-700";
    const buttonText = isDeactivating ? "Inactive" : "Active";

    return (
        <div className="fixed inset-0 z-100 flex items-start justify-center pt-24 p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel}></div>

            {/* Modal Content */}
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-[500px] p-6 animate-in zoom-in-95 duration-200">
                <h3 className="text-xl font-semibold text-crm-grey-h1 mb-2">{title}</h3>
                <p className="text-crm-grey-h2 mb-8">
                    Are you sure you want to set <span className="font-bold text-crm-grey-h1">"{data.itemName}"</span> {itemLabel.toLowerCase()} to <span className="font-bold text-crm-grey-h1">{isDeactivating ? "inactive" : "active"}</span>?
                </p>

                <div className="flex items-center justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-crm-grey-h2 bg-white border border-crm-stroke-hard rounded-md hover:bg-crm-grey-backdrop transition-colors"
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
