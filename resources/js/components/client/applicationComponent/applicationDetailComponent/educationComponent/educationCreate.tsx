import React from 'react';
import { X } from 'lucide-react';
import { useForm } from '@inertiajs/react';

interface Props {
    clientId: number;
    onClose: () => void;
    master_degree_levels: any[];
    master_institutions: any[];
    master_subject_areas: any[];
}

export default function EducationCreate({ 
    clientId, 
    onClose, 
    master_degree_levels, 
    master_institutions, 
    master_subject_areas 
}: Props) {
    const { data, setData, post, processing, reset } = useForm({
        degree_title: '',
        degree_level_id: '',
        institution_id: '',
        subject_area_id: '',
        course_start: '',
        course_end: '',
        academic_score: '',
        score_type: 'Percentage'
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/education/store/${clientId}`, {
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
            
            <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                
                <div className="px-5 py-3 border-b border-gray-100 flex justify-between items-center bg-white">
                    <h3 className="font-bold text-gray-800 text-sm uppercase tracking-tight">Add Education</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-3">
                    
                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Degree Title</label>
                        <input 
                            type="text" 
                            className="w-full border border-gray-200 rounded-lg h-9 px-3 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" 
                            placeholder="e.g. Bachelor"
                            onChange={e => setData('degree_title', e.target.value)} 
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Degree Level</label>
                        <select className="w-full border border-gray-200 rounded-lg h-9 px-2 text-sm outline-none" onChange={e => setData('degree_level_id', e.target.value)}>
                            <option value="">Select Level</option>
                            {master_degree_levels.map(lvl => <option key={lvl.id} value={lvl.id}>{lvl.name}</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Start Date</label>
                            <input type="date" className="w-full border border-gray-200 rounded-lg h-9 px-3 text-sm outline-none" onChange={e => setData('course_start', e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">End Date</label>
                            <input type="date" className="w-full border border-gray-200 rounded-lg h-9 px-3 text-sm outline-none" onChange={e => setData('course_end', e.target.value)} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Institution</label>
                        <select className="w-full border border-gray-200 rounded-lg h-9 px-2 text-sm outline-none" onChange={e => setData('institution_id', e.target.value)}>
                            <option value="">Select Institution</option>
                            {master_institutions.map(ins => <option key={ins.id} value={ins.id}>{ins.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Subject Area</label>
                        <select className="w-full border border-gray-200 rounded-lg h-9 px-2 text-sm outline-none" onChange={e => setData('subject_area_id', e.target.value)}>
                            <option value="">Select Subject Area</option>
                            {master_subject_areas.map(sub => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                        </select>
                    </div>

                    {/* Academic Score dengan Radio Button */}
                    <div className="pt-1">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Academic Score</label>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-gray-600">
                                    <input type="radio" name="stype" checked={data.score_type === 'Percentage'} onChange={() => setData('score_type', 'Percentage')} className="w-3.5 h-3.5 text-indigo-600 focus:ring-0" />
                                    Percentage
                                </label>
                                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-gray-600">
                                    <input type="radio" name="stype" checked={data.score_type === 'GPA'} onChange={() => setData('score_type', 'GPA')} className="w-3.5 h-3.5 text-indigo-600 focus:ring-0" />
                                    GPA
                                </label>
                            </div>
                            <input 
                                type="text" 
                                className="flex-1 border border-gray-200 rounded-lg h-9 px-3 text-sm outline-none focus:border-indigo-400" 
                                placeholder="Value" 
                                onChange={e => setData('academic_score', e.target.value)} 
                            />
                        </div>
                    </div>

                    {/* Footer Button - Tidak lebar-lebar, diposisikan di kanan */}
                    <div className="flex left-end gap-2 pt-4">
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="px-8 py-2 bg-indigo-600 text-white rounded-lg font-bold text-[11px] uppercase tracking-wider hover:bg-indigo-700 transition-all shadow-sm disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Save'}
                        </button>
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="px-5 py-2 text-gray-500 rounded-lg font-bold text-[11px] uppercase hover:bg-gray-50 transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}