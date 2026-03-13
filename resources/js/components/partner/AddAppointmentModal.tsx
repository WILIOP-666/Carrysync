// components/partner/AddAppointmentModal.tsx
import { useState, useEffect } from "react";
import { X, Calendar, Clock, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { router } from "@inertiajs/react";
import type { Appointment } from "@/components/partner/AppointmentsTab";

interface Invitee { value: string; label: string; }

interface AddAppointmentModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    partnerId: number;
    partnerName?: string;
    inviteeOptions?: Invitee[];
    editingAppointment?: Appointment | null;
}
const TIMEZONES = [
    "UTC", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
    "Europe/London", "Europe/Paris", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore",
    "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland",
];

function Field({ label, required, hint, error, children }: {
    label: string; required?: boolean; hint?: string; error?: string; children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                {label}{required && <span className="text-red-500">*</span>}
            </label>
            {children}
            {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}

export default function AddAppointmentModal({
    open, onOpenChange, partnerId, partnerName = "", inviteeOptions = [],
    editingAppointment,
}: AddAppointmentModalProps) {

    const [processing, setProcessing] = useState(false);
    const [inviteeOpen, setInviteeOpen] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

    useEffect(() => {
    if (editingAppointment) {
        setRelatedTo(
            editingAppointment.related_to === "Partner" ? "Partner" : "Client"
        );
        setForm({
            client_name: editingAppointment.client_name ?? partnerName,
            timezone: editingAppointment.timezone ?? "",
            date: editingAppointment.date ?? "",
            time: editingAppointment.time ?? "00:00",
            title: editingAppointment.title ?? "",
            description: editingAppointment.description ?? "",
            invitees: editingAppointment.invitees ?? [],
        });
    } else {
        setRelatedTo("Client");
        setForm({ client_name: partnerName, timezone: "", date: "", time: "00:00", title: "", description: "", invitees: [] });
    }
}, [editingAppointment]);

    const handleSubmit = () => {
        const errs: Record<string, string> = {};
        if (!form.client_name.trim()) errs.client_name = "Required";
        if (!form.timezone) errs.timezone = "Required";
        if (!form.date) errs.date = "Required";
        if (!form.title.trim()) errs.title = "Required";
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setProcessing(true);

        if (editingAppointment) {
            // ← UPDATE existing
            router.put(`/partners/${partnerId}/appointments/${editingAppointment.id}`,
                { ...form, related_to: relatedTo, status: editingAppointment.status },
                {
                    onSuccess: () => { setProcessing(false); handleClose(); },
                    onError: () => setProcessing(false),
                }
            );
        } else {
            // ← CREATE new
            router.post(`/partners/${partnerId}/appointments`,
                { ...form, related_to: relatedTo },
                {
                    onSuccess: () => { setProcessing(false); handleClose(); },
                    onError: () => setProcessing(false),
                }
            );
        }
    };

    const [relatedTo, setRelatedTo] = useState<"Client" | "Partner">("Client");
    const [form, setForm] = useState({
        client_name: partnerName,
        timezone: "",
        date: "",
        time: "00:00",
        title: "",
        description: "",
        invitees: [] as string[],
    });

    const handleClose = () => {
        setForm({ client_name: partnerName, timezone: "", date: "", time: "00:00", title: "", description: "", invitees: [] });
        setErrors({});
        onOpenChange(false);
    };

    const toggleInvitee = (val: string) =>
        setForm((f) => ({
            ...f,
            invitees: f.invitees.includes(val) ? f.invitees.filter((v) => v !== val) : [...f.invitees, val],
        }));

    return (
        <>
            <div className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`} onClick={handleClose} />
            <div className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-sm transform flex-col rounded-lg bg-gray-100 p-3 shadow-2xl transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "translate-x-[calc(100%+16px)]"}`}>
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4">
                        <h2 className="text-sm font-semibold text-gray-800">Add Appointment</h2>
                        <button onClick={handleClose} className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100">
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-5 pb-5">

                        {/* Related to */}
                        <div className="space-y-1.5">
                            <p className="text-sm font-medium text-gray-700">Related to</p>
                            <div className="inline-flex rounded-md border border-gray-200 bg-gray-50 p-0.5">
                                {(["Client", "Partner"] as const).map((opt) => (
                                    <button
                                        key={opt}
                                        onClick={() => setRelatedTo(opt)}
                                        className={`rounded px-4 py-1 text-sm font-medium transition-colors ${relatedTo === opt ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Client Name */}
                        <Field label="Client Name" required error={errors.client_name}>
                            <Input value={form.client_name} onChange={(e) => set("client_name", e.target.value)}
                                placeholder="Murdoch Institute of Technology"
                                className="border-gray-200 bg-white text-sm placeholder:text-gray-400" />
                        </Field>

                        {/* Timezone */}
                        <Field label="Timezone" required error={errors.timezone}>
                            <div className="relative">
                                <select value={form.timezone} onChange={(e) => set("timezone", e.target.value)}
                                    className="flex h-10 w-full appearance-none rounded-md border border-gray-200 bg-white px-3 py-2 pr-9 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200">
                                    <option value="">Enter Timezone</option>
                                    {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            </div>
                        </Field>

                        {/* Date + Time */}
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Date" required error={errors.date} hint="Date must be in YYYY-MM-DD (2024-02-13) format.">
                                <div className="relative">
                                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <Input value={form.date} onChange={(e) => set("date", e.target.value)}
                                        placeholder="YYYY-MM-DD"
                                        className="border-gray-200 bg-white pl-9 text-sm placeholder:text-gray-400" />
                                </div>
                            </Field>
                            <Field label="Time" required>
                                <div className="relative">
                                    <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <Input type="time" value={form.time} onChange={(e) => set("time", e.target.value)}
                                        className="border-gray-200 bg-white pl-9 text-sm" />
                                </div>
                            </Field>
                        </div>

                        {/* Title */}
                        <Field label="Title" required error={errors.title}>
                            <Input value={form.title} onChange={(e) => set("title", e.target.value)}
                                placeholder="Enter Title"
                                className="border-gray-200 bg-white text-sm placeholder:text-gray-400" />
                        </Field>

                        {/* Description */}
                        <Field label="Description" hint="This is a hint text to help user.">
                            <textarea value={form.description} onChange={(e) => set("description", e.target.value)}
                                placeholder="Enter a description" rows={4}
                                className="w-full resize-none rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200" />
                        </Field>

                        {/* Invitees */}
                        <Field label="Invitees">
                            <div className="relative">
                                <button onClick={() => setInviteeOpen((p) => !p)}
                                    className="flex h-10 w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-400 hover:border-gray-300">
                                    {form.invitees.length > 0 ? `${form.invitees.length} selected` : "Select Invitees"}
                                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${inviteeOpen ? "rotate-180" : ""}`} />
                                </button>
                                {inviteeOpen && inviteeOptions.length > 0 && (
                                    <div className="absolute left-0 top-full z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg">
                                        {inviteeOptions.map((opt) => (
                                            <button key={opt.value} onClick={() => toggleInvitee(opt.value)}
                                                className={`flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 ${form.invitees.includes(opt.value) ? "text-indigo-600" : "text-gray-700"}`}>
                                                <span className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] font-bold ${form.invitees.includes(opt.value) ? "border-indigo-500 bg-indigo-500 text-white" : "border-gray-300"}`}>
                                                    {form.invitees.includes(opt.value) && "✓"}
                                                </span>
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Field>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-5 py-4">
                        <Button variant="ghost" onClick={handleClose} disabled={processing} className="text-gray-600">Cancel</Button>
                        <Button onClick={handleSubmit} disabled={processing} className="bg-indigo-600 text-white hover:bg-indigo-700">
                            {processing ? "Saving…" : "Create"}
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}