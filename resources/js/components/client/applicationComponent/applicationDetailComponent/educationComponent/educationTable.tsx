import React, { useState } from 'react';
import { Plus, Edit3, Trash2, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import { Link, router } from '@inertiajs/react';
import EducationCreate from '@/components/client/applicationComponent/applicationDetailComponent/educationComponent/educationCreate';
import EnglishScoreEdit from '@/components/client/applicationComponent/applicationDetailComponent/educationComponent/educationEnglishScoreCreate';
import OtherScoreEdit from '@/components/client/applicationComponent/applicationDetailComponent/educationComponent/educationOtherTestCreate';
import EducationEdit from './educationEdit';

interface Education {
    id: number;
    degree_title?: string;
    degree_level: { 
        name: string; 
        color?: string; 
        color_style?: string 
    };
    institution?: { name: string };
    course_start?: string;
    course_end?: string;
    subject_area?: { name: string };
    academic_score: string | number;
}

interface EnglishScore {
    id: number;
    master_test?: { name: string };
    listening: number;
    reading: number;
    writing: number;
    speaking: number;
    overall_score: number;
}

interface OtherScore {
    id: number;
    master_test?: { name: string };
    score: number;
}

// Update Props untuk menerima objek Pagination
interface Props {
    clientId: number;
    educations: {
        data: Education[];
        links: {
            url: string | null;
            label: string;
            active: boolean;
        }[];
        current_page: number;
        last_page: number;
        total: number;
        from: number;
        to: number;
    };
    english_scores: EnglishScore[];
    other_scores: OtherScore[];
    master_degree_levels: any[];
    master_institutions: any[];
    master_subject_areas: any[];
    master_english_tests: any[];
    master_other_tests: any[];
}

export default function Educate({ 
    clientId, 
    educations, // Sekarang menggunakan educations dari Controller
    english_scores = [], 
    other_scores = [],
    master_degree_levels = [],
    master_institutions = [],
    master_subject_areas = [],
    master_english_tests = [],
    master_other_tests = []
}: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEnglishEditOpen, setIsEnglishEditOpen] = useState(false);
    const [isOtherEditOpen, setIsOtherEditOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedEducation, setSelectedEducation] = useState<any>(null);

    const findEnglishScore = (testName: string) => {
        return english_scores.find(s => s.master_test?.name?.toUpperCase() === testName.toUpperCase());
    };

    const findOtherScore = (testName: string) => {
        return other_scores.find(s => s.master_test?.name?.toUpperCase() === testName.toUpperCase());
    };

    const handleDelete = (id: number) => {
        if(confirm('Are you sure you want to delete this record?')) {
            router.delete(`/education/destroy/${id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    console.log('Delete Success!');
                }
            });
        }
    }

    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' | null }>({
    key: '',
    direction: null
});

    // Fungsi untuk mengurutkan data
    const sortedData = [...educations.data].sort((a, b) => {
        if (!sortConfig.key || !sortConfig.direction) return 0;

        // Helper untuk mengambil nested value (seperti edu.degree_level.name)
        const getValue = (obj: any, path: string) => {
            return path.split('.').reduce((acc, part) => acc && acc[part], obj);
        };

        let valA = getValue(a, sortConfig.key);
        let valB = getValue(b, sortConfig.key);

        // Normalisasi untuk perbandingan
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const requestSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    return (
        <div className="min-h-screen bg-[#F3F4F6] p-6">
            <div className="space-y-6 w-full max-w-[1050px]">
                
                {/* 1. EDUCATION BACKGROUND TABLE */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-4 flex justify-between items-center border-b border-gray-200">
                        <h3 className="font-bold text-gray-800 uppercase tracking-tight text-sm">Education Background</h3>
                        <button 
                            onClick={() => setIsModalOpen(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 transition-colors text-white px-4 py-2 rounded-lg text-[11px] font-bold flex items-center shrink-0"
                        >
                            <Plus size={14} className="mr-1" /> Add New
                        </button>
                    </div>
                    
                    <div className="p-4">
                        <div className="overflow-x-auto border border-gray-100 rounded-lg">
                            <table className="w-full border-collapse text-[11px]">
                                <thead className="bg-gray-50 text-gray-500 font-bold uppercase">
                                    <tr className="text-center">
                                        {[
                                            { label: 'Degree Title', key: 'degree_title' },
                                            { label: 'Degree Level', key: 'degree_level.name' },
                                            { label: 'Institution', key: 'institution.name' },
                                            { label: 'Course Start', key: 'course_start' },
                                            { label: 'Course End', key: 'course_end' },
                                            { label: 'Subject Area', key: 'subject_area.name' },
                                            { label: 'Academic Score', key: 'academic_score' },
                                        ].map((col) => (
                                            <th 
                                                key={col.key}
                                                className="border border-gray-200 p-3 cursor-pointer hover:bg-gray-100 transition-colors"
                                                onClick={() => requestSort(col.key)}
                                            >
                                                <div className="flex items-center justify-center gap-1">
                                                    {col.label}
                                                    <div className="flex flex-col text-gray-400">
                                                        <ChevronUp 
                                                            size={10} 
                                                            className={sortConfig.key === col.key && sortConfig.direction === 'asc' ? 'text-indigo-600' : ''} 
                                                        />
                                                        <ChevronDown 
                                                            size={10} 
                                                            className={sortConfig.key === col.key && sortConfig.direction === 'desc' ? 'text-indigo-600' : ''} 
                                                        />
                                                    </div>
                                                </div>
                                            </th>
                                        ))}
                                        <th className="border border-gray-200 p-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {/* Gunakan sortedData agar fitur ascending/descending berfungsi */}
                                    {sortedData.length > 0 ? (
                                        sortedData.map((edu) => (
                                            <tr key={edu.id} className="text-left hover:bg-gray-50/50 transition-colors uppercase">
                                                <td className="border border-gray-200 p-3 text-gray-700 font-medium min-w-[150px] max-w-[200px] break-words">
                                                    {edu.degree_title}
                                                </td>
                                                <td className="border border-gray-200 p-3">
                                                    <span className={`inline-block w-28 py-1.5 rounded-full border text-[10px] font-bold uppercase text-center ${edu.degree_level?.color_style || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                                        {edu.degree_level?.name}
                                                    </span>
                                                </td>
                                                <td className="border border-gray-200 p-3 text-gray-500 whitespace-nowrap">
                                                    {edu.institution?.name || '-'}
                                                </td>
                                                <td className="border border-gray-200 p-3 text-gray-400 whitespace-nowrap">
                                                    {edu.course_start}
                                                </td>
                                                <td className="border border-gray-200 p-3 text-gray-400 whitespace-nowrap">
                                                    {edu.course_end}
                                                </td>
                                                <td className="border border-gray-200 p-3 text-gray-600 min-w-[150px] max-w-[200px] break-words">
                                                    {edu.subject_area?.name || '-'}
                                                </td>
                                                <td className="border border-gray-200 p-3 text-gray-700 bg-gray-50/20 whitespace-nowrap">
                                                    {edu.academic_score}
                                                </td>
                                                
                                                {/* ACTION COLUMN */}
                                                <td className="border border-gray-200 p-3">
                                                    <div className="flex items-center justify-center gap-3">
                                                        <button 
                                                            onClick={() => {
                                                                setSelectedEducation(edu); 
                                                                setIsEditModalOpen(true);
                                                            }}
                                                            className="text-gray-400 hover:text-indigo-600 transition-colors"
                                                        >
                                                            <Edit3 size={16} />
                                                        </button>

                                                        <button 
                                                            onClick={() => handleDelete(edu.id)}
                                                            className="text-gray-400 hover:text-red-600 transition-colors"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={8} className="p-10 text-center text-gray-400 italic bg-gray-50/50">
                                                No education data found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* PAGINATION NAVIGATION */}
                        {educations.total > 5 && (
                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 px-2">
                            {/* INFO TOTAL DATA */}
                            <div className="text-[10px] text-gray-500 font-medium w-40">
                                Showing <span className="text-gray-800 font-bold">{educations.from}</span> to <span className="text-gray-800 font-bold">{educations.to}</span> of <span className="text-gray-800 font-bold">{educations.total}</span>
                            </div>

                            {/* NOMOR HALAMAN & NAVIGASI (DIPAKSA KE TENGAH) */}
                            <div className="flex items-center gap-1">
                                {educations.links.map((link, index) => {
                                    const isPrevious = link.label.includes('Previous');
                                    const isNext = link.label.includes('Next');
                                    const urlWithTab = link.url ? `${link.url}&tab=Education` : '#';

                                    return (
                                        <Link
                                            key={index}
                                            href={urlWithTab}
                                            preserveScroll
                                            className={`
                                                h-8 flex items-center justify-center rounded-lg text-[10px] font-bold transition-all
                                                ${link.active 
                                                    ? 'bg-indigo-600 text-white shadow-sm px-3' 
                                                    : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50 px-3'}
                                                ${!link.url ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                                                ${(isPrevious || isNext) ? 'px-4' : 'min-w-[32px]'}
                                            `}
                                        >
                                            {isPrevious ? <><ChevronLeft size={14} className="mr-1" /> Previous</> : 
                                            isNext ? <>Next <ChevronRight size={14} className="ml-1" /></> : 
                                            <span dangerouslySetInnerHTML={{ __html: link.label }} />}
                                        </Link>
                                    );
                                })}
                            </div>

                            {/* DIV KOSONG UNTUK PENYEIMBANG AGAR PAGINATION TETAP DI TENGAH */}
                            <div className="w-40 hidden md:block"></div>
                        </div>
                    )}
                    </div>
                </div>

                {/* 2. ENGLISH TEST SCORES */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 text-sm uppercase tracking-tight">English Test Scores</h3>
                        <button onClick={() => setIsEnglishEditOpen(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 transition-colors text-white px-4 py-2 rounded-lg text-[11px] font-bold flex items-center shrink-0">
                            <Edit3 size={12} className="mr-1.5" /> Edit
                        </button>
                    </div>
                    <div className="p-4">
                        <div className="overflow-x-auto border border-gray-100 rounded-lg">
                            <table className="w-full border-collapse text-[11px]">
                                <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-center">
                                    <tr>
                                        <th className="border border-gray-200 p-3">English Test Type</th>
                                        <th className="border border-gray-200 p-3">Speaking</th>
                                        <th className="border border-gray-200 p-3">Listening</th>
                                        <th className="border border-gray-200 p-3">Reading</th>
                                        <th className="border border-gray-200 p-3">Writing</th>
                                        <th className="border border-gray-200 p-3">Overall</th>
                                        <th className="border border-gray-200 p-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {master_english_tests.map((master) => {
                                        const score = findEnglishScore(master.name);
                                        return (
                                            <tr key={master.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="border border-gray-200 p-4 text-left text-gray-700 font-bold uppercase tracking-widest bg-gray-50/10 whitespace-nowrap">
                                                    {master.name}
                                                </td>
                                                <td className="border border-gray-200 p-4 text-center text-gray-600">
                                                    {score?.speaking && Number(score.speaking) !== 0 ? score.speaking : '-'}
                                                </td>
                                                <td className="border border-gray-200 p-4 text-center text-gray-600">
                                                    {score?.listening && Number(score.listening) !== 0 ? score.listening : '-'}
                                                </td>
                                                <td className="border border-gray-200 p-4 text-center text-gray-600">
                                                    {score?.reading && Number(score.reading) !== 0 ? score.reading : '-'}
                                                </td>
                                                <td className="border border-gray-200 p-4 text-center text-gray-600">
                                                    {score?.writing && Number(score.writing) !== 0 ? score.writing : '-'}
                                                </td>
                                                <td className="border border-gray-200 p-4 text-center text-gray-600">
                                                    {score?.overall_score && Number(score.overall_score) !== 0 ? score.overall_score : '-'}
                                                </td>

                                                <td className="border border-gray-200 p-3">
                                                    <div className="flex items-center justify-center gap-3">
                                                        {score ? (
                                                            <button 
                                                                type="button"
                                                                className="text-gray-400 hover:text-red-600 transition-all duration-200 p-2 hover:bg-red-50 rounded-lg"
                                                                title={`Delete ${master.name} score`}
                                                                onClick={() => {
                                                                    if(confirm(`Are you sure you want to delete your ${master.name} scores? This action cannot be undone.`)) {
                                                                        // Mengirim request DELETE langsung ke database
                                                                        // Di komponen tabel
                                                                        router.delete(`/education/english-score/destroy/${score.id}`, {
                                                                            preserveScroll: true,
                                                                            onSuccess: () => {
                                                                                console.log('Berhasil dihapus dari server');
                                                                            },
                                                                            onError: (err) => {
                                                                                console.error('Gagal hapus:', err);
                                                                            }
                                                                        });
                                                                    }
                                                                }}
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        ) : (
                                                            <span className="text-gray-600 italic">-</span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* 3. OTHER TEST SCORES */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 text-sm uppercase tracking-tight">Other Test Scores</h3>
                        <button 
                            onClick={() => setIsOtherEditOpen(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 transition-colors text-white px-4 py-2 rounded-lg text-[11px] font-bold flex items-center shrink-0">
                            <Edit3 size={12} className="mr-1.5" /> Edit
                        </button>
                    </div>
                    <div className="p-4">
                        <div className="overflow-x-auto border border-gray-100 rounded-lg">
                            <table className="w-full border-collapse text-[11px]">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-500 uppercase">
                                        <th className="border border-gray-200 p-4 text-center bg-white text-gray-900 font-extrabold" rowSpan={2}>
                                            Overall Scores
                                        </th>
                                        {/* GANTI MAP MANUAL DENGAN MASTER DATA */}
                                        {master_other_tests.map(master => (
                                            <th key={master.id} className="border border-gray-200 p-3 font-bold uppercase">
                                                {master.name}
                                            </th>
                                        ))}
                                    </tr>
                                    <tr className="text-center">
                                        {master_other_tests.map(master => {
                                            const score = findOtherScore(master.name);
                                            return (
                                                <td key={master.id} className="border border-gray-200 p-3 text-gray-700 text-[11px] bg-white whitespace-nowrap">
                                                    {score?.score ?? <span className="text-gray-600 font-normal">-</span>}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                </thead>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* PEMANGGILAN MODAL */}
            {isModalOpen && (
                <EducationCreate 
                    clientId={clientId}
                    onClose={() => setIsModalOpen(false)}
                    master_degree_levels={master_degree_levels}
                    master_institutions={master_institutions}
                    master_subject_areas={master_subject_areas}
                />
            )}
            {isEditModalOpen && selectedEducation && (
                <EducationEdit 
                    education={selectedEducation} // Kirim objek data yang dipilih
                    onClose={() => {
                        setIsEditModalOpen(false);
                        setSelectedEducation(null);
                    }}
                    master_degree_levels={master_degree_levels}
                    master_institutions={master_institutions}
                    master_subject_areas={master_subject_areas}
                />
            )}
            {isEnglishEditOpen && (
                <EnglishScoreEdit
                    clientId={clientId}
                    onClose={() => setIsEnglishEditOpen(false)}
                    master_english_tests={master_english_tests}
                    existing_scores={english_scores}
                />
            )}

            {/* 3. TAMBAHKAN MODAL OTHER SCORE */}
            {isOtherEditOpen && (
                <OtherScoreEdit
                    clientId={clientId}
                    onClose={() => setIsOtherEditOpen(false)}
                    master_other_tests={master_other_tests}
                    existing_scores={other_scores}
                />
            )}
        </div>
    );
}