import { useState, useEffect } from 'react';
import { Clock, Calendar, User, PenLine, FileText, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Appointment {
    id: number;
    title: string;
    addedBy: string;
    email: string;
    date: string;
    day: string;
    time: string;
    description: string;
    avatar?: string;
    createdAt: number;
}

interface Props {
    appointments: Appointment[];
    onAddNew?: () => void; 
}

const getTimeAgo = (timestamp: number): string => {
    if (!timestamp) return "";
    const seconds = Math.floor((new Date().getTime() - timestamp) / 1000);
    let interval = Math.floor(seconds / 3600);
    if (interval >= 1) return `${interval}h ago`;
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return `${interval}m ago`;
    return seconds <= 10 ? "Just now" : `${Math.floor(seconds)}s ago`;
};

export default function AppointmentTable({ appointments, onAddNew }: Props) {

    const [selectedId, setSelectedId] = useState<number>(
        appointments?.[0]?.id ?? 0
    );

    const selectedAppt = appointments.find(a => a.id === selectedId);

    useEffect(() => {
        if (appointments.length > 0) {
            setSelectedId(appointments[0].id);
        }
    }, [appointments]);

    // ===============================
    // EMPTY STATE
    // ===============================
    if (!appointments || appointments.length === 0) {
        return (
            <div className="flex flex-col h-full p-6 bg-[var(--crm-main-fill-bg)] font-sans">

                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <Button
                        onClick={() => onAddNew?.()}
                        className="flex items-center gap-2 rounded-md bg-[var(--crm-primary-normal)] px-3 py-2 text-xs font-medium text-white hover:bg-[var(--crm-primary-dark-hover)] transition-all"
                    >
                        <Plus size={14} />
                        Add New
                    </Button>
                </div>

                {/* Empty Content */}
                <div className="flex flex-1 flex-col justify-center items-center bg-[var(--Base-White)] rounded-lg border border-dashed border-[var(--crm-stroke-light)]">
                    <FileText size={70} className="text-[var(--crm-grey-light-input)] mb-4" />
                    <p className="text-sm font-semibold text-[var(--crm-grey-h3)]">
                        No appointments available
                    </p>
                    <p className="text-xs text-[var(--crm-grey-muted-text)] mt-1">
                        Click "Add New" to schedule one.
                    </p>
                </div>
            </div>
        );
    }

    // ===============================
    // MAIN LAYOUT
    // ===============================
    return (
        <div className="flex flex-col h-full bg-[var(--crm-main-fill-bg)] font-sans">

            {/* HEADER ATAS */}
            <div className="flex justify-end items-center px-6 pt-6">
                <button
                    onClick={() => onAddNew?.()}
                    className="flex items-center gap-2 rounded-md bg-[var(--crm-primary-normal)] px-3 py-2 text-xs font-medium text-white hover:bg-[var(--crm-primary-dark-hover)] transition-all"
                >
                    <Plus size={14} />
                    Add New
                </button>
            </div>

            <div className="flex gap-4 p-6 w-full items-start overflow-hidden">

                {/* LEFT SIDE */}
                <div className="flex-shrink-0 w-full max-w-[480px] bg-[var(--Base-White)] rounded-lg shadow-sm border border-[var(--crm-stroke-light)] p-5 h-[calc(100vh-160px)] flex flex-col">

                    <p className="text-xs font-bold text-[var(--crm-grey-muted-text)] uppercase tracking-widest mb-4 px-1">
                        Today
                    </p>

                    <div className="flex flex-col gap-4 overflow-y-auto flex-1 pr-2">
                        {appointments.map((appt) => (
                            <div
                                key={appt.id}
                                onClick={() => setSelectedId(appt.id)}
                                className={`relative cursor-pointer rounded-xl p-4 transition-all duration-300 min-h-[120px] flex flex-col justify-between border ${
                                    selectedId === appt.id
                                        ? 'bg-[var(--crm-primary-normal)] text-white border-transparent shadow-md'
                                        : 'bg-[var(--Base-White)] text-[var(--crm-grey-h1)] border-[var(--crm-stroke-light)] hover:border-[var(--crm-primary-normal)]'
                                }`}
                            >
                                <div className="flex gap-4">

                                    <div className="flex flex-col items-start min-w-[65px] gap-0.5 leading-tight">
                                        <div className="flex gap-1">
                                            <span className="text-sm font-bold">
                                                {appt.day?.split(' ')[0]}
                                            </span>
                                            <span className="text-sm font-bold">
                                                {appt.day?.split(' ')[1]}
                                            </span>
                                        </div>

                                        <div className="flex gap-1 opacity-80">
                                            <span className="text-xs">
                                                {appt.time?.split(' ')[0]}
                                            </span>
                                            <span className="text-xs font-bold uppercase">
                                                {appt.time?.split(' ')[1]}
                                            </span>
                                        </div>

                                        <span className={`text-xs font-medium italic ${
                                            selectedId === appt.id
                                                ? 'text-indigo-100'
                                                : 'text-[var(--crm-grey-muted-text)]'
                                        }`}>
                                            {getTimeAgo(appt.createdAt)}
                                        </span>
                                    </div>

                                    <div className="flex-1">
                                        <span className="text-sm font-bold block">
                                            {appt.title}
                                        </span>
                                        <span className={`text-xs mt-1 line-clamp-2 ${
                                            selectedId === appt.id
                                                ? 'text-indigo-100'
                                                : 'text-[var(--crm-grey-h4)]'
                                        }`}>
                                            {appt.description}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-2 mt-2">
                                    <span className="text-xs opacity-70 font-medium">
                                        Created By:
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <div className="h-6 w-6 rounded-full bg-[var(--crm-grey-light-input)] overflow-hidden border border-[var(--crm-stroke-light)]">
                                            {appt.avatar ? (
                                                <img
                                                    src={appt.avatar}
                                                    alt=""
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <User size={12} className="text-[var(--crm-grey-h4)]" />
                                            )}
                                        </div>
                                        <span className="text-xs font-semibold">
                                            {appt.addedBy}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex-1">
                    {selectedAppt && (
                        <div className="bg-[var(--Base-White)] rounded-lg shadow-sm border border-[var(--crm-stroke-light)] p-6 h-fit">

                            <div className="flex justify-between items-start mb-6">
                                <h2 className="text-md font-bold text-[var(--crm-grey-h1)]">
                                    {selectedAppt.title}
                                </h2>
                                <button className="p-1.5 hover:bg-[var(--crm-hover-table-selection)] rounded-lg text-[var(--crm-primary-normal)] border border-[var(--crm-stroke-light)] transition-colors">
                                    <PenLine size={14} />
                                </button>
                            </div>

                            <div className="space-y-4 mb-8 text-[var(--crm-grey-h3)]">
                                <div className="flex items-center gap-3">
                                    <Clock size={16} />
                                    <span className="text-xs font-medium">
                                        {selectedAppt.time}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Calendar size={16} />
                                    <span className="text-xs font-medium">
                                        {selectedAppt.date}
                                    </span>
                                </div>
                            </div>

                            <div className="py-4 border-y border-[var(--crm-stroke-light)] mb-8">
                                <p className="text-sm text-[var(--crm-grey-h3)] leading-relaxed">
                                    {selectedAppt.description}
                                </p>
                            </div>

                            <div className="flex justify-end items-center gap-3">
                                <span className="text-xs text-[var(--crm-grey-muted-text)]">
                                    Created By:
                                </span>
                                <div className="h-9 w-9 rounded-full bg-[var(--crm-grey-light-input)] border border-[var(--crm-stroke-light)] overflow-hidden flex-shrink-0">
                                    {selectedAppt.avatar ? (
                                        <img
                                            src={selectedAppt.avatar}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <User size={18} className="text-[var(--crm-primary-normal)] p-1.5" />
                                    )}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-[var(--crm-grey-h1)]">
                                        {selectedAppt.addedBy}
                                    </span>
                                    <span className="text-xs text-[var(--crm-grey-muted-text)] mt-1">
                                        {selectedAppt.email}
                                    </span>
                                </div>
                            </div>

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}