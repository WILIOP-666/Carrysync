// components/partner/AgreementsTab.tsx
import { useState, useRef, useEffect } from "react";
import { Calendar, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface AgreementData {
    contractExpiryDate: string;
    representingRegions: string[];
    commissionPercentage: string;
    defaultSuperAgent: string;
}

interface AgreementsTabProps {
    initialData?: Partial<AgreementData>;
    superAgentOptions?: Array<{ value: string; label: string }>;
    regionOptions?: Array<{ value: string; label: string }>;
    onSave?: (data: AgreementData) => void;
    onCancel?: () => void;
}

// ── Region multi-select ───────────────────────────────────────────────────────

const DEFAULT_REGIONS = [
    { value: "australia", label: "Australia" },
    { value: "america", label: "America" },
    { value: "canada", label: "Canada" },
    { value: "uk", label: "United Kingdom" },
    { value: "india", label: "India" },
    { value: "uae", label: "UAE" },
    { value: "singapore", label: "Singapore" },
    { value: "newzealand", label: "New Zealand" },
];

function RegionMultiSelect({
    selected,
    onChange,
    options,
}: {
    selected: string[];
    onChange: (vals: string[]) => void;
    options: Array<{ value: string; label: string }>;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handler(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const toggle = (val: string) => {
        onChange(
            selected.includes(val) ? selected.filter((v) => v !== val) : [...selected, val]
        );
    };

    const getLabel = (val: string) =>
        options.find((o) => o.value === val)?.label ?? val;

    return (
        <div ref={ref} className="relative">
            <div
                className="flex min-h-[38px] w-full cursor-pointer flex-wrap items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm focus-within:border-indigo-400 focus-within:ring-1 focus-within:ring-indigo-200"
                onClick={() => setOpen((o) => !o)}
            >
                {selected.length === 0 && (
                    <span className="text-gray-400">Select regions…</span>
                )}
                {selected.map((val) => (
                    <span
                        key={val}
                        className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-xs font-medium text-gray-700"
                    >
                        {getLabel(val)}
                        <button
                            type="button"
                            className="text-gray-400 hover:text-gray-600"
                            onClick={(e) => {
                                e.stopPropagation();
                                toggle(val);
                            }}
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </span>
                ))}
                <ChevronDown
                    className={`ml-auto h-4 w-4 flex-shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
                />
            </div>

            {open && (
                <div className="absolute z-20 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg">
                    <ul className="max-h-52 overflow-y-auto py-1">
                        {options.map((opt) => (
                            <li
                                key={opt.value}
                                className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 ${selected.includes(opt.value) ? "text-indigo-600" : "text-gray-700"
                                    }`}
                                onClick={() => toggle(opt.value)}
                            >
                                <span
                                    className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border text-[10px] font-bold ${selected.includes(opt.value)
                                            ? "border-indigo-500 bg-indigo-500 text-white"
                                            : "border-gray-300"
                                        }`}
                                >
                                    {selected.includes(opt.value) && "✓"}
                                </span>
                                {opt.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

// ── Super Agent select ────────────────────────────────────────────────────────

function SuperAgentSelect({
    value,
    onChange,
    options,
}: {
    value: string;
    onChange: (val: string) => void;
    options: Array<{ value: string; label: string }>;
}) {
    return (
        <div className="relative">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full appearance-none rounded-md border border-gray-200 bg-white px-3 py-2 pr-9 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200"
            >
                <option value="">Select Super Agent</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function AgreementsTab({
    initialData = {},
    superAgentOptions = [],
    regionOptions = DEFAULT_REGIONS,
    onSave,
    onCancel,
}: AgreementsTabProps) {
    const [form, setForm] = useState<AgreementData>({
        contractExpiryDate: initialData.contractExpiryDate ?? "",
        representingRegions: initialData.representingRegions ?? [],
        commissionPercentage: initialData.commissionPercentage ?? "0.00",
        defaultSuperAgent: initialData.defaultSuperAgent ?? "",
    });

    const [dateError, setDateError] = useState("");

    const handleDateChange = (val: string) => {
        setForm((f) => ({ ...f, contractExpiryDate: val }));
        // Validate YYYY-MM-DD
        const iso = /^\d{4}-\d{2}-\d{2}$/;
        setDateError(val && !iso.test(val) ? "Date must be in YYYY-MM-DD (2024-02-12) format." : "");
    };

    const handleCommissionChange = (val: string) => {
        // Allow only numeric / decimal input
        if (val === "" || /^\d*\.?\d{0,2}$/.test(val)) {
            setForm((f) => ({ ...f, commissionPercentage: val }));
        }
    };

    const handleSave = () => {
        if (dateError) return;
        onSave?.(form);
    };

    return (
        <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm">
            {/* Section header */}
            <div className="border-b border-gray-100 px-6 py-4">
                <h2 className="text-base font-semibold text-gray-800">Contract Information</h2>
            </div>

            {/* Form grid */}
            <div className="px-6 py-6">
                <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">

                    {/* Contract Expiry Date */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-gray-700">
                            Contract Expiry Date
                        </label>
                        <div className="relative">
                            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Select Date"
                                value={form.contractExpiryDate}
                                onChange={(e) => handleDateChange(e.target.value)}
                                className={`w-full rounded-md border py-2 pl-9 pr-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-1 ${dateError
                                        ? "border-red-400 focus:border-red-400 focus:ring-red-200"
                                        : "border-gray-200 focus:border-indigo-400 focus:ring-indigo-200"
                                    }`}
                            />
                        </div>
                        <p className={`text-xs ${dateError ? "text-red-500" : "text-gray-400"}`}>
                            {dateError || "Date must be in YYYY-MM-DD (2024-02-12) format."}
                        </p>
                    </div>

                    {/* Representing Regions */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-gray-700">
                            Representing Regions
                        </label>
                        <RegionMultiSelect
                            selected={form.representingRegions}
                            onChange={(vals) => setForm((f) => ({ ...f, representingRegions: vals }))}
                            options={regionOptions}
                        />
                    </div>

                    {/* Commission Percentage */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-gray-700">
                            Commission Percentage
                        </label>
                        <input
                            type="text"
                            inputMode="decimal"
                            value={form.commissionPercentage}
                            onChange={(e) => handleCommissionChange(e.target.value)}
                            onBlur={() => {
                                const num = parseFloat(form.commissionPercentage);
                                if (!isNaN(num)) {
                                    setForm((f) => ({ ...f, commissionPercentage: num.toFixed(2) }));
                                }
                            }}
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200"
                        />
                    </div>

                    {/* Default Super Agent */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-gray-700">
                            Default Super Agent
                        </label>
                        <SuperAgentSelect
                            value={form.defaultSuperAgent}
                            onChange={(val) => setForm((f) => ({ ...f, defaultSuperAgent: val }))}
                            options={superAgentOptions}
                        />
                        <p className="text-xs text-gray-400 italic">
                            Select this super agent if you don't represent this partner directly.
                        </p>
                    </div>
                </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
                <Button
                    variant="ghost"
                    className="text-sm text-gray-600 hover:text-gray-800"
                    onClick={onCancel}
                >
                    Cancel
                </Button>
                <Button
                    className="bg-indigo-600 text-sm text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-400 focus:ring-offset-1"
                    onClick={handleSave}
                    disabled={!!dateError}
                >
                    Save Changes
                </Button>
            </div>
        </div>
    );
}