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
import { City, Country, State } from 'country-state-city';
import { useMemo } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import ReactSelect, { components } from 'react-select';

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
    contact_type: string;
    phone_number: string;
    is_prefered_number: boolean;
    email_type: string;
    email_address: string;
    is_prefered_email: boolean;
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

// Custom components for ReactSelect
const CountryOption = (props: any) => (
    <components.Option {...props}>
        <div className="flex items-center gap-2">
            <span className="text-xl">{props.data.flag}</span>
            <span>{props.data.label}</span>
        </div>
    </components.Option>
);

const CountrySingleValue = (props: any) => (
    <components.SingleValue {...props}>
        <div className="flex items-center gap-2">
            <span className="text-xl">{props.data.flag}</span>
            <span>{props.data.label}</span>
        </div>
    </components.SingleValue>
);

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

    // ReactSelect styles to match shadcn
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

    const handleCountryChange = (option: CountryOption | null) => {
        setFormData({
            country: option?.value || '',
            state: '',
            city: '',
        });
    };

    const handleStateChange = (option: SelectOption | null) => {
        setFormData({
            state: option?.value || '',
            city: '',
        });
    };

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
                <div className="grid grid-cols-2 gap-4">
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
                        <div className="flex items-center gap-2">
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
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.is_active}
                                    onChange={(e) =>
                                        setFormData({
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
            <div className="space-y-4 rounded-lg bg-white p-6">
                <h3 className="text-base font-semibold">Company Brand/Logo</h3>
                <div className="flex items-center gap-4">
                    <div className="flex size-16 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                        {formData.files && formData.files.length > 0 ? (
                            <img
                                src={URL.createObjectURL(formData.files[0])}
                                alt="Logo preview"
                                className="h-full w-full object-cover"
                            />
                        ) : formData.profile_url ? (
                            <img
                                src={formData.profile_url}
                                alt="Logo"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span className="text-2xl font-bold text-white">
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
                    </div>
                    <div className="flex-1">
                        <Dropzone
                            onChange={(files) => setFormData({ files: files })}
                        />
                    </div>
                </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4 rounded-lg bg-white p-6">
                <h3 className="text-base font-semibold">Contact Information</h3>
                <div className="grid grid-cols-4 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}address_type`}>
                            Address Type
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
                    <div className="col-span-3 space-y-2">
                        <Label htmlFor={`${idPrefix}address`}>Address</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                id={`${idPrefix}address`}
                                value={formData.address}
                                onChange={(e) =>
                                    setFormData({ address: e.target.value })
                                }
                                placeholder="Enter address"
                                className="flex-1"
                            />
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.is_default}
                                    onChange={(e) =>
                                        setFormData({
                                            is_default: e.target.checked,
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
                        <Label htmlFor={`${idPrefix}country`}>Country</Label>
                        <ReactSelect
                            id={`${idPrefix}country`}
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
                        <Label htmlFor={`${idPrefix}state`}>State</Label>
                        <ReactSelect
                            id={`${idPrefix}state`}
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
                        <Label htmlFor={`${idPrefix}city`}>City</Label>
                        <ReactSelect
                            id={`${idPrefix}city`}
                            options={cityOptions}
                            value={cityOptions.find(
                                (opt) => opt.value === formData.city,
                            )}
                            onChange={(option) =>
                                setFormData({ city: option?.value || '' })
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
                        <Label htmlFor={`${idPrefix}zipcode`}>Zipcode</Label>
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
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}contact_type`}>
                            Contact Type
                        </Label>
                        <Select
                            value={formData.contact_type}
                            onValueChange={(value) =>
                                setFormData({ contact_type: value })
                            }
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
                    <div className="col-span-2 space-y-2">
                        <Label htmlFor={`${idPrefix}phone_number`}>
                            Phone Number
                        </Label>
                        <div className="flex items-center gap-2">
                            <div className="flex flex-1">
                                <PhoneInput
                                    country={'au'}
                                    value={formData.phone_number}
                                    onChange={(val) =>
                                        setFormData({ phone_number: val })
                                    }
                                    inputStyle={{ width: '100%' }}
                                    enableSearch={true}
                                    searchPlaceholder="Search country..."
                                    searchStyle={{
                                        width: '100%',
                                        padding: '8px',
                                        marginBottom: '8px',
                                    }}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.is_prefered_number}
                                    onChange={(e) =>
                                        setFormData({
                                            is_prefered_number:
                                                e.target.checked,
                                        })
                                    }
                                    className="h-4 w-4 rounded text-purple-600"
                                />
                                <span className="text-sm">Preferred</span>
                            </div>
                        </div>
                    </div>
                </div>
                <Button
                    variant="link"
                    className="h-auto p-0 text-sm text-primary"
                >
                    + Add Another
                </Button>

                {/* Email */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}email_type`}>
                            Email Type
                        </Label>
                        <Select
                            value={formData.email_type}
                            onValueChange={(value) =>
                                setFormData({ email_type: value })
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
                        <Label htmlFor={`${idPrefix}email_address`}>
                            Email Address
                        </Label>
                        <div className="flex items-center gap-2">
                            <Input
                                id={`${idPrefix}email_address`}
                                type="email"
                                value={formData.email_address}
                                onChange={(e) =>
                                    setFormData({
                                        email_address: e.target.value,
                                    })
                                }
                                className="flex-1"
                                placeholder="Enter email address"
                            />
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.is_prefered_email}
                                    onChange={(e) =>
                                        setFormData({
                                            is_prefered_email: e.target.checked,
                                        })
                                    }
                                    className="h-4 w-4 rounded text-purple-600"
                                />
                                <span className="text-sm">Preferred</span>
                            </div>
                        </div>
                    </div>
                </div>
                <Button
                    variant="link"
                    className="h-auto p-0 text-sm text-primary"
                >
                    + Add Another
                </Button>
            </div>
        </div>
    );
}
