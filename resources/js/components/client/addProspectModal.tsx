import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useMemo } from 'react';
import {
    Mail,
    Plus,
    User,
} from 'lucide-react';
import { Country } from 'country-state-city';
import ReactSelect, { components } from 'react-select';

interface Assignee {
    id: number;
    name: string;
    email: string;
}

interface Branch {
    id: number;
    name: string;
}

interface AddProspectModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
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

export default function AddProspectModal({
    open,
    onOpenChange,
    assignees = [],
    branches = [],
}: AddProspectModalProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        phoneCode: '+977', // Default to Nepal
        addedFrom: 'system',
        notes: '',
        clientId: '',
        clientPortal: 'deactivated',
        tags: '',
        assignee_id: '',
        office_branch_id: '', // Changed from 'branch' to match database column
        status: 'new',
        priority: 'medium',
        source: 'website',
    });

    // Memoize country code options with flags
    const countryCodeOptions = useMemo<CountryCodeOption[]>(() => {
        const countries = Country.getAllCountries();
        const uniqueCodes = new Map<string, CountryCodeOption>();

        countries.forEach((country) => {
            const dialCode = `+${country.phonecode}`;
            // Only add if we don't have this dial code yet (avoids duplicates)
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

    // Custom styles for react-select to match your design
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

        // Combine phone code with phone number before submitting
        const fullPhone = `${data.phoneCode} ${data.phone}`;

        // Update the phone field with the combined value
        setData('phone', fullPhone);

        // Use setTimeout to ensure state is updated before posting
        setTimeout(() => {
            post('/clients', {
                onSuccess: () => {
                    reset();
                    onOpenChange(false);
                },
                onError: (errors) => {
                    console.error('Form errors:', errors);
                },
            });
        }, 0);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Prospect
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] w-[90vw] max-w-3xl gap-0 overflow-hidden rounded-xl border border-gray-200 bg-white p-0 shadow-xl">
                {/* Header */}
                <DialogHeader className="border-b border-gray-200 bg-white px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                            <User className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-semibold text-gray-900">
                                Add New Prospect
                            </DialogTitle>
                            <p className="mt-0.5 text-sm text-gray-500">
                                Fill in the details to create a new prospect
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                {/* Scrollable Form Content */}
                <form onSubmit={handleSubmit}>
                    <div className="max-h-[calc(90vh-160px)] overflow-y-auto px-6 py-5">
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

                                    {/* UPDATED: Phone Number with Country Code Dropdown */}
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
                                                    setData('phone', e.target.value)
                                                }
                                                placeholder="9746563063"
                                                className="h-10 flex-1 rounded-l-none rounded-r-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                required
                                            />
                                        </div>
                                        {errors.phone && (
                                            <p className="text-xs text-red-500">
                                                {errors.phone}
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
                                            placeholder="Add any additional notes about this prospect..."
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
                                            placeholder="Enter client ID (optional)"
                                            className="h-10 rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                        <p className="text-xs text-gray-500">
                                            Internal ID will be auto-generated
                                        </p>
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
                                            onValueChange={(value) =>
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
                                            Primary Assignee{' '}
                                            <span className="text-red-500">*</span>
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
                                {processing ? 'Saving...' : 'Save Prospect'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}