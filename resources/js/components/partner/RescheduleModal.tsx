import { useEffect, useState } from "react";
import { X, Calendar, Clock, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { router } from "@inertiajs/react";
import type { Appointment } from "@/components/partner/AppointmentsTab";

interface RescheduleModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointment: Appointment | null;
    partnerId: number;
}

const TIMEZONES = [
    "UTC", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
    "Europe/London", "Europe/Paris", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore",
    "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland",
];

export default function RescheduleModal({
    open, onOpenChange, appointment, partnerId,
}: RescheduleModalProps) {
    const [timezone, setTimezone] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("00:00");
    const [reason, setReason] = useState("");
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (appointment) {
            setTimezone(appointment.timezone ?? "");
            setDate("");
            setTime("00:00");
            setReason("");
            setError("");
        }
    }, [appointment]);

    const handleClose = () => {
        setTimezone("");
        setDate("");
        setTime("00:00");
        setReason("");
        setError("");
        onOpenChange(false);
    };

    const handleSubmit = () => {
        if (!timezone) { setError("Please select a timezone."); return; }
        if (!date) { setError("Please select a new date."); return; }
        if (!reason.trim()) { setError("Please provide a reason for rescheduling."); return; }

        const chosen = new Date(`${date}T${time}`);
        const now = new Date();
        if (chosen <= now) {
            setError("Rescheduled date and time must be in the future.");
            return;
        }

        setProcessing(true);
        router.put(
            `/partners/${partnerId}/appointments/${appointment?.id}`,
            { date, time, timezone, reschedule_reason: reason, status: "Upcoming" },
            {
                preserveScroll: true,
                onSuccess: () => { setProcessing(false); handleClose(); },
                onError: () => { setProcessing(false); setError("Failed to reschedule. Please try again."); },
            }
        );
    };

    const today = new Date().toISOString().split("T")[0];

    return (
        <>
            <div
                className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
                onClick={handleClose}
            />
            <div
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-sm transform flex-col rounded-lg bg-gray-100 p-3 shadow-2xl transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "translate-x-[calc(100%+16px)]"}`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                        <div>
                            <h2 className="text-sm font-semibold text-gray-800">Reschedule Appointment</h2>
                            {appointment && (
                                <p className="mt-0.5 text-xs text-gray-400 line-clamp-1">{appointment.title}</p>
                            )}
                        </div>
                        <button onClick={handleClose} className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100">
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">

                        {/* Timezone */}
                        <div className="space-y-1.5">
                            <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                                Timezone <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <select
                                    value={timezone}
                                    onChange={(e) => { setTimezone(e.target.value); setError(""); }}
                                    className="flex h-10 w-full appearance-none rounded-md border border-gray-200 bg-white px-3 py-2 pr-9 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200"
                                >
                                    <option value="">Enter Timezone</option>
                                    {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            </div>
                        </div>

                        {/* Date + Time */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                                    Date <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <Input
                                        type="date"
                                        min={today}
                                        value={date}
                                        onChange={(e) => { setDate(e.target.value); setError(""); }}
                                        className="border-gray-200 bg-white pl-9 text-sm"
                                    />
                                </div>
                                <p className="text-xs text-gray-400">Date must be in YYYY-MM-DD (2024-02-13) format.</p>
                            </div>
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                                    Time <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <Input
                                        type="time"
                                        value={time}
                                        onChange={(e) => { setTime(e.target.value); setError(""); }}
                                        className="border-gray-200 bg-white pl-9 text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Reason */}
                        <div className="space-y-1.5">
                            <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                                Reason for Rescheduling <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={reason}
                                onChange={(e) => { setReason(e.target.value); setError(""); }}
                                placeholder="Enter a description"
                                rows={4}
                                className="w-full resize-none rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200"
                            />
                        </div>

                        {/* Error */}
                        {error && (
                            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 ring-1 ring-red-200">
                                {error}
                            </p>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-5 py-4">
                        <Button variant="ghost" onClick={handleClose} disabled={processing} className="text-gray-600">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={processing}
                            className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            {processing ? "Saving…" : "Confirm Reschedule"}
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}