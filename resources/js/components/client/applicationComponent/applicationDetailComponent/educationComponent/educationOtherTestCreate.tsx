import React from 'react';
import { useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react'; // Pastikan lucide-react sudah terinstall

interface ScoreEntry {
    other_test_id: number; 
    test_name: string;
    score: string | number;
}

interface FormState {
    client_id: number;
    scores: ScoreEntry[];
}

interface Props {
    clientId: number;
    master_other_tests: any[]; 
    existing_scores: any[];
    onClose: () => void;
}

export default function OtherScoreEdit({ clientId, master_other_tests, existing_scores, onClose }: Props) {
    
    const { data, setData, post, processing } = useForm<FormState>({
        client_id: clientId,
        scores: (master_other_tests || []).map(master => {
            const current = existing_scores.find(
                s => Number(s.other_test_id) === Number(master.id)
            );

            return {
                other_test_id: master.id,
                test_name: master.name,
                score: current?.score ?? '', 
            };
        })
    });

    // Fungsi untuk mengosongkan nilai di state (UI saja sementara)
    const handleClearField = (index: number) => {
        const newScores = [...data.scores];
        newScores[index] = { ...newScores[index], score: '' };
        setData('scores', newScores);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/education/other-score/update', {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <div 
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-[110] p-4 backdrop-blur-sm" 
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()} // Mencegah modal tutup saat klik area putih
            >
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="font-bold text-gray-800 text-lg">Edit Other Test Scores</h2>
                    <button onClick={onClose} type="button" className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
                </div>

                <form onSubmit={submit} className="p-6">
                    <div className="max-h-[50vh] overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                        {data.scores.map((score, index) => (
                            <div key={score.other_test_id} className="space-y-1.5">
                                <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block">
                                    {score.test_name}
                                </label>
                                
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={score.score}
                                        placeholder="0.00"
                                        onChange={(e) => {
                                            const newScores = [...data.scores];
                                            newScores[index] = { ...newScores[index], score: e.target.value };
                                            setData('scores', newScores);
                                        }}
                                        className="flex-1 border border-gray-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    />
                                    
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-gray-100">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="px-6 py-2 rounded-lg border border-gray-200 text-gray-600 font-bold text-[11px] uppercase hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="px-6 py-2 rounded-lg bg-indigo-600 text-white font-bold text-[11px] uppercase hover:bg-indigo-700 disabled:opacity-50 shadow-md shadow-indigo-100 transition-all"
                        >
                            {processing ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}