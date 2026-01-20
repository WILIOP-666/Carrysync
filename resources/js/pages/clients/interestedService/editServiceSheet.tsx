import { X, Calendar, User } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    serviceData: any; // Data yang akan diedit
}

export default function EditServiceSheet({ isOpen, onClose, serviceData }: Props) {
    const [isVisible, setIsVisible] = useState(false);

    // Animasi slide-in
    useEffect(() => {
        if (isOpen) {
            setIsVisible(true);
        } else {
            setTimeout(() => setIsVisible(false), 300); // Tunggu animasi selesai sebelum unmount logika
        }
    }, [isOpen]);

    if (!isOpen && !isVisible) return null;

    // Helper classes untuk styling form
    const labelClass = "block text-xs font-semibold text-gray-700 mb-1.5";
    const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6363AE] focus:border-transparent bg-white";

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop (Background Gelap) */}
            <div
                className={`fixed inset-0 bg-black/30 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />

            {/* Slide-over Panel */}
            <div
                className={`relative w-full max-w-xl h-full bg-white shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                {/* 1. HEADER */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-200 rounded-full">
                            {/* Icon placeholder untuk Application */}
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="3" y1="9" x2="21" y2="9"></line>
                                <line x1="9" y1="21" x2="9" y2="9"></line>
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">
                            {serviceData?.name || 'Application Name'}
                        </h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* 2. META INFO (Added By, Status) - Seperti Gambar 2 */}
                <div className="px-6 py-4 border-b border-gray-200 bg-white">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-xs text-gray-500 space-y-1">
                            <p>Added By</p>
                            <p>Added On</p>
                            <p>Status</p>
                        </div>
                        <div className="text-xs text-gray-900 font-medium space-y-1 text-right">
                            <div className="flex items-center justify-end gap-2">
                                <span className="text-gray-900">Nisha Giri Puri</span>
                                <div className="w-5 h-5 rounded-full bg-gray-200 overflow-hidden">
                                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Nisha" alt="avatar" />
                                </div>
                            </div>
                            <p>2024-02-12</p>
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-gray-100 text-gray-600 border border-gray-200">
                                {serviceData?.status || 'In Draft'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. FORM CONTENT (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5">

                    {/* Status & Workflow */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Status</label>
                            <select className={inputClass} defaultValue="In Draft">
                                <option>In Draft</option>
                                <option>Active</option>
                                <option>Completed</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Workflow</label>
                            <input type="text" className={inputClass} defaultValue="Follow Up" />
                        </div>
                    </div>

                    {/* Partner & Branch */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Partner</label>
                            <select className={inputClass} defaultValue="ABC Global Pty Ltd">
                                <option>ABC Global Pty Ltd</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Branch</label>
                            <select className={inputClass} defaultValue="Bali Branch">
                                <option>Bali Branch</option>
                            </select>
                        </div>
                    </div>

                    {/* Product */}
                    <div>
                        <label className={labelClass}>Product</label>
                        <select className={inputClass} defaultValue="Visa">
                            <option>Visa</option>
                        </select>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Expected Start Date</label>
                            <div className="relative">
                                <input type="date" className={inputClass} defaultValue="2024-02-12" />
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">Date must be in YYYY-MM-DD format.</p>
                        </div>
                        <div>
                            <label className={labelClass}>Expected Win Date</label>
                            <div className="relative">
                                <input type="date" className={inputClass} defaultValue="2024-02-12" />
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">Date must be in YYYY-MM-DD format.</p>
                        </div>
                    </div>

                    {/* Comment */}
                    <div>
                        <label className={labelClass}>Comment</label>
                        <textarea
                            className={`${inputClass} min-h-[100px] resize-none`}
                            placeholder="Enter comment here."
                        ></textarea>
                        <p className="text-[10px] text-gray-400 mt-1">This is a hint text to help user.</p>
                    </div>

                </div>

                {/* 4. FOOTER ACTIONS */}
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
                    <button className="text-red-500 text-sm font-medium px-4 py-2 border border-red-200 rounded hover:bg-red-50 transition-colors">
                        Delete Task
                    </button>
                    <div className="flex gap-3">
                        <button onClick={onClose} className="text-gray-600 text-sm font-medium px-4 py-2 hover:bg-gray-200 rounded transition-colors">
                            Cancel
                        </button>
                        <button className="bg-[#6363AE] text-white text-sm font-medium px-6 py-2 rounded hover:bg-[#525296] transition-colors">
                            Update
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}