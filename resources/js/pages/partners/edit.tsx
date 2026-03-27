import Dropzone from '@/components/Dropzone';
import { IconAssets } from '@/components/icon-assets';
import { Button } from '@/components/ui/button';
import CurrencySelect from '@/components/ui/currency-select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SelectPills from '@/components/ui/select-pills';
import { Switch } from '@/components/ui/switch';
import partners from '@/routes/partners';
import { useForm } from '@inertiajs/react';
import { City, Country, State } from 'country-state-city';
import { Building2, ChevronDown, Plus, Search, Trash2, X } from 'lucide-react';
import { FormEventHandler, useEffect, useMemo, useRef, useState } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

interface Branch {
    partner_branch_id?: number;
    branch_name: string;
    email: string;
    country: string;
    state: string;
    city: string;
}

interface Partner {
    partner_id: number;
    partner_name: string;
    email: string;
    country?: string;
    state?: string;
    city?: string;
    master_category_id?: string;
    partner_type_id?: string;
    phone?: string;
    currency?: string;
    bussiness_registration_number?: string;
    commission_report?: boolean;
    street?: string;
    zip?: string;
    fax?: string;
    website?: string;
    url?: string;
    workflows?: Array<{ workflow_id: string | number }>;
    partner_branches?: Branch[];
}

interface EditPartnerModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    partner: Partner;
    workflows?: Array<{ value: string; label: string }>;
    masterCategories?: Array<{ value: string; label: string }>;
    partnerTypes?: Array<{ value: string; label: string }>;
}

const nativeSelectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50';

const formatBranchError = (err?: string) => {
    if (!err) return '';
    return err.replace(/branches\.\d+\./g, '').replace(/_/g, ' ');
};

interface SearchableSelectOption {
    value: string;
    label: string;
}

function SearchableSelect({
    value,
    onChange,
    onClear,
    options,
    disabled,
    placeholder,
}: {
    value: string;
    onChange: (value: string) => void;
    onClear: () => void;
    options: SearchableSelectOption[];
    disabled?: boolean;
    placeholder: string;
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const selectedLabel = useMemo(
        () => options.find((o) => o.value === value)?.label ?? '',
        [options, value],
    );

    const filtered = useMemo(() => {
        if (!search) return options;
        const lower = search.toLowerCase();
        return options.filter((o) => o.label.toLowerCase().includes(lower));
    }, [options, search]);

    useEffect(() => {
        if (open) {
            setSearch('');
            setTimeout(() => searchRef.current?.focus(), 50);
        }
    }, [open]);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleSelect = (optValue: string) => {
        onChange(optValue);
        setOpen(false);
        setSearch('');
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        onClear();
        setOpen(false);
    };

    return (
        <div ref={containerRef} className="relative w-full">
            <button
                type="button"
                disabled={disabled}
                onClick={() => !disabled && setOpen((p) => !p)}
                className={[
                    'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background',
                    'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    open ? 'border-crm-primary-normal ring-2 ring-crm-primary-normal/20' : '',
                ].join(' ')}
            >
                <span className={value ? 'text-crm-grey-h1' : 'text-crm-grey-h5'}>
                    {value ? selectedLabel : placeholder}
                </span>
                <span className="flex items-center gap-1 text-crm-grey-h4">
                    {value && !disabled && (
                        <span
                            role="button"
                            tabIndex={-1}
                            onClick={handleClear}
                            className="flex h-4 w-4 items-center justify-center rounded-full hover:text-crm-grey-h2"
                        >
                            <X className="h-3 w-3" />
                        </span>
                    )}
                    <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
                </span>
            </button>

            {open && (
                <div className="absolute left-0 top-full z-[100] mt-1 w-full rounded-md border border-crm-stroke-light bg-white shadow-lg">
                    <div className="flex items-center gap-2 border-b border-crm-stroke-light px-3 py-2">
                        <Search className="h-3.5 w-3.5 shrink-0 text-crm-grey-h4" />
                        <input
                            ref={searchRef}
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search..."
                            className="w-full bg-transparent text-sm text-crm-grey-h1 placeholder:text-crm-grey-h5 outline-none"
                        />
                        {search && (
                            <button type="button" onClick={() => setSearch('')} className="text-crm-grey-h4 hover:text-crm-grey-h2">
                                <X className="h-3 w-3" />
                            </button>
                        )}
                    </div>
                    <ul className="max-h-48 overflow-y-auto py-1">
                        {filtered.length === 0 ? (
                            <li className="px-3 py-2 text-xs text-crm-grey-h4">No results found</li>
                        ) : (
                            filtered.map((opt) => (
                                <li
                                    key={opt.value}
                                    onClick={() => handleSelect(opt.value)}
                                    className={[
                                        'cursor-pointer px-3 py-2 text-sm hover:bg-crm-main-fill-bg',
                                        opt.value === value
                                            ? 'bg-crm-primary-normal/5 font-medium text-crm-primary-normal'
                                            : 'text-crm-grey-h1',
                                    ].join(' ')}
                                >
                                    {opt.label}
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
    return (
        <div className="pb-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-crm-grey-h4">
                {children}
            </p>
        </div>
    );
}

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
            {hint && !error && <p className="text-xs text-crm-grey-h4">{hint}</p>}
            {error && <p className="text-sm text-crm-danger-400">{error}</p>}
        </div>
    );
}

export default function EditPartnerModal({
    open,
    onOpenChange,
    partner,
    workflows = [],
    masterCategories = [],
    partnerTypes = [],
}: EditPartnerModalProps) {
    const { data, setData, post, processing, errors, reset, setError, clearErrors } = useForm({
        _method: 'PUT',
        files: [] as File[],
        phone: partner.phone || '',
        currency: partner.currency || 'AUD',
        country: partner.country || '',
        state: partner.state || '',
        city: partner.city || '',
        master_category_id: partner.master_category_id?.toString() || '',
        partner_type_id: partner.partner_type_id?.toString() || '',
        partner_name: partner.partner_name || '',
        workflows: partner.workflows?.map((w) => w.workflow_id.toString()) || [],
        bussiness_registration_number: partner.bussiness_registration_number || '',
        commission_report: partner.commission_report || false,
        street: partner.street || '',
        zip: partner.zip || '',
        email: partner.email || '',
        fax: partner.fax || '',
        website: partner.website || '',
        branches: partner.partner_branches?.length
            ? partner.partner_branches.map((b) => ({
                partner_branch_id: b.partner_branch_id,
                branch_name: b.branch_name,
                email: b.email,
                country: b.country,
                state: b.state || '',
                city: b.city,
            }))
            : [{ partner_branch_id: undefined, branch_name: '', email: '', country: '', state: '', city: '' }],
    });

    const drawerRef = useRef<HTMLDivElement>(null);
    const formErrors = errors as Record<string, string>;
    const getBranchError = (index: number, field: keyof Branch) =>
        formErrors[`branches.${index}.${field}`];

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) handleClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    const handleClose = () => { reset(); onOpenChange(false); };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        
        clearErrors();
        let hasFrontendError = false;

        const primaryStateOptions = data.country ? State.getStatesOfCountry(data.country) : [];
        if (primaryStateOptions.length > 0 && !data.state) {
            setError('state', 'State is required for this country.');
            hasFrontendError = true;
        }

        const primaryCityOptions = (data.country && data.state) ? City.getCitiesOfState(data.country, data.state) : [];
        if (primaryCityOptions.length > 0 && !data.city) {
            setError('city', 'City is required for this state.');
            hasFrontendError = true;
        }

        data.branches.forEach((branch, index) => {
            const bStateOptions = branch.country ? State.getStatesOfCountry(branch.country) : [];
            if (bStateOptions.length > 0 && !branch.state) {
                setError(`branches.${index}.state`, 'State is required.');
                hasFrontendError = true;
            }

            const bCityOptions = (branch.country && branch.state) ? City.getCitiesOfState(branch.country, branch.state) : [];
            if (bCityOptions.length > 0 && !branch.city) {
                setError(`branches.${index}.city`, 'City is required.');
                hasFrontendError = true;
            }
        });

        if (hasFrontendError) {
            return; 
        }

        post(partners.update(partner.partner_id).url, {
            preserveScroll: true,
            onSuccess: () => { reset(); onOpenChange(false); },
            onError: (errs) => console.error('Form errors:', errs),
        });
    };

    const allCountries = useMemo(() => Country.getAllCountries(), []);

    const countryOptions = useMemo(
        () => allCountries.map((c) => ({ value: c.isoCode, label: c.name })),
        [allCountries],
    );

    const stateOptions = useMemo(
        () => data.country
            ? State.getStatesOfCountry(data.country).map((s) => ({ value: s.isoCode, label: s.name }))
            : [],
        [data.country],
    );

    const cityOptions = useMemo(
        () => data.country && data.state
            ? City.getCitiesOfState(data.country, data.state).map((c) => ({ value: c.name, label: c.name }))
            : [],
        [data.country, data.state],
    );

    const getBranchStateOptions = (countryCode: string) =>
        countryCode
            ? State.getStatesOfCountry(countryCode).map((s) => ({ value: s.isoCode, label: s.name }))
            : [];

    const getBranchCityOptions = (countryCode: string, stateCode: string) =>
        countryCode && stateCode
            ? City.getCitiesOfState(countryCode, stateCode).map((c) => ({ value: c.name, label: c.name }))
            : [];

    const addBranch = () =>
        setData('branches', [
            ...data.branches,
            { partner_branch_id: undefined, branch_name: '', email: '', country: '', state: '', city: '' },
        ]);

    const removeBranch = (index: number) =>
        setData('branches', data.branches.filter((_, i) => i !== index));

    const updateBranch = (index: number, field: keyof Branch, value: string) => {
        const updated = [...data.branches];
        (updated[index] as any)[field] = value;
        if (field === 'country') { updated[index].state = ''; updated[index].city = ''; }
        if (field === 'state') { updated[index].city = ''; }
        setData('branches', updated);
    };

    return (
        <>
            <div
                className={`fixed inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
                onClick={handleClose}
            />

            <div
                ref={drawerRef}
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-160 transform flex-col rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'}`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <div className="flex items-center gap-2.5">
                            <Building2 className="h-4 w-4 text-crm-primary-normal" />
                            <h2 className="text-sm font-semibold text-crm-grey-h1">Edit Partner</h2>
                        </div>
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                        >
                            <IconAssets name="close-outline" />
                        </button>
                    </div>

                    {/* Body */}
                    <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                        <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-5">

                            <SectionHeading>Primary Information</SectionHeading>

                            {/* Profile Picture with Preview */}
                            <Field label="Profile Picture" error={errors.files as string}>
                                {data.files && data.files.length > 0 ? (
                                    <div className="mb-2 flex items-center justify-between rounded-lg border border-crm-stroke-light bg-gray-50 p-3 shadow-sm">
                                        <div className="flex items-center gap-4 overflow-hidden">
                                            <img
                                                src={URL.createObjectURL(data.files[0])}
                                                alt="Preview"
                                                className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-crm-stroke-hard shadow-sm"
                                            />
                                            <div className="flex flex-col overflow-hidden">
                                                <p className="text-sm font-medium text-crm-grey-h1 truncate max-w-[200px]">{data.files[0].name}</p>
                                                <p className="text-xs text-crm-primary-normal mt-0.5">Ready to upload</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setData('files', [])}
                                            className="shrink-0 rounded-full p-2 text-crm-danger-400 hover:bg-crm-danger-400/10 hover:text-crm-danger-500 transition-colors"
                                            title="Remove image"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {partner.url && (
                                            <div className="mb-2 flex items-center gap-3">
                                                <img
                                                    src={`/storage/${partner.url}`}
                                                    alt="Current profile"
                                                    className="h-12 w-12 rounded-lg object-cover ring-1 ring-crm-stroke-light"
                                                />
                                                <p className="text-xs text-crm-grey-h4">Current image — upload a new one to replace it</p>
                                            </div>
                                        )}
                                        <Dropzone onChange={(files) => setData('files', files)} />
                                    </>
                                )}
                            </Field>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="flex items-center gap-1">
                                        Master Category <span className="text-crm-danger-400">*</span>
                                    </Label>
                                    <select
                                        value={data.master_category_id}
                                        onChange={(e) => setData('master_category_id', e.target.value)}
                                        className={nativeSelectClass}
                                    >
                                        <option value="">Select category</option>
                                        {masterCategories.map((c) => (
                                            <option key={c.value} value={c.value}>{c.label}</option>
                                        ))}
                                    </select>
                                    {errors.master_category_id && (
                                        <p className="mt-1 text-sm text-crm-danger-400">{errors.master_category_id}</p>
                                    )}
                                </div>

                                <div>
                                    <Label className="flex items-center gap-1">
                                        Partner Type <span className="text-crm-danger-400">*</span>
                                    </Label>
                                    <select
                                        value={data.partner_type_id}
                                        onChange={(e) => setData('partner_type_id', e.target.value)}
                                        className={nativeSelectClass}
                                    >
                                        <option value="">Select type</option>
                                        {partnerTypes.map((t) => (
                                            <option key={t.value} value={t.value}>{t.label}</option>
                                        ))}
                                    </select>
                                    {errors.partner_type_id && (
                                        <p className="mt-1 text-sm text-crm-danger-400">{errors.partner_type_id}</p>
                                    )}
                                </div>
                            </div>

                            <Field label="Partner Name" required error={errors.partner_name}>
                                <Input
                                    value={data.partner_name}
                                    onChange={(e) => setData('partner_name', e.target.value)}
                                    placeholder="Enter partner name"
                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                />
                            </Field>

                            <Field label="Service Workflow" required error={errors.workflows as string}>
                                <SelectPills
                                    options={workflows}
                                    value={data.workflows}
                                    onChange={(val) => setData('workflows', val)}
                                    placeholder="Search workflows..."
                                />
                            </Field>

                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Currency">
                                    <CurrencySelect
                                        value={data.currency}
                                        onChange={(val: string) => setData('currency', val)}
                                    />
                                </Field>
                                <Field label="Business Reg. Number">
                                    <Input
                                        value={data.bussiness_registration_number}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (!val.trim()) {
                                                setData((prev) => ({
                                                    ...prev,
                                                    bussiness_registration_number: val,
                                                    commission_report: false,
                                                }));
                                            } else {
                                                setData('bussiness_registration_number', val);
                                            }
                                        }}
                                        placeholder="Enter registration number"
                                        className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                    {errors.bussiness_registration_number && (
                                        <p className="mt-1 text-sm text-crm-danger-400">{errors.bussiness_registration_number}</p>
                                    )}
                                </Field>
                            </div>

                            <div className={`flex items-center gap-3 rounded-lg border border-crm-stroke-light bg-crm-grey-light-input px-4 py-3 transition-opacity ${!data.bussiness_registration_number?.trim() ? 'opacity-60 cursor-not-allowed' : ''}`}>
                                <Switch
                                    id="commission_report"
                                    checked={data.commission_report}
                                    onCheckedChange={(val) => setData('commission_report', val)}
                                    disabled={!data.bussiness_registration_number?.trim()}
                                />
                                <Label htmlFor="commission_report" className={`text-sm font-normal text-crm-grey-h2 ${!data.bussiness_registration_number?.trim() ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                                    Show on commission invoice report
                                </Label>
                            </div>

                            <div className="border-t border-crm-stroke-light pt-4">
                                <SectionHeading>Address &amp; Contact</SectionHeading>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <Label className="flex items-center gap-1">
                                        Country <span className="text-crm-danger-400">*</span>
                                    </Label>
                                    <SearchableSelect
                                        value={data.country}
                                        options={countryOptions}
                                        onChange={(val) => setData({ ...data, country: val, state: '', city: '' })}
                                        onClear={() => setData({ ...data, country: '', state: '', city: '' })}
                                        placeholder="Select country"
                                    />
                                    {errors.country && <p className="mt-1 text-sm text-crm-danger-400">{errors.country}</p>}
                                </div>
                                <div>
                                    <Label className="flex items-center gap-1">
                                        State {stateOptions.length > 0 && <span className="text-crm-danger-400">*</span>}
                                    </Label>
                                    <SearchableSelect
                                        value={data.state}
                                        options={stateOptions}
                                        onChange={(val) => setData({ ...data, state: val, city: '' })}
                                        onClear={() => setData({ ...data, state: '', city: '' })}
                                        disabled={!data.country || stateOptions.length === 0}
                                        placeholder={!data.country ? 'Select country first' : (stateOptions.length === 0 ? 'No states available' : 'Select state')}
                                    />
                                    {errors.state && <p className="mt-1 text-sm text-crm-danger-400">{errors.state}</p>}
                                </div>
                                <div>
                                    <Label className="flex items-center gap-1">
                                        City {cityOptions.length > 0 && <span className="text-crm-danger-400">*</span>}
                                    </Label>
                                    <SearchableSelect
                                        value={data.city}
                                        options={cityOptions}
                                        onChange={(val) => setData('city', val)}
                                        onClear={() => setData('city', '')}
                                        disabled={!data.state || cityOptions.length === 0}
                                        placeholder={!data.state ? 'Select state first' : (cityOptions.length === 0 ? 'No cities available' : 'Select city')}
                                    />
                                    {errors.city && <p className="mt-1 text-sm text-crm-danger-400">{errors.city}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Street" required error={errors.street}>
                                    <Input
                                        value={data.street}
                                        onChange={(e) => setData('street', e.target.value)}
                                        placeholder="Street address"
                                        className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                </Field>
                                <Field label="ZIP Code" required error={errors.zip}>
                                    <Input
                                        value={data.zip}
                                        onChange={(e) => setData('zip', e.target.value)}
                                        placeholder="ZIP / Postal code"
                                        className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                </Field>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Phone" required error={errors.phone}>
                                    <div className="phone-input-wrapper w-full">
                                        <PhoneInput
                                            country="au"
                                            value={data.phone}
                                            onChange={(val) => setData('phone', val)}
                                            enableSearch
                                            searchPlaceholder="Search country..."
                                            inputStyle={{
                                                width: '100%',
                                                height: '31px',
                                                fontSize: '13px',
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
                                                padding: '0 3px',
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
                                                margin: '4px 4px',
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
                                <Field label="Email" required error={errors.email}>
                                    <Input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="email@example.com"
                                        className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                </Field>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Fax" error={errors.fax}>
                                    <Input
                                        value={data.fax}
                                        onChange={(e) => setData('fax', e.target.value)}
                                        placeholder="Fax number"
                                        className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                </Field>
                                <Field label="Website" error={errors.website}>
                                    <Input
                                        value={data.website}
                                        onChange={(e) => setData('website', e.target.value)}
                                        placeholder="https://example.com"
                                        className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                </Field>
                            </div>

                            <div className="border-t border-crm-stroke-light pt-4">
                                <SectionHeading>Branch Information</SectionHeading>
                            </div>

                            {data.branches.map((branch, index) => {
                                const branchStateOptions = getBranchStateOptions(branch.country);
                                const branchCityOptions = getBranchCityOptions(branch.country, branch.state);

                                return (
                                    <div key={index} className="space-y-3 rounded-lg border border-crm-stroke-light p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-crm-grey-h3">Branch {index + 1}</span>
                                            {data.branches.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeBranch(index)}
                                                    className="flex items-center gap-1 text-xs text-crm-danger-400 hover:text-crm-danger-500"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" /> Remove
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <Label className="flex items-center gap-1">
                                                    Branch Name {index === 0 && <span className="text-crm-danger-400">*</span>}
                                                </Label>
                                                <Input
                                                    value={branch.branch_name}
                                                    onChange={(e) => updateBranch(index, 'branch_name', e.target.value)}
                                                    placeholder="Branch name"
                                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                                />
                                                {errors[`branches.${index}.branch_name`] && (
                                                    <p className="mt-1 text-sm text-crm-danger-400">
                                                        {formatBranchError(errors[`branches.${index}.branch_name`])}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                <Label className="flex items-center gap-1">
                                                    Email
                                                </Label>
                                                <Input
                                                    type="email"
                                                    value={branch.email}
                                                    onChange={(e) => updateBranch(index, 'email', e.target.value)}
                                                    placeholder="Branch email"
                                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                                />
                                                {errors[`branches.${index}.email`] && (
                                                    <p className="mt-1 text-sm text-crm-danger-400">
                                                        {formatBranchError(errors[`branches.${index}.email`])}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-3">
                                            <div>
                                                <Label className="flex items-center gap-1">
                                                    Country <span className="text-crm-danger-400">*</span>
                                                </Label>
                                                <SearchableSelect
                                                    value={branch.country}
                                                    options={countryOptions}
                                                    onChange={(val) => updateBranch(index, 'country', val)}
                                                    onClear={() => updateBranch(index, 'country', '')}
                                                    placeholder="Select country"
                                                />
                                                {errors[`branches.${index}.country`] && (
                                                    <p className="mt-1 text-sm text-crm-danger-400">
                                                        {formatBranchError(errors[`branches.${index}.country`])}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                <Label className="flex items-center gap-1">
                                                    State {branchStateOptions.length > 0 && <span className="text-crm-danger-400">*</span>}
                                                </Label>
                                                <SearchableSelect
                                                    value={branch.state}
                                                    options={branchStateOptions}
                                                    onChange={(val) => updateBranch(index, 'state', val)}
                                                    onClear={() => updateBranch(index, 'state', '')}
                                                    disabled={!branch.country || branchStateOptions.length === 0}
                                                    placeholder={!branch.country ? 'Country first' : (branchStateOptions.length === 0 ? 'No states' : 'Select state')}
                                                />
                                                {errors[`branches.${index}.state`] && (
                                                    <p className="mt-1 text-sm text-crm-danger-400">
                                                        {formatBranchError(errors[`branches.${index}.state`])}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                <Label className="flex items-center gap-1">
                                                    City {branchCityOptions.length > 0 && <span className="text-crm-danger-400">*</span>}
                                                </Label>
                                                <SearchableSelect
                                                    value={branch.city}
                                                    options={branchCityOptions}
                                                    onChange={(val) => updateBranch(index, 'city', val)}
                                                    onClear={() => updateBranch(index, 'city', '')}
                                                    disabled={!branch.state || branchCityOptions.length === 0}
                                                    placeholder={!branch.state ? 'State first' : (branchCityOptions.length === 0 ? 'No cities' : 'Select city')}
                                                />
                                                {errors[`branches.${index}.city`] && (
                                                    <p className="mt-1 text-sm text-crm-danger-400">
                                                        {formatBranchError(errors[`branches.${index}.city`])}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            <button
                                type="button"
                                onClick={addBranch}
                                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-crm-stroke-hard py-2.5 text-xs font-medium text-crm-grey-h3 hover:border-crm-primary-normal hover:text-crm-primary-normal"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add Another Branch
                            </button>

                        </div>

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
                                {processing ? 'Updating…' : 'Update Partner'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}