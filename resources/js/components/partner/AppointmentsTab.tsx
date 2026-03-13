// components/partner/AppointmentsTab.tsx
import { useState } from "react";
import { Plus, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddAppointmentModal from "@/components/partner/AddAppointmentModal";
import ScheduleFollowUpModal from "@/components/partner/ScheduleFollowUpModal";

// ── Types ─────────────────────────────────────────────────────────────────────

export type AppointmentStatus = "Upcoming" | "Completed" | "Cancelled";

export interface Appointment {
    id: number | string;
    title: string;
    date: string;         // e.g. "07/12/2025"
    time: string;         // e.g. "05:12 PM"
    status: AppointmentStatus;
    avatars: string[];    // initials or avatar URLs
    extra_count?: number; // +3 overflow
    description: string;
    meeting_url?: string;
}

interface AppointmentsTabProps {
    appointments: Appointment[];
    partnerId: number;
    partnerName?: string;
    inviteeOptions?: Array<{ value: string; label: string }>;
}

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<AppointmentStatus, string> = {
    Upcoming: "bg-indigo-50 text-indigo-600 border border-indigo-200",
    Completed: "bg-green-50 text-green-600 border border-green-200",
    Cancelled: "bg-red-50 text-red-500 border border-red-200",
};

// ── Avatar stack ──────────────────────────────────────────────────────────────

const AVATAR_COLORS = ["#818CF8", "#60A5FA", "#34D399", "#F472B6", "#FB923C", "#A78BFA"];

function AvatarStack({ avatars, extra }: { avatars: string[]; extra?: number }) {
    return (
        <div className="flex items-center">
            {avatars.slice(0, 3).map((av, i) => (
                <div key={i}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-semibold text-white"
                    style={{ backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length], marginLeft: i > 0 ? "-8px" : 0, zIndex: 3 - i }}>
                    {av}
                </div>
            ))}
            {extra && extra > 0 && (
                <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-[10px] font-semibold text-gray-600"
                    style={{ marginLeft: "-8px" }}>
                    +{extra}
                </div>
            )}
        </div>
    );
}

// ── Appointment card ──────────────────────────────────────────────────────────

function AppointmentCard({
    appointment,
    onFollowUp,
}: {
    appointment: Appointment;
    onFollowUp: (a: Appointment) => void;
}) {
    const { status } = appointment;

    return (
        <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
            {/* Title + status */}
            <div className="mb-3 flex items-start justify-between gap-2">
                <p className="text-sm font-semibold leading-snug text-gray-800 line-clamp-2">
                    {appointment.title}
                </p>
                <span className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLES[status]}`}>
                    {status}
                </span>
            </div>

            {/* Date + time */}
            <div className="mb-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Calendar className="h-3.5 w-3.5 text-gray-400" />
                    {appointment.date}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                    {appointment.time}
                </div>
            </div>

            {/* Avatars */}
            <div className="mb-3">
                <AvatarStack avatars={appointment.avatars} extra={appointment.extra_count} />
            </div>

            {/* Description */}
            <p className="mb-4 flex-1 text-xs leading-relaxed text-gray-500 line-clamp-3">
                {appointment.description}
            </p>

            {/* Action button */}
            <div className="border-t border-gray-100 pt-3">
                {status === "Upcoming" && (
                    <div className="flex items-center gap-2">
                        {appointment.meeting_url ? (
                            <a href={appointment.meeting_url} target="_blank" rel="noreferrer"
                                className="flex-1 rounded-md border border-gray-200 py-1.5 text-center text-xs font-medium text-gray-700 hover:bg-gray-50">
                                Join Meeting
                            </a>
                        ) : (
                            <button className="flex-1 rounded-md border border-gray-200 py-1.5 text-center text-xs font-medium text-gray-700 hover:bg-gray-50">
                                Join Meeting
                            </button>
                        )}
                        <button className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-red-400 hover:bg-red-50" title="Cancel">
                            <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" d="M4 4l8 8M12 4l-8 8" />
                            </svg>
                        </button>
                        <button className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-gray-400 hover:bg-gray-100" title="Edit">
                            <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="1.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 2l3 3-8 8H3v-3l8-8z" />
                            </svg>
                        </button>
                    </div>
                )}
                {status === "Completed" && (
                    <button onClick={() => onFollowUp(appointment)}
                        className="w-full rounded-md border border-gray-200 py-1.5 text-center text-xs font-medium text-gray-700 hover:bg-gray-50">
                        Schedule Follow-up
                    </button>
                )}
                {status === "Cancelled" && (
                    <button className="w-full rounded-md border border-gray-200 py-1.5 text-center text-xs font-medium text-gray-700 hover:bg-gray-50">
                        Reschedule
                    </button>
                )}
            </div>
        </div>
    );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyAppointments({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-gray-200 bg-white">
            <button onClick={onAdd}
                className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-12 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40">
                <svg width="32" height="36" viewBox="0 0 32 36" fill="none" className="mb-1 text-gray-400">
                    <rect x="2" y="4" width="28" height="28" rx="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <path d="M10 2v4M22 2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M2 12h28" stroke="currentColor" strokeWidth="1.5" />
                    <rect x="8" y="18" width="6" height="6" rx="1" fill="currentColor" opacity="0.4" />
                </svg>
                <p className="text-sm font-medium text-gray-600">No Appointments Found</p>
                <p className="text-xs font-medium text-indigo-600 underline underline-offset-2">
                    Click to add a new Appointment
                </p>
            </button>
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function AppointmentsTab({
    appointments, partnerId, partnerName = "", inviteeOptions = [],
}: AppointmentsTabProps) {
    const [addOpen, setAddOpen] = useState(false);
    const [followUpAppointment, setFollowUpAppointment] = useState<Appointment | null>(null);

    return (
        <div className="space-y-4">
            {/* Add button */}
            <div>
                <Button className="h-8 gap-1.5 bg-indigo-600 text-xs text-white hover:bg-indigo-700" onClick={() => setAddOpen(true)}>
                    <Plus className="h-3.5 w-3.5" />
                    Add Appointment
                </Button>
            </div>

            {/* Content */}
            {appointments.length === 0 ? (
                <EmptyAppointments onAdd={() => setAddOpen(true)} />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {appointments.map((appt) => (
                        <AppointmentCard key={appt.id} appointment={appt} onFollowUp={setFollowUpAppointment} />
                    ))}
                </div>
            )}

            {/* Add Appointment Modal */}
            <AddAppointmentModal
                open={addOpen}
                onOpenChange={setAddOpen}
                partnerId={partnerId}
                partnerName={partnerName}
                inviteeOptions={inviteeOptions}
            />

            {/* Schedule Follow-up Modal */}
            <ScheduleFollowUpModal
                open={!!followUpAppointment}
                onOpenChange={(open) => { if (!open) setFollowUpAppointment(null); }}
                appointmentId={followUpAppointment?.id ?? ""}
                appointmentDate={followUpAppointment?.date}
            />
        </div>
    );
}