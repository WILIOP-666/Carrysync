import Dropzone from '@/components/Dropzone';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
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
import { type Branch, type BranchFormData } from '@/types/branch';
import { City, Country, State } from 'country-state-city';
import { useEffect, useMemo, useState } from 'react';
import ReactSelect, { components } from 'react-select';

interface BranchFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    branch?: Branch | null;
    onSave: (formData: BranchFormData) => void;
    mode: 'add' | 'edit';
}

interface SelectOption {
    value: string;
    label: string;
}

interface CountryOption extends SelectOption {
    flag: string;
}

// Custom option component with flag
const CountryOption = (props: any) => (
    <components.Option {...props}>
        <div className="flex items-center gap-2">
            <span className="text-xl">{props.data.flag}</span>
            <span>{props.data.label}</span>
        </div>
    </components.Option>
);

// Custom single value component with flag
const CountrySingleValue = (props: any) => (
    <components.SingleValue {...props}>
        <div className="flex items-center gap-2">
            <span className="text-xl">{props.data.flag}</span>
            <span>{props.data.label}</span>
        </div>
    </components.SingleValue>
);

const initialFormData: BranchFormData = {
    files: [] as File[],
    office_name: '',
    website: '',
    branch_type: '',
    registered_business_name: '',
    registration_number: '',
    is_active: true,
    profile_url: '',
    address_type: '',
    is_default: true,
    address: '',
    country: '',
    state: '',
    city: '',
    zipcode: '',
    contact_type: '',
    phone_number: '',
    is_prefered_number: true,
    email_type: '',
    email_address: '',
    is_prefered_email: true,
};

export function BranchFormDialog({
    open,
    onOpenChange,
    branch,
    onSave,
    mode,
}: BranchFormDialogProps) {
    const [formData, setFormData] = useState<BranchFormData>(initialFormData);

    // Memoize country options with flags (only loads once)
    const countryOptions = useMemo<CountryOption[]>(
        () =>
            Country.getAllCountries().map((country) => ({
                value: country.isoCode,
                label: country.name,
                flag: country.flag,
            })),
        [],
    );

    // Memoize state options for main address
    const stateOptions = useMemo<SelectOption[]>(() => {
        if (!formData.country) return [];
        return State.getStatesOfCountry(formData.country).map((state) => ({
            value: state.isoCode,
            label: state.name,
        }));
    }, [formData.country]);

    // Memoize city options for main address
    const cityOptions = useMemo<SelectOption[]>(() => {
        if (!formData.country || !formData.state) return [];
        return City.getCitiesOfState(formData.country, formData.state).map(
            (city) => ({
                value: city.name,
                label: city.name,
            }),
        );
    }, [formData.country, formData.state]);

    // Custom styles for react-select to match shadcn
    const selectStyles = {
        control: (base: any, state: any) => ({
            ...base,
            minHeight: '40px',
            borderColor: state.isFocused ? '#000' : '#e5e7eb',
            boxShadow: state.isFocused ? '0 0 0 1px #000' : 'none',
            '&:hover': {
                borderColor: '#000',
            },
        }),
        menu: (base: any) => ({
            ...base,
            zIndex: 50,
        }),
        option: (base: any, state: any) => ({
            ...base,
            backgroundColor: state.isSelected
                ? '#000'
                : state.isFocused
                    ? '#f3f4f6'
                    : 'white',
            color: state.isSelected ? 'white' : '#000',
            '&:active': {
                backgroundColor: '#000',
            },
        }),
    };

    useEffect(() => {
        if (mode === 'edit' && branch) {
            setFormData({
                files: [] as File[],
                office_name: branch.office_name || '',
                website: branch.website || '',
                branch_type: branch.branch_type || '',
                registered_business_name: branch.registered_business_name || '',
                registration_number: branch.registration_number || '',
                is_active: branch.is_active ?? true,
                profile_url: branch.profile_url || '',
                address_type: branch.address_type || '',
                is_default: branch.is_default ?? true,
                address: branch.address || '',
                country: branch.country || '',
                state: branch.state || '',
                city: branch.city || '',
                zipcode: branch.zipcode || '',
                contact_type: branch.contact_type || '',
                phone_number: branch.phone_number || '',
                is_prefered_number: branch.is_prefered_number ?? true,
                email_type: branch.email_type || '',
                email_address: branch.email_address || '',
                is_prefered_email: branch.is_prefered_email ?? true,
            });
        } else {
            setFormData(initialFormData);
        }
    }, [branch, mode, open]);

    const handleSubmit = () => {
        onSave(formData);
    };

    const handleCancel = () => {
        onOpenChange(false);
        setFormData(initialFormData);
    };

    // Handle country change for main address
    const handleCountryChange = (option: CountryOption | null) => {
        setFormData({
            ...formData,
            country: option?.value || '',
            state: '',
            city: '',
        });
    };

    // Handle state change for main address
    const handleStateChange = (option: SelectOption | null) => {
        setFormData({
            ...formData,
            state: option?.value || '',
            city: '',
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[800px]">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            {mode === 'edit' && branch && (
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <span>All Branches</span>
                                    <span>/</span>
                                    <span>My Branch</span>
                                    <span>/</span>
                                    <span className="text-foreground">
                                        {branch.office_name}
                                    </span>
                                </div>
                            )}
                            <DialogTitle>
                                {mode === 'edit'
                                    ? `Edit Branch - ${branch?.office_name}`
                                    : 'Add New Branch'}
                            </DialogTitle>
                            {mode === 'add' && (
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Create a comprehensive branch profile with
                                    all essential information
                                </p>
                            )}
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Company Information */}
                    <div className="space-y-4">
                        <h3 className="text-base font-semibold">
                            Company Information
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="office_name">
                                    Company Name *
                                </Label>
                                <Input
                                    id="office_name"
                                    value={formData.office_name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            office_name: e.target.value,
                                        })
                                    }
                                    placeholder="enter company name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="website">Website</Label>
                                <div className="flex">
                                    <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                                        https://
                                    </span>
                                    <Input
                                        id="website"
                                        value={formData.website}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                website: e.target.value,
                                            })
                                        }
                                        className="rounded-l-none"
                                        placeholder="enter website"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="branch_type">
                                    Branch Type *
                                </Label>
                                <Select
                                    value={formData.branch_type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            branch_type: value,
                                        })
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
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="registered_business_name">
                                    Registered Business Name
                                </Label>
                                <Input
                                    id="registered_business_name"
                                    value={formData.registered_business_name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            registered_business_name:
                                                e.target.value,
                                        })
                                    }
                                    placeholder="enter registered business name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="registration_number">
                                    Registration Number
                                </Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="registration_number"
                                        value={formData.registration_number}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                registration_number:
                                                    e.target.value,
                                            })
                                        }
                                        placeholder="enter registration number"
                                    />
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_active}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    is_active: e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 rounded text-green-600"
                                        />
                                        <span className="text-sm text-green-600">
                                            Active
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Company Brand/Logo */}
                    <div className="space-y-4">
                        <h3 className="text-base font-semibold">
                            Company Brand/Logo
                        </h3>
                        <div className="flex flex-col gap-4">
                            {/* Logo Preview */}
                            <div className="relative inline-flex self-start">
                                <div className="flex size-16 items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 p-1">
                                    {formData.files && formData.files.length > 0 ? (
                                        <img
                                            src={URL.createObjectURL(
                                                formData.files[0],
                                            )}
                                            alt="Logo preview"
                                            className="h-full w-full object-contain rounded-md"
                                        />
                                    ) : formData.profile_url ? (
                                        <img
                                            src={formData.profile_url}
                                            alt="Logo"
                                            className="h-full w-full object-contain rounded-md"
                                        />
                                    ) : (
                                        <span className="text-2xl font-bold text-[#6B7280]">
                                            {formData.office_name
                                                ? formData.office_name
                                                    .split(' ')
                                                    .map((word) =>
                                                        word
                                                            .charAt(0)
                                                            .toUpperCase(),
                                                    )
                                                    .join('')
                                                    .slice(0, 3)
                                                : 'Co'}
                                        </span>
                                    )}
                                </div>
                                {((formData.files && formData.files.length > 0) || formData.profile_url) && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setFormData({ ...formData, files: [], profile_url: '' });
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
                            <div className="w-full">
                                <Dropzone
                                    onChange={(files) =>
                                        setFormData({
                                            ...formData,
                                            files: files,
                                        })
                                    }
                                    multiple={false}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-4">
                        <h3 className="text-base font-semibold">
                            Contact Information
                        </h3>
                        <div className="grid grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="address_type">
                                    Address Type
                                </Label>
                                <Select
                                    value={formData.address_type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            address_type: value,
                                        })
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
                            <div className="col-span-3 space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="address"
                                        value={formData.address}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                address: e.target.value,
                                            })
                                        }
                                        placeholder="enter address"
                                        className="flex-1"
                                    />
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_default}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    is_default:
                                                        e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 rounded text-purple-600"
                                        />
                                        <span className="text-sm">Default</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="country">Country</Label>
                                <ReactSelect
                                    id="country"
                                    options={countryOptions}
                                    value={countryOptions.find(
                                        (opt) => opt.value === formData.country,
                                    )}
                                    onChange={handleCountryChange}
                                    placeholder="Select country"
                                    styles={selectStyles}
                                    components={{
                                        Option: CountryOption,
                                        SingleValue: CountrySingleValue,
                                    }}
                                    isClearable
                                    isSearchable
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="state">State</Label>
                                <ReactSelect
                                    id="state"
                                    options={stateOptions}
                                    value={stateOptions.find(
                                        (opt) => opt.value === formData.state,
                                    )}
                                    onChange={handleStateChange}
                                    placeholder={
                                        formData.country
                                            ? 'Select state'
                                            : 'Select country first'
                                    }
                                    styles={selectStyles}
                                    isClearable
                                    isSearchable
                                    isDisabled={!formData.country}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <ReactSelect
                                    id="city"
                                    options={cityOptions}
                                    value={cityOptions.find(
                                        (opt) => opt.value === formData.city,
                                    )}
                                    onChange={(option) =>
                                        setFormData({
                                            ...formData,
                                            city: option?.value || '',
                                        })
                                    }
                                    placeholder={
                                        formData.state
                                            ? 'Select city'
                                            : 'Select state first'
                                    }
                                    styles={selectStyles}
                                    isClearable
                                    isSearchable
                                    isDisabled={!formData.state}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="zipcode">Zipcode</Label>
                                <Input
                                    id="zipcode"
                                    value={formData.zipcode}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            zipcode: e.target.value,
                                        })
                                    }
                                    placeholder="enter zipcode"
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="contact_type">
                                    Contact Type
                                </Label>
                                <Select
                                    value={formData.contact_type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            contact_type: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="landline">
                                            Phone (Landline)
                                        </SelectItem>
                                        <SelectItem value="mobile">
                                            Mobile
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label htmlFor="phone_number">
                                    Phone Number
                                </Label>
                                <div className="flex items-center gap-2">
                                    <div className="flex flex-1">
                                        <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm">
                                            +977
                                        </span>
                                        <Input
                                            id="phone_number"
                                            value={formData.phone_number}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    phone_number:
                                                        e.target.value,
                                                })
                                            }
                                            className="rounded-l-none"
                                            placeholder="enter phone number"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={
                                                formData.is_prefered_number
                                            }
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    is_prefered_number:
                                                        e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 rounded text-purple-600"
                                        />
                                        <span className="text-sm">
                                            Preferred
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Email */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email_type">Email Type</Label>
                                <Select
                                    value={formData.email_type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            email_type: value,
                                        })
                                    }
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
                            <div className="col-span-2 space-y-2">
                                <Label htmlFor="email_address">
                                    Email Address
                                </Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="email_address"
                                        type="email"
                                        value={formData.email_address}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                email_address: e.target.value,
                                            })
                                        }
                                        className="flex-1"
                                        placeholder="enter email address"
                                    />
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_prefered_email}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    is_prefered_email:
                                                        e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 rounded text-purple-600"
                                        />
                                        <span className="text-sm">
                                            Preferred
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} className="bg-primary">
                        {mode === 'edit' ? 'Save Changes' : 'Add Branch'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
