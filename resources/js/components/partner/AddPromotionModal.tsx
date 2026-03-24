// components/partner/AddPromotionModal.tsx
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { Calendar, ChevronDown, Info, Maximize2, Minimize2, Paperclip, X } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Promotion {
    id: number | string;
    title: string;
    description: string;
    start_date: string;
    expiry_date: string;
    related_to: 'all' | 'selected';
    products: string[];
    attachments?: string[];
}

interface AddPromotionModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    partnerId: number;
    editing?: Promotion | null;
    productOptions?: Array<{ value: string; label: string }>;
}

// ── Field wrapper ─────────────────────────────────────────────────────────────

function Field({
    label,
    required,
    hint,
    error,
    children,
}: {
    label: string;
    required?: boolean;
    hint?: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                {label}
                {required && <span className="text-crm-danger-400">*</span>}
            </label>
            {children}
            {hint && <p className="text-xs italic text-crm-grey-h4">{hint}</p>}
            {error && <p className="text-sm text-crm-danger-400">{error}</p>}
        </div>
    );
}

// ── Product Multi-select ──────────────────────────────────────────────────────

function ProductMultiSelect({
    options,
    selected,
    onChange,
}: {
    options: Array<{ value: string; label: string }>;
    selected: string[];
    onChange: (vals: string[]) => void;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handler(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const toggle = (val: string) =>
        onChange(selected.includes(val) ? selected.filter(v => v !== val) : [...selected, val]);

    const selectedLabels = options.filter(o => selected.includes(o.value));

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                onClick={() => setOpen(v => !v)}
                className="flex min-h-[40px] w-full flex-wrap items-center gap-1.5 rounded-md border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-sm text-left focus:outline-none focus:border-crm-primary-normal focus:ring-2 focus:ring-crm-primary-normal/20"
            >
                {selectedLabels.length === 0 ? (
                    <span className="text-crm-grey-h5">Select Products</span>
                ) : (
                    selectedLabels.map(o => (
                        <span
                            key={o.value}
                            className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700"
                        >
                            {o.label}
                            <button
                                type="button"
                                onClick={e => { e.stopPropagation(); toggle(o.value); }}
                                className="hover:text-indigo-900"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    ))
                )}
                <ChevronDown className={`ml-auto h-4 w-4 text-crm-grey-h4 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="absolute left-0 top-full z-50 mt-1 w-full rounded-lg border border-crm-stroke-light bg-white shadow-lg overflow-hidden">
                    <div className="max-h-48 overflow-y-auto py-1">
                        {options.length === 0 ? (
                            <p className="px-3 py-2 text-xs text-crm-grey-h4">No products available</p>
                        ) : (
                            options.map(o => {
                                const checked = selected.includes(o.value);
                                return (
                                    <button
                                        key={o.value}
                                        type="button"
                                        onClick={() => toggle(o.value)}
                                        className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-crm-grey-h2 hover:bg-crm-main-fill-bg"
                                    >
                                        <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${checked ? 'bg-crm-primary-normal border-crm-primary-normal' : 'border-crm-stroke-hard bg-white'}`}>
                                            {checked && (
                                                <svg viewBox="0 0 10 8" className="h-2.5 w-2.5">
                                                    <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                                </svg>
                                            )}
                                        </span>
                                        {o.label}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AddPromotionModal({
    open,
    onOpenChange,
    partnerId,
    editing = null,
    productOptions = [],
}: AddPromotionModalProps) {
    const [expanded, setExpanded] = useState(false);
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        description: '',
        start_date: today,
        expiry_date: today,
        related_to: 'all' as 'all' | 'selected',
        products: [] as string[],
    });

    // Sync form fields when editing target changes
    useEffect(() => {
        if (open) {
            setData({
                title: editing?.title ?? '',
                description: editing?.description ?? '',
                start_date: editing?.start_date ?? today,
                expiry_date: editing?.expiry_date ?? today,
                related_to: editing?.related_to ?? 'all',
                products: editing?.products ?? [],
            });
        }
    }, [open, editing]);

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) handleClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    // Reset expanded when modal closes
    useEffect(() => {
        if (!open) setExpanded(false);
    }, [open]);

    const handleClose = () => { reset(); onOpenChange(false); };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        const url = editing
            ? `/partners/${partnerId}/promotions/${editing.id}`
            : `/partners/${partnerId}/promotions`;
        post(url, {
            onSuccess: () => { reset(); onOpenChange(false); },
            onError: (errs) => console.error('Promotion form errors:', errs),
        });
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                onClick={handleClose}
            />

            {/* Drawer */}
            <div
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] transform flex-col rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                    } ${expanded ? 'w-full max-w-2xl' : 'w-full max-w-md'}`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <h2 className="text-sm font-semibold text-crm-grey-h1">
                            {editing ? 'Edit Promotion' : 'Add New Promotion'}
                        </h2>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setExpanded(p => !p)}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                                aria-label={expanded ? 'Collapse' : 'Expand'}
                            >
                                {expanded
                                    ? <Minimize2 className="h-3.5 w-3.5" />
                                    : <Maximize2 className="h-3.5 w-3.5" />
                                }
                            </button>
                            <button
                                type="button"
                                onClick={handleClose}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                                aria-label="Close"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Body */}
                    <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5">

                            {/* Promotion Title */}
                            <Field label="Promotion Title" required error={errors.title}>
                                <div className="relative">
                                    <Input
                                        value={data.title}
                                        onChange={e => setData('title', e.target.value)}
                                        placeholder="Enter Title"
                                        required
                                        className="pr-8 border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-crm-grey-h4">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
                                        </svg>
                                    </span>
                                </div>
                            </Field>

                            {/* Description */}
                            <Field
                                label="Description"
                                required
                                hint="This is a hint text to help user."
                                error={errors.description}
                            >
                                <textarea
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    placeholder="Enter a description"
                                    required
                                    rows={4}
                                    className="flex w-full rounded-md border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-sm text-crm-grey-h1 placeholder:text-crm-grey-h5 focus:outline-none focus:border-crm-primary-normal focus:ring-2 focus:ring-crm-primary-normal/20 resize-none"
                                />
                            </Field>

                            {/* Start Date + Expiry Date */}
                            <div className="grid grid-cols-2 gap-4">
                                <Field
                                    label="Start Date"
                                    required
                                    hint="Date must be in YYYY-MM-DD (2024-02-12) format."
                                    error={errors.start_date}
                                >
                                    <div className="relative">
                                        <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-crm-grey-h4" />
                                        <Input
                                            type="date"
                                            value={data.start_date}
                                            onChange={e => setData('start_date', e.target.value)}
                                            required
                                            className="pl-9 border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        />
                                    </div>
                                </Field>

                                <Field
                                    label="Expiry Date"
                                    required
                                    hint="Date must be in YYYY-MM-DD (2024-02-12) format."
                                    error={errors.expiry_date}
                                >
                                    <div className="relative">
                                        <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-crm-grey-h4" />
                                        <Input
                                            type="date"
                                            value={data.expiry_date}
                                            onChange={e => setData('expiry_date', e.target.value)}
                                            required
                                            className="pl-9 border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        />
                                    </div>
                                </Field>
                            </div>

                            {/* Upload Attachments */}
                            <div className="flex items-center gap-2 text-sm text-crm-grey-h3">
                                <Paperclip className="h-4 w-4 text-crm-grey-h4" />
                                <span>Upload Attachments</span>
                                <Info className="h-3.5 w-3.5 text-crm-grey-h4" />
                            </div>

                            {/* Related to toggle */}
                            <Field label="Related to">
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setData('related_to', 'all')}
                                        className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${data.related_to === 'all'
                                                ? 'bg-crm-primary-normal text-white'
                                                : 'bg-crm-grey-light-input text-crm-grey-h3 hover:bg-crm-stroke-light'
                                            }`}
                                    >
                                        All Products
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setData('related_to', 'selected')}
                                        className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${data.related_to === 'selected'
                                                ? 'bg-crm-primary-normal text-white'
                                                : 'bg-crm-grey-light-input text-crm-grey-h3 hover:bg-crm-stroke-light'
                                            }`}
                                    >
                                        Select Products
                                    </button>
                                </div>
                            </Field>

                            {/* Choose Products — only when "selected" */}
                            {data.related_to === 'selected' && (
                                <Field label="Choose Products" required error={errors.products as string}>
                                    <ProductMultiSelect
                                        options={productOptions}
                                        selected={data.products}
                                        onChange={vals => setData('products', vals)}
                                    />
                                </Field>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={handleClose}
                                disabled={processing}
                                className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" variant="default" disabled={processing}>
                                {processing ? 'Saving…' : editing ? 'Update' : 'Save'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}