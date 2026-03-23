import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useForm, router } from '@inertiajs/react';
import { FormEventHandler, useMemo, useEffect, useState } from 'react';
import {
    Mail,
    User,
    Edit,
} from 'lucide-react';
import { Country } from 'country-state-city';
import ReactSelect, { components } from 'react-select';
import { parsePhoneValue } from '@/components/common/PhoneNumberInput';

interface Application {
    id: string;
    name: string;
    workflow: string;
    currentState: string;
    product?: string;
    partner?: string;
    partnerSubtext?: string;
    salesForecast: string;
    status: string;
    startedDate: string;
    lastUpdated: string;
}

interface Client {
    id: string;
    name: string;
    email: string;
    addedFrom: string;
    tags: string[];
    internalId: string;
    clientId: string;
    phoneNo: string;
    clientPortal: 'Deactivated' | 'Active';
    assignee: {
        name: string;
        company: string;
        avatar?: string;
    };
    followers: {
        count: number;
        avatars: string[];
    };
    status: {
        colors: string[];
        count: number;
    };
    application: number;
    lastUpdated: string;
    avatar?: string;
    applications?: Application[];
    phone?: string;
    notes?: string;
    assignee_id?: number;
    office_branch_id?: number;
    priority?: string;
}

interface Assignee {
    id: number;
    name: string;
    email: string;
}

interface Branch {
    id: number;
    name: string;
}

interface EditProspectModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    client: Client | null;
    assignees?: Assignee[];
    branches?: Branch[];
}

interface CountryCodeOption {
    value: string;
    label: string;
    flag: string;
    dialCode: string;
}

// Custom option component with flag
const CountryCodeOption = (props: any) => (
    <components.Option {...props}>
        <div className="flex items-center gap-2">
            <span className="text-lg">{props.data.flag}</span>
            <span className="text-sm">{props.data.dialCode}</span>
            <span className="text-xs text-gray-500">({props.data.label})</span>
        </div>
    </components.Option>
);

// Custom single value component with flag
const CountryCodeSingleValue = (props: any) => (
    <components.SingleValue {...props}>
        <div className="flex items-center gap-1">
            <span className="text-base">{props.data.flag}</span>
            <span className="text-sm">{props.data.dialCode}</span>
        </div>
    </components.SingleValue>
);

export default function EditClientModal({
    open,
    onOpenChange,
    client,
    assignees = [],
    branches = [],
}: EditProspectModalProps) {
    const [phoneClientError, setPhoneClientError] = useState<string | null>(null);
    const { data, setData, put, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        phoneCode: '+61',
        addedFrom: 'system',
        notes: '',
        clientId: '' as string | number,
        clientPortal: 'deactivated' as 'active' | 'deactivated',
        tags: '',
        assignee_id: '',
        office_branch_id: '',
        status: 'new',
        priority: 'medium',
    });

    // Populate form when client data changes
    useEffect(() => {
        if (client) {
            const phoneData = parsePhoneValue(client.phoneNo || client.phone || '', '+61');

            const tagsString = Array.isArray(client.tags)
                ? client.tags.join(', ')
                : client.tags || '';

            const normalizedPortal = client.clientPortal?.toLowerCase() === 'active'
                ? 'active'
                : 'deactivated';

            setData({
                name: client.name || '',
                email: client.email || '',
                phone: phoneData.phone,
                phoneCode: phoneData.phoneCode,
                addedFrom: client.addedFrom || 'system',
                notes: client.notes || '',
                clientId: client.clientId || '',
                clientPortal: normalizedPortal as 'active' | 'deactivated',
                tags: tagsString,
                assignee_id: client.assignee_id?.toString() || '',
                office_branch_id: client.office_branch_id?.toString() || '',
                status: (typeof client.status === 'object' ? 'new' : client.status) || 'new',
                priority: client.priority || 'medium',
            });
        }
    }, [client]);

    // Memoize country code options with flags
    const countryCodeOptions = useMemo<CountryCodeOption[]>(() => {
        const countries = Country.getAllCountries();
        const uniqueCodes = new Map<string, CountryCodeOption>();

        countries.forEach((country) => {
            const dialCode = `+${country.phonecode}`;
            if (!uniqueCodes.has(dialCode) && country.phonecode) {
                uniqueCodes.set(dialCode, {
                    value: dialCode,
                    label: country.name,
                    flag: country.flag,
                    dialCode: dialCode,
                });
            }
        });

        return Array.from(uniqueCodes.values()).sort((a, b) =>
            a.label.localeCompare(b.label)
        );
    }, []);

    // Custom styles for react-select
    const selectStyles = {
        control: (base: any, state: any) => ({
            ...base,
            minHeight: '40px',
            borderColor: state.isFocused ? '#6366f1' : '#d1d5db',
            borderRadius: '0.375rem 0 0 0.375rem',
            borderRight: 'none',
            boxShadow: 'none',
            '&:hover': {
                borderColor: '#6366f1',
            },
        }),
        menu: (base: any) => ({
            ...base,
            zIndex: 100,
        }),
        option: (base: any, state: any) => ({
            ...base,
            backgroundColor: state.isSelected
                ? '#6366f1'
                : state.isFocused
                    ? '#eef2ff'
                    : 'white',
            color: state.isSelected ? 'white' : '#111827',
            cursor: 'pointer',
            '&:active': {
                backgroundColor: '#6366f1',
            },
        }),
        singleValue: (base: any) => ({
            ...base,
            color: '#111827',
        }),
        valueContainer: (base: any) => ({
            ...base,
            padding: '0 8px',
        }),
        indicatorSeparator: () => ({
            display: 'none',
        }),
        dropdownIndicator: (base: any) => ({
            ...base,
            padding: '0 4px',
        }),
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();

        if (!client) return;

        const digitsOnly = (data.phone || '').replace(/\s+/g, '');
        if (digitsOnly.length === 0) {
            setPhoneClientError(null);
            return;
        }
        if (digitsOnly.length < 6) {
            setPhoneClientError('Phone number is too short.');
            return;
        }
        if (digitsOnly.length > 20) {
            setPhoneClientError('Phone number is too long (max 20 characters).');
            return;
        }

        setPhoneClientError(null);
        const fullPhone = `${data.phoneCode} ${digitsOnly}`;

        const submitData = {
            name: data.name,
            email: data.email,
            phone: fullPhone,
            addedFrom: data.addedFrom,
            notes: data.notes,
            clientId: String(data.clientId),  // Explicitly convert to string
            clientPortal: data.clientPortal,
            tags: data.tags,
            assignee_id: data.assignee_id || null,
            office_branch_id: data.office_branch_id || null,
            status: data.status,
            priority: data.priority,
        };

        console.log('Submitting data:', submitData);
        console.log('clientId type:', typeof submitData.clientId);

        router.put(`/clients/${client.id}`, submitData, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
            onError: (errors) => {
                console.error('Form errors:', errors);
            },
        });
    };

    if (!client) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] w-[90vw] max-w-3xl gap-0 overflow-hidden rounded-xl border border-gray-200 bg-white p-0 shadow-xl">
                {/* Header */}
                <DialogHeader className="border-b border-gray-200 bg-white px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                            <Edit className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-semibold text-gray-900">
                                Edit Client
                            </DialogTitle>
                            <DialogDescription className="sr-only">
                                Form to edit client information.
                            </DialogDescription>
                            <p className="mt-0.5 text-sm text-gray-500">
                                Update client information
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                {/* Scrollable Form Content */}
                <form onSubmit={handleSubmit}>
                    <div className="max-h-[calc(90vh-160px)] overflow-y-auto custom-scrollbar px-6 py-5">
                        <div className="space-y-6">
                            {/* Personal Information Section */}
                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Personal Information
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Basic contact details
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="name"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Full Name{' '}
                                            <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData('name', e.target.value)
                                                }
                                                placeholder="Enter full name"
                                                className="h-10 rounded-md border-gray-300 pl-10 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                required
                                            />
                                        </div>
                                        {errors.name && (
                                            <p className="text-xs text-red-500">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="email"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Email Address{' '}
                                            <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData('email', e.target.value)
                                                }
                                                placeholder="email@example.com"
                                                className="h-10 rounded-md border-gray-300 pl-10 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                required
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="text-xs text-red-500">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    {/* Phone Number with Country Code Dropdown */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="phone"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Phone Number{' '}
                                            <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="flex gap-0">
                                            <div className="w-[110px]">
                                                <ReactSelect
                                                    options={countryCodeOptions}
                                                    value={countryCodeOptions.find(
                                                        (opt) => opt.value === data.phoneCode
                                                    )}
                                                    onChange={(option) =>
                                                        setData('phoneCode', option?.value || '+977')
                                                    }
                                                    styles={selectStyles}
                                                    components={{
                                                        Option: CountryCodeOption,
                                                        SingleValue: CountryCodeSingleValue,
                                                    }}
                                                    isSearchable
                                                    placeholder="+977"
                                                />
                                            </div>
                                            <Input
                                                id="phone"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData('phone', e.target.value.replace(/^(\+\d{1,4})\s*/, ''))
                                                }
                                                placeholder="9746563063"
                                                className="h-10 flex-1 rounded-l-none rounded-r-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                required
                                            />
                                        </div>
                                        {(errors.phone || phoneClientError) && (
                                            <p className="text-sm text-crm-danger-400">
                                                {errors.phone || phoneClientError}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="addedFrom"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Lead Source
                                        </Label>
                                        <Select
                                            value={data.addedFrom}
                                            onValueChange={(value) =>
                                                setData('addedFrom', value)
                                            }
                                        >
                                            <SelectTrigger className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500">
                                                <SelectValue placeholder="Select source" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="system">
                                                    System
                                                </SelectItem>
                                                <SelectItem value="manual">
                                                    Manual Entry
                                                </SelectItem>
                                                <SelectItem value="import">
                                                    Import
                                                </SelectItem>
                                                <SelectItem value="website">
                                                    Website
                                                </SelectItem>
                                                <SelectItem value="referral">
                                                    Referral
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="col-span-2 space-y-2">
                                        <Label
                                            htmlFor="notes"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Notes
                                        </Label>
                                        <Textarea
                                            id="notes"
                                            value={data.notes}
                                            onChange={(e) =>
                                                setData('notes', e.target.value)
                                            }
                                            placeholder="Add any additional notes about this client..."
                                            className="min-h-[70px] rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Identification Section */}
                            <div className="border-t border-gray-200 pt-6">
                                <div className="mb-4">
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Identification
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        IDs and portal access
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="clientId"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Client ID
                                        </Label>
                                        <Input
                                            id="clientId"
                                            value={data.clientId}
                                            onChange={(e) =>
                                                setData('clientId', e.target.value)
                                            }
                                            placeholder="Enter client ID"
                                            className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="clientPortal"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Client Portal Access
                                        </Label>
                                        <Select
                                            value={data.clientPortal}
                                            onValueChange={(value: any) =>
                                                setData('clientPortal', value)
                                            }
                                        >
                                            <SelectTrigger className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500">
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">
                                                    Active
                                                </SelectItem>
                                                <SelectItem value="deactivated">
                                                    Deactivated
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="col-span-2 space-y-2">
                                        <Label
                                            htmlFor="tags"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Tags
                                        </Label>
                                        <Input
                                            id="tags"
                                            value={data.tags}
                                            onChange={(e) =>
                                                setData('tags', e.target.value)
                                            }
                                            placeholder="VIP, New Client, Priority (comma separated)"
                                            className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Assignment Section */}
                            <div className="border-t border-gray-200 pt-6">
                                <div className="mb-4">
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Assignment & Settings
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Assign team members and configure settings
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="assignee"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Primary Assignee
                                        </Label>
                                        <Select
                                            value={data.assignee_id}
                                            onValueChange={(value) =>
                                                setData('assignee_id', value)
                                            }
                                        >
                                            <SelectTrigger className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500">
                                                <SelectValue placeholder="Select assignee" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {assignees.map((assignee) => (
                                                    <SelectItem
                                                        key={assignee.id}
                                                        value={assignee.id.toString()}
                                                    >
                                                        {assignee.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.assignee_id && (
                                            <p className="text-xs text-red-500">
                                                {errors.assignee_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="office_branch_id"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Branch
                                        </Label>
                                        <Select
                                            value={data.office_branch_id}
                                            onValueChange={(value) =>
                                                setData('office_branch_id', value)
                                            }
                                        >
                                            <SelectTrigger className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500">
                                                <SelectValue placeholder="Select branch" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {branches.map((branch) => (
                                                    <SelectItem
                                                        key={branch.id}
                                                        value={branch.id.toString()}
                                                    >
                                                        {branch.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.office_branch_id && (
                                            <p className="text-xs text-red-500">
                                                {errors.office_branch_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="status"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Status
                                        </Label>
                                        <Select
                                            value={data.status}
                                            onValueChange={(value) =>
                                                setData('status', value)
                                            }
                                        >
                                            <SelectTrigger className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500">
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="new">
                                                    New
                                                </SelectItem>
                                                <SelectItem value="in_progress">
                                                    In Progress
                                                </SelectItem>
                                                <SelectItem value="completed">
                                                    Completed
                                                </SelectItem>
                                                <SelectItem value="pending">
                                                    Pending
                                                </SelectItem>
                                                <SelectItem value="at_halt">
                                                    At Halt
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="priority"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Priority
                                        </Label>
                                        <Select
                                            value={data.priority}
                                            onValueChange={(value) =>
                                                setData('priority', value)
                                            }
                                        >
                                            <SelectTrigger className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500">
                                                <SelectValue placeholder="Select priority" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="low">
                                                    Low
                                                </SelectItem>
                                                <SelectItem value="medium">
                                                    Medium
                                                </SelectItem>
                                                <SelectItem value="high">
                                                    High
                                                </SelectItem>
                                                <SelectItem value="urgent">
                                                    Urgent
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-4">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                            <span>Required fields</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    reset();
                                    onOpenChange(false);
                                }}
                                disabled={processing}
                                className="h-9 rounded-md border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-9 rounded-md bg-indigo-600 px-4 text-sm font-medium shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {processing ? 'Updating...' : 'Update Client'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
