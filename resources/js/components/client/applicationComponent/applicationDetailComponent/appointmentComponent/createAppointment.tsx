import React, { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';

interface Props {
    onClose: () => void;
}

const Label = ({ children }: { children: React.ReactNode }) => (
    <label className="block text-[12px] font-semibold text-gray-600 mb-0.5">
        {children} <span className="text-red-500">*</span>
    </label>
);

export default function CreateNoteForm({ onClose }: Props) {
    const [date, setDate] = useState('');
    const [description, setDescription] = useState('');

    return (
        <div className="w-full max-w-lg mx-auto bg-white p-1">
            {/* Header */}
            <div className="flex items-center justify-between py-2 border-b border-gray-100 mb-3">
                <h3 className="text-[18px] font-bold text-gray-800">Add Appointment</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                    <X size={18} />
                </button>
            </div>

            <form className="space-y-3">
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Label>Related to</Label>
                        <div className="flex items-center gap-3 py-1">
                            <label className="flex items-center gap-1.5 cursor-pointer text-[12px] text-gray-700">
                                <input type="radio" name="related" required className="w-3.5 h-3.5 text-indigo-600" />
                                Client
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer text-[12px] text-gray-700">
                                <input type="radio" name="related" required className="w-3.5 h-3.5 text-indigo-600" />
                                Partner
                            </label>
                        </div>
                    </div>
                    <div className="w-[140px]">
                        <Label>Added by</Label>
                        <input required type="text" className="w-full rounded border border-gray-300 px-2 py-1 text-[12px] outline-none focus:border-indigo-500" placeholder="Name" />
                    </div>
                </div>

                <div>
                    <Label>Client Name</Label>
                    <input required type="text" className="w-full rounded border border-gray-300 px-2 py-1 text-[12px] outline-none focus:border-indigo-500" placeholder="Enter client name" />
                </div>

                <div>
                    <Label>Timezone</Label>
                    <div className="relative">
                        <select required className="w-full appearance-none rounded border border-gray-300 px-2 py-1 text-[12px] outline-none focus:border-indigo-500 bg-white">
                            <option value="">Select timezone...</option>
                            <option value="wib">Jakarta (GMT+07:00)</option>
                        </select>
                        <ChevronDown className="absolute right-2 top-1.5 text-gray-400 pointer-events-none" size={14} />
                    </div>
                </div>

                {/* Date & Time Section */}
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Label>Date</Label>
                        <div className="relative flex items-center">
                            <input 
                                required 
                                type="date" 
                                value={date} 
                                onChange={(e) => setDate(e.target.value)} 
                                className="w-full pl-2 pr-2 rounded border border-gray-300 py-1 text-[12px] outline-none focus:border-indigo-500 cursor-pointer block" 
                            />
                            {date && (
                                <button 
                                    type="button" 
                                    onClick={() => setDate('')} 
                                    className="absolute right-8 text-gray-400 hover:text-red-500 transition-colors z-10"
                                >
                                    <X size={13} />
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="w-[120px]">
                        <Label>Time</Label>
                        <div className="relative">
                            <input 
                                required 
                                type="time" 
                                className="w-full pl-2 pr-2 rounded border border-gray-300 py-1 text-[12px] outline-none focus:border-indigo-500 cursor-pointer block" 
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <Label>Title</Label>
                    <input required type="text" className="w-full rounded border border-gray-300 px-2 py-1 text-[12px] outline-none focus:border-indigo-500" placeholder="Note title..." />
                </div>

                {/* Description diganti menjadi Textarea Standar */}
                <div>
                    <Label>Description</Label>
                    <textarea 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Write description here..."
                        className="w-full rounded border border-gray-300 px-2 py-2 text-[12px] outline-none focus:border-indigo-500 min-h-[50px] max-h-[80px] resize-y"
                    />
                </div>

                <div>
                    <Label>Invitee</Label>
                    <div className="relative">
                        <select required className="w-full appearance-none rounded border border-gray-300 px-2 py-1 text-[12px] outline-none focus:border-indigo-500 bg-white">
                            <option value="">Select invitee...</option>
                            <option value="1">John Doe Team</option>
                        </select>
                        <ChevronDown className="absolute right-2 top-1.5 text-gray-400 pointer-events-none" size={14} />
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 pb-1">
                    <button type="submit" className="px-5 py-1.5 text-[12px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded transition-colors shadow-sm">
                        Save
                    </button>
                    <button 
                        type="button" 
                        onClick={onClose} 
                        className="px-4 py-1.5 text-[12px] font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}