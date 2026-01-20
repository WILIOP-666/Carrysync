import { X, Calendar } from 'lucide-react';
import React, { useState } from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    // Opsional: Anda bisa menambahkan props untuk data dropdown nanti
    // workflows?: any[];
    // partners?: any[];
}

export default function AddServiceModal({ isOpen, onClose }: Props) {
    const [formData, setFormData] = useState({
        workflow: '',
        partner: '',
        product: '',
        branch: '',
        startDate: '',
        winDate: ''
    });

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Form Submitted:', formData);
        onClose();
    };

    // Style umum untuk label dan input agar konsisten
    const labelClass = "block text-sm font-semibold text-gray-700 mb-1.5";
    const selectClass = "w-full px-3 py-2.5 border border-gray-300 rounded bg-white text-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#6363AE] focus:border-transparent";
    const dateHelperText = "Date must be in DD-MM-YYYY (01-12-2020) format.";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-2xl bg-white rounded-lg shadow-2xl animate-in fade-in zoom-in duration-200">

                {/* HEADER */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-gray-800">
                        Add Interested Services
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* FORM BODY */}
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-5">

                        {/* 1. Select Workflow */}
                        <div>
                            <label className={labelClass}>
                                Select Workflow <span className="text-red-500">*</span>
                            </label>
                            <select
                                className={selectClass}
                                value={formData.workflow}
                                onChange={(e) => setFormData({ ...formData, workflow: e.target.value })}
                                required
                            >
                                <option value="" disabled>Please select a workflow</option>
                                <option value="Visa Service">Visa Service</option>
                                <option value="Migration">Migration</option>
                            </select>
                        </div>

                        {/* 2. Select Partner */}
                        <div>
                            <label className={labelClass}>Select Partner</label>
                            <select
                                className={selectClass}
                                value={formData.partner}
                                onChange={(e) => setFormData({ ...formData, partner: e.target.value })}
                            >
                                <option value="" disabled>Please select a partner</option>
                                <option value="Partner A">Partner A</option>
                                <option value="Partner B">Partner B</option>
                            </select>
                        </div>

                        {/* 3. Select Product */}
                        <div>
                            <label className={labelClass}>Select Product</label>
                            <select
                                className={selectClass}
                                value={formData.product}
                                onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                            >
                                <option value="" disabled>Please select a product</option>
                                <option value="Product A">Product A</option>
                                <option value="Product B">Product B</option>
                            </select>
                        </div>

                        {/* 4. Select Branch */}
                        <div>
                            <label className={labelClass}>Select Branch</label>
                            <select
                                className={selectClass}
                                value={formData.branch}
                                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                            >
                                <option value="" disabled>Please select a branch</option>
                                <option value="Kathmandu">Kathmandu</option>
                                <option value="Pokhara">Pokhara</option>
                            </select>
                        </div>

                        {/* 5. Dates Row (2 Kolom) */}
                        <div className="grid grid-cols-2 gap-6">
                            {/* Expected Start Date */}
                            <div>
                                <label className={labelClass}>Expected Start Date</label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        className={`${selectClass} text-gray-400`} // text-gray-400 agar terlihat seperti placeholder
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    />
                                    {/* Ikon kalender di kanan (opsional, karena input date browser sudah ada) */}
                                    {/* <Calendar className="absolute right-3 top-2.5 h-5 w-5 text-gray-400 pointer-events-none" /> */}
                                </div>
                                <p className="text-[11px] text-gray-500 mt-1">{dateHelperText}</p>
                            </div>

                            {/* Expected Win Date */}
                            <div>
                                <label className={labelClass}>Expected Win Date</label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        className={`${selectClass} text-gray-400`}
                                        value={formData.winDate}
                                        onChange={(e) => setFormData({ ...formData, winDate: e.target.value })}
                                    />
                                </div>
                                <p className="text-[11px] text-gray-500 mt-1">{dateHelperText}</p>
                            </div>
                        </div>

                    </div>

                    {/* FOOTER */}
                    <div className="px-6 py-4 flex justify-end gap-3 pb-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 text-sm font-semibold text-white bg-gray-400 rounded hover:bg-gray-500 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-8 py-2.5 text-sm font-semibold text-white bg-[#4CABF5] rounded hover:bg-blue-500 transition-colors"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}