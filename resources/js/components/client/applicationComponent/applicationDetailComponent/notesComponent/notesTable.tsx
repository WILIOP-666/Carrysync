import { MoreVertical } from 'lucide-react';

interface Note {
    id: number;
    title: string;
    content: string;
    author: string;
    lastModified: string;
}

interface NotesTableProps {
    notes?: Note[];
}

const DUMMY_DATA: Note[] = [
    {
        id: 1,
        title: 'test note',
        content: 'test note contentClient contact at 10:00, client apply VISA 500',
        author: 'BC',
        lastModified: '14-11-2025'
    }
];

export default function NotesTable({ notes: propsNotes }: NotesTableProps) {
    const displayNotes = (propsNotes && propsNotes.length > 0) ? propsNotes : DUMMY_DATA;

    return (
        /* Latar belakang abu-abu terang untuk seluruh area konten */
        <div className="p-6 bg-[#F9FAFB] min-h-screen">
            
            <div className="flex justify-start mb-6">
                <button className="text-sm text-gray-500 flex items-center gap-1 hover:text-gray-700">
                    Sort By : <span className="font-semibold text-gray-900">Last Modified Date</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayNotes.map((note) => (
                    <div key={note.id} className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col min-h-[200px]">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{note.title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed mb-6 line-clamp-3">{note.content}</p>
                        
                        {/* Area Footer Card */}
                        <div className="mt-auto">
                            {/* Garis abu-abu sebagai sekat sebelum informasi author */}
                            <div className="border-t border-gray-100 mb-4"></div>
                            
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {/* Inisial BC dengan warna merah yang sedikit diredam (soft greyish red) */}
                                    <div className="h-10 w-10 rounded-full bg-[#E57373] flex items-center justify-center text-white font-bold text-xs shadow-sm">
                                        {note.author}
                                    </div>
                                    
                                    <div className="flex flex-col">
                                        {/* Teks Last Modified dengan warna grey/abu-abu */}
                                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-tight">Last Modified</span>
                                        <span className="text-xs text-gray-500 font-semibold">{note.lastModified}</span>
                                    </div>
                                </div>
                                
                                {/* Tombol menu dengan warna abu-abu pudar */}
                                <button className="text-gray-300 hover:text-gray-500">
                                    <MoreVertical size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}