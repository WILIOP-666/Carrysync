// components/partner/ScheduleFollowUpModal.tsx
import { useState } from "react";
import { X, Calendar, Clock, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { router } from "@inertiajs/react";

type FollowUpType = "immediate" | "monthly" | "quarterly" | "custom";

interface ScheduleFollowUpModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointmentId: number | string;
    appointmentDate?: string;
    partnerId: number;
}

const TIMEZONES = [
    "UTC", "America/New_York", "America/Chicago", "America/Los_Angeles",
    "Europe/London", "Europe/Paris", "Asia/Dubai", "Asia/Kolkata",
    "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney",
];

const OPTIONS: { value: FollowUpType; label: string; description: string }[] = [
    { value: "immediate", label: "Immediate Follow-up", description: "Schedule within the next week" },
    { value: "monthly", label: "Monthly Follow-up", description: "Schedule for the next month(Same date/time)" },
    { value: "quarterly", label: "Quarterly Review", description: "Schedule for the next quarter" },
    { value: "custom", label: "Custom Schedule", description: "Choose a specific date and time" },
];

function getSuggestedLabel(type: FollowUpType, baseDate?: string): string {
    const base = baseDate ? new Date(baseDate) : new Date();
    const fmt = (d: Date) =>
        d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) + " at 9:00 AM";

    if (type === "immediate") {
        const d = new Date(base); d.setDate(d.getDate() + 7);
        return `${fmt(d)} (Next week)`;
    }
    if (type === "monthly") {
        const d = new Date(base); d.setMonth(d.getMonth() + 1);
        return `${fmt(d)} (Next month, same date)`;
    }
    if (type === "quarterly") {
        const d = new Date(base); d.setMonth(d.getMonth() + 3);
        return `${fmt(d)} (Next quarter)`;
    }
    return "";
}

export default function ScheduleFollowUpModal({
    open, onOpenChange, appointmentId, appointmentDate, partnerId,
}: ScheduleFollowUpModalProps) {
    const [selected, setSelected] = useState<FollowUpType>("immediate");
    const [customTimezone, setCustomTimezone] = useState("");
    const [customDate, setCustomDate] = useState("");
    const [customTime, setCustomTime] = useState("00:00");
    const [processing, setProcessing] = useState(false);

    const handleClose = () => {
        setSelected("immediate");
        setCustomTimezone(""); setCustomDate(""); setCustomTime("00:00");
        onOpenChange(false);
    };

    const handleSchedule = () => {
        setProcessing(true);
        router.post(`/partners/${partnerId}/appointments/${appointmentId}/follow-up`, {  // ← FIX URL
            type: selected,
            ...(selected === "custom" && { timezone: customTimezone, date: customDate, time: customTime }),
        }, {
            onSuccess: () => { setProcessing(false); handleClose(); },
            onError: () => setProcessing(false),
        });
    };

    const suggested = selected !== "custom" ? getSuggestedLabel(selected, appointmentDate) : null;

    return (
        <>
            <div className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`} onClick={handleClose} />
            <div className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-sm transform flex-col rounded-lg bg-gray-100 p-3 shadow-2xl transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "translate-x-[calc(100%+16px)]"}`}>
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4">
                        <h2 className="text-sm font-semibold text-gray-800">Schedule Follow-up</h2>
                        <button onClick={handleClose} className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100">
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-5">
                        <p className="text-sm font-semibold text-gray-800">Follow-up Type</p>

                        {/* Radio options */}
                        <div className="space-y-2">
                            {OPTIONS.map((opt) => (
                                <button key={opt.value} onClick={() => setSelected(opt.value)}
                                    className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition ${selected === opt.value ? "border-indigo-300 bg-indigo-50/60" : "border-gray-200 bg-white hover:border-gray-300"}`}>
                                    {/* Radio circle */}
                                    <div className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition ${selected === opt.value ? "border-indigo-600" : "border-gray-300"}`}>
                                        {selected === opt.value && (
                                            <div className="h-2.5 w-2.5 rounded-full bg-indigo-600 flex items-center justify-center">
                                                <svg viewBox="0 0 10 10" className="h-2 w-2" fill="white">
                                                    <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">{opt.label}</p>
                                        <p className="text-xs text-gray-500">{opt.description}</p>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Suggested schedule (non-custom) */}
                        {suggested && (
                            <div className="rounded-lg bg-indigo-50/40 px-4 py-3">
                                <p className="text-xs font-medium text-indigo-500">Suggested Schedule:</p>
                                <p className="mt-0.5 text-sm font-semibold text-indigo-700">{suggested}</p>
                            </div>
                        )}

                        {/* Custom fields */}
                        {selected === "custom" && (
                            <div className="space-y-3 border-t border-gray-100 pt-3">
                                {/* Timezone */}
                                <div className="space-y-1.5">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                                        Timezone <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <select value={customTimezone} onChange={(e) => setCustomTimezone(e.target.value)}
                                            className="flex h-10 w-full appearance-none rounded-md border border-gray-200 bg-white px-3 py-2 pr-9 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200">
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
                                            <Input value={customDate} onChange={(e) => setCustomDate(e.target.value)}
                                                placeholder="YYYY-MM-DD"
                                                className="border-gray-200 bg-white pl-9 text-sm placeholder:text-gray-400" />
                                        </div>
                                        <p className="text-[10px] text-gray-400">Date must be in YYYY-MM-DD (2024-02-13) format.</p>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                                            Time <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                            <Input type="time" value={customTime} onChange={(e) => setCustomTime(e.target.value)}
                                                className="border-gray-200 bg-white pl-9 text-sm" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-5 py-4">
                        <Button variant="ghost" onClick={handleClose} disabled={processing} className="text-gray-600">Back</Button>
                        <Button onClick={handleSchedule} disabled={processing} className="bg-indigo-600 text-white hover:bg-indigo-700">
                            {processing ? "Scheduling…" : "Schedule"}
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}