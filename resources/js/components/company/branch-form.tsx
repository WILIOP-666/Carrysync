import Dropzone from '@/components/Dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { City, Country, State } from 'country-state-city';
import { useMemo, useEffect, useRef, useState } from 'react';
import type { PhoneEntry, EmailEntry } from '@/types/branch';

export interface BranchFormData {
    files: File[];
    office_name: string;
    website: string;
    branch_type: string;
    registered_business_name: string;
    registration_number: string;
    is_active: boolean;
    profile_url: string;
    address_type: string;
    is_default: boolean;
    address: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    phones: PhoneEntry[];
    emails: EmailEntry[];
}

interface BranchFormProps {
    formData: BranchFormData;
    onFormDataChange: (data: BranchFormData) => void;
    idPrefix?: string;
}

interface SelectOption {
    value: string;
    label: string;
}

interface CountryOption extends SelectOption {
    flag: string;
}

// Custom searchable phone code combobox (avoids Radix Popover-in-Dialog issues)
function PhoneCodeCombobox({
    value,
    onChange,
}: {
    value: string;
    onChange: (code: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const phoneOptions = useMemo(() => {
        const seen = new Set<string>();
        return Country.getAllCountries()
            .map((c) => ({
                code: `+${c.phonecode}`,
                label: c.name,
                isoCode: c.isoCode,
            }))
            .filter((opt) => {
                if (seen.has(opt.code)) return false;
                seen.add(opt.code);
                return true;
            });
    }, []);

    const filtered = useMemo(() => {
        if (!search.trim()) return phoneOptions;
        const q = search.toLowerCase();
        return phoneOptions.filter(
            (opt) =>
                opt.label.toLowerCase().includes(q) ||
                opt.code.includes(q),
        );
    }, [search, phoneOptions]);

    // Click outside to close
    useEffect(() => {
        if (!open) return;
        const handler = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setSearch('');
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [open]);

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="flex h-10 w-full items-center justify-between rounded-lg border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-xs shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20 focus-visible:ring-[3px]"
            >
                <span className={value ? 'text-foreground' : 'text-crm-grey-h4'}>
                    {value || '+00'}
                </span>
                <svg className="size-4 text-crm-grey-h4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>
            {open && (
                <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border border-crm-stroke-hard bg-white shadow-lg">
                    <div className="border-b border-crm-stroke-hard p-2">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search country or code..."
                            className="w-full rounded-md border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-1.5 text-xs outline-none focus:border-crm-primary-normal"
                            autoFocus
                        />
                    </div>
                    <div className="max-h-48 overflow-y-auto p-1">
                        {filtered.length === 0 ? (
                            <div className="px-3 py-2 text-xs text-muted-foreground">No results</div>
                        ) : (
                            filtered.map((opt) => (
                                <button
                                    key={opt.isoCode}
                                    type="button"
                                    onClick={() => {
                                        onChange(opt.code);
                                        setOpen(false);
                                        setSearch('');
                                    }}
                                    className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-xs transition-colors hover:bg-accent ${value === opt.code ? 'bg-accent font-medium' : ''
                                        }`}
                                >
                                    <span className="font-medium">{opt.code}</span>
                                    <span className="text-muted-foreground">{opt.label}</span>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export function BranchForm({
    formData,
    onFormDataChange,
    idPrefix = '',
}: BranchFormProps) {
    const setFormData = (updates: Partial<BranchFormData>) => {
        onFormDataChange({ ...formData, ...updates });
    };

    // Memoized options
    const countryOptions = useMemo<CountryOption[]>(
        () =>
            Country.getAllCountries().map((country) => ({
                value: country.isoCode,
                label: country.name,
                flag: country.flag,
            })),
        [],
    );

    const stateOptions = useMemo<SelectOption[]>(() => {
        if (!formData.country) return [];
        return State.getStatesOfCountry(formData.country).map((state) => ({
            value: state.isoCode,
            label: state.name,
        }));
    }, [formData.country]);

    const cityOptions = useMemo<SelectOption[]>(() => {
        if (!formData.country || !formData.state) return [];
        return City.getCitiesOfState(formData.country, formData.state).map(
            (city) => ({
                value: city.name,
                label: city.name,
            }),
        );
    }, [formData.country, formData.state]);

    return (
        <div className="space-y-6">
            {/* Company Information */}
            <div className="space-y-4 rounded-lg bg-white p-6">
                <h3 className="text-base font-semibold">Company Information</h3>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}office_name`}>
                            Company Name *
                        </Label>
                        <Input
                            id={`${idPrefix}office_name`}
                            value={formData.office_name}
                            onChange={(e) =>
                                setFormData({ office_name: e.target.value })
                            }
                            placeholder="Enter company name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}website`}>Website</Label>
                        <div className="flex">
                            <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                                https://
                            </span>
                            <Input
                                id={`${idPrefix}website`}
                                value={formData.website}
                                onChange={(e) =>
                                    setFormData({ website: e.target.value })
                                }
                                className="rounded-l-none"
                                placeholder="Enter website"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}branch_type`}>
                            Branch Type *
                        </Label>
                        <Select
                            value={formData.branch_type}
                            onValueChange={(value) =>
                                setFormData({ branch_type: value })
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select branch type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="head_office">
                                    Head Office
                                </SelectItem>
                                <SelectItem value="branch_office">
                                    Branch Office
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}registered_business_name`}>
                            Registered Business Name
                        </Label>
                        <Input
                            id={`${idPrefix}registered_business_name`}
                            value={formData.registered_business_name}
                            onChange={(e) =>
                                setFormData({
                                    registered_business_name: e.target.value,
                                })
                            }
                            placeholder="Enter registered business name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}registration_number`}>
                            Registration Number
                        </Label>
                        <Input
                            id={`${idPrefix}registration_number`}
                            value={formData.registration_number}
                            onChange={(e) =>
                                setFormData({
                                    registration_number: e.target.value,
                                })
                            }
                            placeholder="Enter registration number"
                        />
                    </div>
                    <div className="flex items-end pb-2">
                        <div className="flex items-center gap-2">
                            <Switch
                                checked={formData.is_active}
                                onCheckedChange={(checked) =>
                                    setFormData({ is_active: checked })
                                }
                                className="w-8 h-[1.10rem] data-[state=checked]:bg-crm-success-selected"
                            />
                            <span className="text-sm text-green-600">
                                Active
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Company Brand/Logo */}
            <div className="space-y-4 rounded-lg bg-white p-6">
                <h3 className="text-base font-semibold">Company Brand/Logo</h3>

                <div className="flex flex-col gap-4">
                    {/* Logo Preview */}
                    <div className="relative inline-flex self-start">
                        <div className="relative flex size-16 items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 p-1">
                            {formData.files && formData.files.length > 0 ? (
                                <img
                                    key={`${formData.files[0].name}-${formData.files[0].lastModified}`}
                                    src={URL.createObjectURL(formData.files[0])}
                                    alt="Logo preview"
                                    className="h-full w-full object-contain rounded-md"
                                />
                            ) : (
                                <span className="text-lg font-semibold text-[#6B7280]">
                                    {formData.office_name
                                        ? formData.office_name
                                            .split(' ')
                                            .map((word) =>
                                                word.charAt(0).toUpperCase(),
                                            )
                                            .join('')
                                            .slice(0, 3)
                                                : 'Co'}
                                </span>
                            )}
                            {!formData.files.length && formData.profile_url ? (
                                <img
                                    key={formData.profile_url}
                                    src={formData.profile_url}
                                    alt="Logo"
                                    className="absolute inset-0 h-full w-full object-contain rounded-md"
                                    onError={(event) => {
                                        event.currentTarget.style.display = 'none';
                                    }}
                                />
                            ) : null}
                        </div>
                        {((formData.files && formData.files.length > 0) || formData.profile_url) && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setFormData({ files: [], profile_url: '' });
                                }}
                                className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-[#FF4D4F] text-white hover:bg-red-600 transition-colors shadow-sm"
                                title="Remove Image"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 6 6 18"></path>
                                    <path d="m6 6 12 12"></path>
                                </svg>
                            </button>
                        )}
                    </div>

                    {/* Dropzone */}
                    <div className="w-full sm:w-[400px]">
                        <Dropzone
                            onChange={(files) => setFormData({ files: files })}
                            multiple={false}
                        />
                    </div>
                </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4 rounded-lg bg-white p-6">
                <h3 className="text-base font-semibold">Contact Information</h3>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}address_type`}>
                            Address Type *
                        </Label>
                        <Select
                            value={formData.address_type}
                            onValueChange={(value) =>
                                setFormData({ address_type: value })
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="registered">
                                    Registered
                                </SelectItem>
                                <SelectItem value="physical">
                                    Physical
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-end pb-2">
                        <div className="flex items-center gap-2">
                            <Switch
                                checked={formData.is_default}
                                onCheckedChange={(checked) =>
                                    setFormData({ is_default: checked })
                                }
                                className="w-8 h-[1.10rem] data-[state=checked]:bg-crm-success-selected"
                            />
                            <span className="text-sm">Default</span>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span className="cursor-help">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5 text-muted-foreground">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
                                        </svg>
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent>Set as default address</TooltipContent>
                            </Tooltip>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}address`}>Address *</Label>
                        <Input
                            id={`${idPrefix}address`}
                            value={formData.address}
                            onChange={(e) =>
                                setFormData({ address: e.target.value })
                            }
                            placeholder="Enter address"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}country`}>Country *</Label>
                        <Select
                            value={formData.country}
                            onValueChange={(value) => {
                                setFormData({
                                    country: value,
                                    state: '',
                                    city: '',
                                });
                            }}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select country">
                                    {formData.country && (
                                        <span className="flex items-center gap-2">
                                            <img
                                                src={`https://flagcdn.com/w40/${formData.country.toLowerCase()}.png`}
                                                alt=""
                                                className="size-5 rounded-full object-cover"
                                            />
                                            {countryOptions.find(o => o.value === formData.country)?.label}
                                        </span>
                                    )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {countryOptions.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                        <span className="flex items-center gap-2">
                                            <img
                                                src={`https://flagcdn.com/w40/${opt.value.toLowerCase()}.png`}
                                                alt=""
                                                className="size-5 rounded-full object-cover"
                                            />
                                            {opt.label}
                                        </span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}state`}>State *</Label>
                        <Select
                            value={formData.state}
                            onValueChange={(value) => {
                                setFormData({
                                    state: value,
                                    city: '',
                                });
                            }}
                            disabled={!formData.country}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder={formData.country ? 'Select state' : 'Select country first'} />
                            </SelectTrigger>
                            <SelectContent>
                                {stateOptions.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}city`}>City *</Label>
                        <Select
                            value={formData.city}
                            onValueChange={(value) =>
                                setFormData({ city: value })
                            }
                            disabled={!formData.state}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder={formData.state ? 'Select city' : 'Select state first'} />
                            </SelectTrigger>
                            <SelectContent>
                                {cityOptions.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}zipcode`}>Zipcode *</Label>
                        <Input
                            id={`${idPrefix}zipcode`}
                            value={formData.zipcode}
                            onChange={(e) =>
                                setFormData({ zipcode: e.target.value })
                            }
                            placeholder="Enter zipcode"
                        />
                    </div>
                </div>

                {/* Phone */}
                {formData.phones.map((phone, idx) => (
                    <div key={`phone-${idx}`} className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor={`${idPrefix}contact_type_${idx}`}>
                                Contact Type
                            </Label>
                            <Select
                                value={phone.contact_type}
                                onValueChange={(value) => {
                                    const updated = [...formData.phones];
                                    updated[idx] = { ...updated[idx], contact_type: value };
                                    setFormData({ phones: updated });
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="landline">
                                        Phone (Landline)
                                    </SelectItem>
                                    <SelectItem value="mobile">Mobile</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor={`${idPrefix}phone_number_${idx}`}>
                                Phone Number *
                            </Label>
                            <div className="flex gap-2">
                                <div className="w-28">
                                    <PhoneCodeCombobox
                                        value={phone.phone_code}
                                        onChange={(code) => {
                                            const updated = [...formData.phones];
                                            updated[idx] = { ...updated[idx], phone_code: code };
                                            setFormData({ phones: updated });
                                        }}
                                    />
                                </div>
                                <Input
                                    id={`${idPrefix}phone_number_${idx}`}
                                    value={phone.phone_number}
                                    onChange={(e) => {
                                        const updated = [...formData.phones];
                                        updated[idx] = { ...updated[idx], phone_number: e.target.value };
                                        setFormData({ phones: updated });
                                    }}
                                    placeholder="Enter phone number"
                                    className="flex-1"
                                />
                            </div>
                        </div>
                        <div className="flex items-end pb-2 gap-2">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const updated = [...formData.phones];
                                        updated[idx] = { ...updated[idx], is_prefered: !updated[idx].is_prefered };
                                        setFormData({ phones: updated });
                                    }}
                                    className={`flex size-6 items-center justify-center rounded-md border transition-colors ${phone.is_prefered
                                        ? 'border-crm-primary-normal bg-crm-primary-normal'
                                        : 'border-gray-300 bg-white'
                                        }`}
                                >
                                    {phone.is_prefered && (
                                        <svg className="size-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </button>
                                <span className="text-base">Preferred</span>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <span className="cursor-help">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5 text-muted-foreground">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
                                            </svg>
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent>Set as preferred number</TooltipContent>
                                </Tooltip>
                            </div>
                            {formData.phones.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const updated = formData.phones.filter((_, i) => i !== idx);
                                        setFormData({ phones: updated });
                                    }}
                                    className="mr-auto flex size-8 items-center justify-center rounded-md text-red-500 hover:bg-red-50 transition-colors"
                                    title="Remove phone"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                <Button
                    variant="link"
                    className="h-auto p-0 text-sm text-primary"
                    onClick={() =>
                        setFormData({
                            phones: [...formData.phones, { contact_type: '', phone_code: '', phone_number: '', is_prefered: false }],
                        })
                    }
                >
                    + Add Another
                </Button>

                {/* Email */}
                {formData.emails.map((email, idx) => (
                    <div key={`email-${idx}`} className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor={`${idPrefix}email_type_${idx}`}>
                                Email Type
                            </Label>
                            <Select
                                value={email.email_type}
                                onValueChange={(value) => {
                                    const updated = [...formData.emails];
                                    updated[idx] = { ...updated[idx], email_type: value };
                                    setFormData({ emails: updated });
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="business">
                                        Business
                                    </SelectItem>
                                    <SelectItem value="personal">
                                        Personal
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor={`${idPrefix}email_address_${idx}`}>
                                Email Address
                            </Label>
                            <Input
                                id={`${idPrefix}email_address_${idx}`}
                                type="email"
                                value={email.email_address}
                                onChange={(e) => {
                                    const updated = [...formData.emails];
                                    updated[idx] = { ...updated[idx], email_address: e.target.value };
                                    setFormData({ emails: updated });
                                }}
                                placeholder="Enter email address"
                            />
                        </div>
                        <div className="flex items-end pb-2 gap-2">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const updated = [...formData.emails];
                                        updated[idx] = { ...updated[idx], is_prefered: !updated[idx].is_prefered };
                                        setFormData({ emails: updated });
                                    }}
                                    className={`flex size-6 items-center justify-center rounded-md border transition-colors ${email.is_prefered
                                        ? 'border-crm-primary-normal bg-crm-primary-normal'
                                        : 'border-gray-300 bg-white'
                                        }`}
                                >
                                    {email.is_prefered && (
                                        <svg className="size-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </button>
                                <span className="text-base">Preferred</span>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <span className="cursor-help">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5 text-muted-foreground">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
                                            </svg>
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent>Set as preferred email</TooltipContent>
                                </Tooltip>
                            </div>
                            {formData.emails.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const updated = formData.emails.filter((_, i) => i !== idx);
                                        setFormData({ emails: updated });
                                    }}
                                    className="mr-auto flex size-8 items-center justify-center rounded-md text-red-500 hover:bg-red-50 transition-colors"
                                    title="Remove email"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                <Button
                    variant="link"
                    className="h-auto p-0 text-sm text-primary"
                    onClick={() =>
                        setFormData({
                            emails: [...formData.emails, { email_type: '', email_address: '', is_prefered: false }],
                        })
                    }
                >
                    + Add Another
                </Button>
            </div>
        </div>
    );
}
