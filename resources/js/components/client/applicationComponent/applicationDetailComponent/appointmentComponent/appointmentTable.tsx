import { useState } from 'react';
import { Clock, Calendar, User, PenLine } from 'lucide-react';

interface Appointment {
    id: number;
    title: string;
    addedBy: string;
    email: string;
    date: string;
    day: string;
    time: string;
    description: string;
    avatar: string;
    createdAt: number;
}

const DUMMY_APPOINTMENTS: Appointment[] = [
    {
        id: 1,
        title: 'Test Appointment',
        addedBy: 'Interlace Studies',
        email: 'interlace.sudies@gmail.com',
        date: '22 Jan 2026',
        day: '22 Wed',
        time: '09:00 AM',
        description: 'Testing the layout for appointment details and descriptions with consistent spacing.',
        avatar: '/Assets/Avatar1.svg',
        createdAt: new Date().getTime() - 1000 * 60 * 45 
    },
    {
        id: 2,
        title: 'Strategy Meeting',
        addedBy: 'Admin User',
        email: 'admin@gmail.com',
        date: '25 Jan 2026',
        day: '25 Sat',
        time: '11:30 AM',
        description: 'Discussing project roadmap and final design adjustments with the team.',
        avatar: '/Assets/Avatar2.svg',
        createdAt: new Date().getTime() - 1000 * 60 * 60 * 3 
    }
];

const getTimeAgo = (timestamp: number): string => {
    if (!timestamp) return "";
    const seconds = Math.floor((new Date().getTime() - timestamp) / 1000);
    let interval = Math.floor(seconds / 3600);
    if (interval >= 1) return `${interval}h ago`;
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return `${interval}m ago`;
    return seconds <= 10 ? "Just now" : `${Math.floor(seconds)}s ago`;
};

export default function AppointmentTable() {
    const [selectedId, setSelectedId] = useState<number>(DUMMY_APPOINTMENTS[0].id);
    const selectedAppt = DUMMY_APPOINTMENTS.find(a => a.id === selectedId);

    return (
        <div className="flex gap-4 p-4 bg-[#F5F5F7] w-full min-h-screen items-start overflow-hidden font-sans">
            
            {/* SISI KIRI: List Card */}
            <div className="shrink-0 w-full max-w-160 bg-white rounded-lg shadow-sm border border-gray-100 p-5 h-[calc(100vh-32px)] flex flex-col">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">Today</p>
                
                <div className="flex flex-col gap-4 overflow-y-auto flex-1 pr-2">
                    {DUMMY_APPOINTMENTS.map((appt) => (
                        <div
                            key={appt.id}
                            onClick={() => setSelectedId(appt.id)}
                            className={`relative cursor-pointer rounded-xl p-4 transition-all duration-300 min-h-40 flex flex-col justify-between border ${
                                selectedId === appt.id 
                                ? 'bg-[#6366F1] text-white border-transparent shadow-md' 
                                : 'bg-white text-gray-800 border-gray-100 hover:border-indigo-100'
                            }`}
                        >
                            <div className="flex gap-4">
                                {/* Kolom Waktu & Time Ago - Tanpa Garis Sekat */}
                                <div className="flex flex-col items-start min-w-[65px] gap-0.5 leading-tight">
                                    {/* Perbaikan: Mengambil elemen tanggal dan hari secara terpisah agar spasi terkontrol */}
                                    <div className="flex gap-1 justify-end">
                                        <span className="text-sm font-bold">{appt.day.split(' ')[0]}</span>
                                        <span className="text-sm font-bold">{appt.day.split(' ')[1]}</span>
                                    </div>

                                    <div className="flex gap-1 justify-start opacity-80">
                                        <span className="text-[10px]">{appt.time.split(' ')[0]}</span>
                                        <span className="text-[10px] font-bold uppercase">{appt.time.split(' ')[1]}</span>
                                    </div>

                                    {/* Info Time Ago: Juga rata kanan */}
                                    <span className={`text-[9px] font-medium italic text-left ${
                                        selectedId === appt.id ? 'text-indigo-200' : 'text-gray-400'
                                    }`}>
                                        {getTimeAgo(appt.createdAt)}
                                    </span>
                                </div>

                                {/* Konten Singkat */}
                                <div className="flex-1">
                                    <span className="text-sm font-bold leading-tight block">{appt.title}</span>
                                    <span className={`text-[10px] mt-1 line-clamp-2 ${selectedId === appt.id ? 'text-indigo-100' : 'text-gray-500'}`}>
                                        {appt.description}
                                    </span>
                                </div>
                            </div>

                            {/* Footer Kiri */}
                            <div className="flex items-center justify-end gap-2 mt-2">
                                <span className="text-[9px] opacity-70 font-medium">Created By:</span>
                                <div className="flex items-center gap-1.5">
                                    <div className="h-6 w-6 rounded-full bg-gray-100 overflow-hidden border border-black/5">
                                        {appt.avatar ? (
                                            <img loading="lazy" src={appt.avatar} alt="" className="h-full w-full object-cover" />
                                        ) : (
                                            <User size={12} className={selectedId === appt.id ? 'text-indigo-600' : 'text-gray-400'} />
                                        )}
                                    </div>
                                    <span className="text-[10px] font-semibold">{appt.addedBy}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* SISI KANAN: Detail Card */}
            <div className="flex-1 max-w-[550px]">
                {selectedAppt && (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 h-fit">
                        <div className="flex justify-between items-start mb-6">
                            <h2 className="text-md font-bold text-gray-900 leading-tight">{selectedAppt.title}</h2>
                            <button className="p-1.5 hover:bg-gray-50 rounded-lg text-indigo-600 border border-gray-100 transition-colors">
                                <PenLine size={14} />
                            </button>
                        </div>

                        <div className="space-y-4 mb-8 text-gray-600">
                            <div className="flex items-center gap-3">
                                <Clock size={16} className="text-gray-400" />
                                <span className="text-xs font-medium">{selectedAppt.time}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar size={16} className="text-gray-400" />
                                <span className="text-xs font-medium">{selectedAppt.date}</span>
                            </div>
                        </div>

                        <div className="py-4 border-y border-gray-100 mb-8">
                            <p className="text-xs text-gray-600 leading-relaxed">
                                {selectedAppt.description}
                            </p>
                        </div>

                        <div className="flex justify-end items-center gap-3">
                            <span className="text-[10px] text-gray-400">Created By:</span>
                            <div className="h-9 w-9 rounded-full bg-indigo-50 border border-indigo-100 overflow-hidden shrink-0">
                                {selectedAppt.avatar ? (
                                    <img loading="lazy" src={selectedAppt.avatar} alt="" className="h-full w-full object-cover" />
                                ) : (
                                    <User size={18} className="text-indigo-600 p-1.5" />
                                )}
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-gray-800 leading-none">
                                    {selectedAppt.addedBy}
                                </span>
                                <span className="text-[10px] text-gray-400 leading-none mt-1">
                                    {selectedAppt.email}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}