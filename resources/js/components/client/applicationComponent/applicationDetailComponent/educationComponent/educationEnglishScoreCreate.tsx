import React from 'react';
import { useForm, router } from '@inertiajs/react';

interface EnglishScoreItem {
    english_test_id: number;
    test_name: string;
    listening: string | number;
    reading: string | number;
    writing: string | number;
    speaking: string | number;
    overall_score: string | number;
}

interface FormState {
    client_id: number; // Tambahkan ini agar masuk ke dalam body request
    scores: EnglishScoreItem[];
}

interface Props {
    clientId: number;
    master_english_tests: any[]; 
    existing_scores: any[];
    onClose: () => void;
}

export default function EnglishScoreEdit({ clientId, master_english_tests, existing_scores, onClose }: Props) {
    
    const { data, setData, post, processing } = useForm<FormState>({
        client_id: clientId, // 1. Set clientId di sini agar otomatis terkirim
        scores: master_english_tests.map((master: any) => {
            // Sesuai gambar HeidiSQL: kolomnya adalah english_test_id
            const existing = existing_scores.find(
                (s: any) => Number(s.english_test_id) === Number(master.id)
            );

            return {
                english_test_id: master.id,
                test_name: master.name,
                listening: existing?.listening ?? '',
                reading: existing?.reading ?? '',
                writing: existing?.writing ?? '',
                speaking: existing?.speaking ?? '',
                overall_score: existing?.overall_score ?? '',
            };
        }),
    });

    const handleChange = (index: number, field: keyof EnglishScoreItem, value: string) => {
        const newScores = [...data.scores];
        newScores[index] = { 
            ...newScores[index], 
            [field]: value 
        };
        setData('scores', newScores);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        // Mapping data agar string kosong "" menjadi null sebelum dikirim
        const cleanedScores = data.scores.map(score => ({
            ...score,
            listening: score.listening === '' ? null : score.listening,
            reading: score.reading === '' ? null : score.reading,
            writing: score.writing === '' ? null : score.writing,
            speaking: score.speaking === '' ? null : score.speaking,
            overall_score: score.overall_score === '' ? null : score.overall_score,
        }));

        router.post('/education/english-score/update', {
            client_id: data.client_id,
            scores: cleanedScores
        }, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => console.error(err)
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm" onClick={onClose}>
            {/* Main Modal Container */}
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                
                {/* Header: Tanpa bg-gray dan border-b yang mencolok */}
                <div className="p-6 pb-2 flex justify-between items-center">
                    <div>
                        <h2 className="font-bold text-gray-800 text-xl">Edit English Test Scores</h2>
                    </div>
                    <button onClick={onClose} type="button" className="text-gray-400 hover:text-gray-600 p-2">✕</button>
                </div>

                <form onSubmit={submit} className="p-6">
                    {/* Table Container: Tanpa border luar dan tanpa bg-gray di thead */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="py-4 px-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest"></th>
                                    <th className="py-4 px-2 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-center">Speaking</th>
                                    <th className="py-4 px-2 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-center">Listening</th>
                                    <th className="py-4 px-2 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-center">Reading</th>
                                    <th className="py-4 px-2 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-center">Writing</th>
                                    <th className="py-4 px-2 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-center">Overall</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {data.scores.map((score, index) => (
                                    <tr key={score.english_test_id} className="group transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-600 group-hover:text-indigo-600 transition-colors">
                                            {score.test_name}
                                        </td>
                                        {(['speaking', 'listening', 'reading', 'writing', 'overall_score'] as const).map((field) => (
                                            <td key={field} className="py-3 px-1">
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    value={score[field]}
                                                    placeholder="0"
                                                    onChange={(e) => handleChange(index, field, e.target.value)}
                                                    className="w-full max-w-[75px] mx-auto block border border-gray-200 rounded-lg p-2 text-sm text-center focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer: Border atas dibuat sangat tipis */}
                    <div className="mt-8 flex left-end gap-3 pt-6 border-t border-gray-50">
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="px-8 py-2.5 rounded-lg bg-indigo-600 text-white font-bold text-[12px] uppercase hover:bg-indigo-700 shadow-lg shadow-indigo-200 disabled:opacity-50 transition-all"
                        >
                            {processing ? 'Saving...' : 'Save'}
                        </button>
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="px-6 py-2.5 rounded-lg text-gray-400 font-bold text-[12px] uppercase hover:text-gray-600 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}