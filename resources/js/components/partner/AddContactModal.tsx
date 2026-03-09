// components/partner/AddContactModal.tsx
import { IconAssets } from '@/components/icon-assets';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useForm } from '@inertiajs/react';
import { ChevronDown, Info, Maximize2, Minimize2, X } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

// ── Types ─────────────────────────────────────────────────────────────────────

interface BranchOption {
    value: string;
    label: string;
}

interface AddContactModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    partnerId: number;
    branchOptions?: BranchOption[];
}

// ── Field wrapper (matches AddPartnerModal style) ─────────────────────────────

function Field({
    label,
    required,
    error,
    children,
}: {
    label: string;
    required?: boolean;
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
            {error && <p className="text-sm text-crm-danger-400">{error}</p>}
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AddContactModal({
    open,
    onOpenChange,
    partnerId,
    branchOptions = [],
}: AddContactModalProps) {
    const [showMore, setShowMore] = useState(false);
    const [expanded, setExpanded] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        branch_id: '',
        phone: '',
        fax: '',
        department: '',
        position: '',
        is_primary: false,
    });

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) handleClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    // Reset expanded/showMore when modal closes
    useEffect(() => {
        if (!open) { setShowMore(false); setExpanded(false); }
    }, [open]);

    const handleClose = () => { reset(); onOpenChange(false); };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/partners/${partnerId}/contacts`, {
            onSuccess: () => { reset(); onOpenChange(false); },
            onError: (errs) => console.error('Contact form errors:', errs),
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

            {/* Drawer — narrows or widens based on expanded toggle */}
            <div
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] transform flex-col rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                    } ${expanded ? 'w-full max-w-2xl' : 'w-full max-w-md'}`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <h2 className="text-sm font-semibold text-crm-grey-h1">Add New Contact</h2>
                        <div className="flex items-center gap-1">
                            {/* Expand/collapse toggle */}
                            <button
                                type="button"
                                onClick={() => setExpanded((p) => !p)}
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

                            {/* Name */}
                            <Field label="Name" required error={errors.name}>
                                <Input
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Enter Name"
                                    required
                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                />
                            </Field>

                            {/* Email Address */}
                            <Field label="Email Address" required error={errors.email}>
                                <Input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="Enter Email Id"
                                    required
                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                />
                            </Field>

                            {/* Branch */}
                            <Field label="Branch" required error={errors.branch_id}>
                                <div className="relative">
                                    <select
                                        value={data.branch_id}
                                        onChange={(e) => setData('branch_id', e.target.value)}
                                        required
                                        className="flex h-10 w-full appearance-none rounded-md border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 pr-9 text-sm text-crm-grey-h1 ring-offset-background placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crm-primary-normal/20"
                                    >
                                        <option value="" className="text-crm-grey-h5">Select a Branch</option>
                                        {branchOptions.map((b) => (
                                            <option key={b.value} value={b.value}>{b.label}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-crm-grey-h4" />
                                </div>
                            </Field>

                            {/* ── More options (expanded section) ─────────── */}
                            {showMore && (
                                <div className="space-y-4 border-t border-crm-stroke-light pt-4">

                                    {/* Phone Number */}
                                    <Field label="Phone Number" error={errors.phone}>
                                        <div className="phone-input-wrapper">
                                            <PhoneInput
                                                country="au"
                                                value={data.phone}
                                                onChange={(val) => setData('phone', val)}
                                                enableSearch
                                                searchPlaceholder="Search country..."
                                                inputStyle={{
                                                    width: '100%',
                                                    height: '40px',
                                                    fontSize: '14px',
                                                    fontFamily: 'inherit',
                                                    color: 'var(--crm-grey-h1, #111827)',
                                                    backgroundColor: 'var(--crm-grey-light-input, #f9fafb)',
                                                    border: '1px solid var(--crm-stroke-hard, #d1d5db)',
                                                    borderRadius: '6px',
                                                    paddingLeft: '52px',
                                                    boxShadow: 'none',
                                                    outline: 'none',
                                                }}
                                                buttonStyle={{
                                                    backgroundColor: 'var(--crm-grey-light-input, #f9fafb)',
                                                    border: '1px solid var(--crm-stroke-hard, #d1d5db)',
                                                    borderRight: 'none',
                                                    borderRadius: '6px 0 0 6px',
                                                    padding: '0 8px',
                                                }}
                                                dropdownStyle={{
                                                    fontFamily: 'inherit',
                                                    fontSize: '14px',
                                                    borderRadius: '6px',
                                                    border: '1px solid var(--crm-stroke-light, #e5e7eb)',
                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                                }}
                                                searchStyle={{
                                                    fontFamily: 'inherit',
                                                    fontSize: '13px',
                                                    border: '1px solid var(--crm-stroke-hard, #d1d5db)',
                                                    borderRadius: '4px',
                                                    padding: '6px 8px',
                                                    width: 'calc(100% - 16px)',
                                                    margin: '4px 8px',
                                                }}
                                            />
                                            <style>{`
                                                .phone-input-wrapper .react-tel-input .form-control:focus {
                                                    border-color: var(--crm-primary-normal, #2563eb) !important;
                                                    box-shadow: 0 0 0 2px color-mix(in srgb, var(--crm-primary-normal, #2563eb) 20%, transparent) !important;
                                                }
                                                .phone-input-wrapper .react-tel-input .flag-dropdown:hover,
                                                .phone-input-wrapper .react-tel-input .flag-dropdown.open {
                                                    background-color: var(--crm-grey-light-input, #f9fafb) !important;
                                                    border-color: var(--crm-stroke-hard, #d1d5db) !important;
                                                }
                                                .phone-input-wrapper .react-tel-input .selected-flag:hover,
                                                .phone-input-wrapper .react-tel-input .selected-flag:focus {
                                                    background-color: transparent !important;
                                                }
                                                .phone-input-wrapper .react-tel-input .country-list .country.highlight,
                                                .phone-input-wrapper .react-tel-input .country-list .country:hover {
                                                    background-color: #f3f4f6 !important;
                                                }
                                            `}</style>
                                        </div>
                                    </Field>

                                    {/* Fax */}
                                    <Field label="Fax" error={errors.fax}>
                                        <Input
                                            value={data.fax}
                                            onChange={(e) => setData('fax', e.target.value)}
                                            placeholder=""
                                            className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        />
                                    </Field>

                                    {/* Department */}
                                    <Field label="Department" error={errors.department}>
                                        <Input
                                            value={data.department}
                                            onChange={(e) => setData('department', e.target.value)}
                                            placeholder=""
                                            className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        />
                                    </Field>

                                    {/* Position */}
                                    <Field label="Position" error={errors.position}>
                                        <Input
                                            value={data.position}
                                            onChange={(e) => setData('position', e.target.value)}
                                            placeholder=""
                                            className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        />
                                    </Field>
                                </div>
                            )}

                            {/* Make this a primary contact */}
                            <div className="space-y-1 border-t border-crm-stroke-light pt-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-crm-grey-h2">
                                        Make this a primary contact
                                    </span>
                                    <Switch
                                        checked={data.is_primary}
                                        onCheckedChange={(val) => setData('is_primary', val)}
                                    />
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Info className="h-3.5 w-3.5 flex-shrink-0 text-crm-grey-h4" />
                                    <p className="text-xs italic text-crm-grey-h4">
                                        This contact will become the primary contact for this partner.
                                    </p>
                                </div>
                            </div>

                            {/* View more / less options */}
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-crm-grey-h3">
                                    {showMore ? 'View Less options' : 'View more options'}
                                </span>
                                <Switch
                                    checked={showMore}
                                    onCheckedChange={setShowMore}
                                />
                            </div>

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
                                {processing ? 'Saving…' : 'Save'}
                            </Button>
                        </div>
                    </form>

                </div>
            </div>
        </>
    );
}