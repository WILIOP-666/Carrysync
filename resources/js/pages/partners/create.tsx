import Dropzone from '@/components/Dropzone';
import { Button } from '@/components/ui/button';
import CurrencySelect from '@/components/ui/currency-select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SelectPills from '@/components/ui/select-pills';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';
import partners from '@/routes/partners';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { City, Country, State } from 'country-state-city';
import { Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import Select, { components } from 'react-select';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Partners', href: '/partners' },
    { title: 'Add new Partners', href: partners.create().url },
];

interface Branch {
    branch_name: string;
    email: string;
    country: string;
    state: string;
    city: string;
}

interface MasterCategory {
    value: string;
    label: string;
}

interface PartnerType {
    value: string;
    label: string;
}

interface CreateProps {
    workflows?: Array<{ value: string; label: string }>;
    masterCategories?: MasterCategory[];
    partnerTypes?: PartnerType[];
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

export default function Create({
    workflows = [],
    masterCategories = [],
    partnerTypes = [],
}: CreateProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        files: [] as File[],
        phone: '',
        currency: 'AUD',
        country: '',
        state: '',
        city: '',
        master_category_id: '',
        partner_type_id: '',
        partner_name: '',
        workflows: [] as string[],
        bussiness_registration_number: '',
        commission_report: false,
        street: '',
        zip: '',
        email: '',
        fax: '',
        website: '',
        branches: [
            {
                branch_name: '',
                email: '',
                country: '',
                state: '',
                city: '',
            },
        ] as Branch[],
    });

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
        if (!data.country) return [];
        return State.getStatesOfCountry(data.country).map((state) => ({
            value: state.isoCode,
            label: state.name,
        }));
    }, [data.country]);

    // Memoize city options for main address
    const cityOptions = useMemo<SelectOption[]>(() => {
        if (!data.country || !data.state) return [];
        return City.getCitiesOfState(data.country, data.state).map((city) => ({
            value: city.name,
            label: city.name,
        }));
    }, [data.country, data.state]);

    // Get state options for a specific branch
    const getBranchStateOptions = (countryCode: string): SelectOption[] => {
        if (!countryCode) return [];
        return State.getStatesOfCountry(countryCode).map((state) => ({
            value: state.isoCode,
            label: state.name,
        }));
    };

    // Get city options for a specific branch
    const getBranchCityOptions = (
        countryCode: string,
        stateCode: string,
    ): SelectOption[] => {
        if (!countryCode || !stateCode) return [];
        return City.getCitiesOfState(countryCode, stateCode).map((city) => ({
            value: city.name,
            label: city.name,
        }));
    };

    // Custom styles for react-select to match shadcn
    const selectStyles = {
        control: (base: any, state: any) => ({
            ...base,
            minHeight: '36px',
            height: '36px',
            borderColor: '#e5e7eb',
            borderRadius: '6px',
            boxShadow: state.isFocused ? '0 0 0 3px rgba(0,0,0,0.1)' : 'none',
            backgroundColor: 'transparent',
            '&:hover': { borderColor: '#e5e7eb' },
        }),
        valueContainer: (base: any) => ({
            ...base,
            padding: '0 12px',
            fontSize: '14px',
        }),
        indicatorSeparator: () => ({ display: 'none' }), // removes the vertical divider line
        dropdownIndicator: (base: any) => ({
            ...base,
            padding: '0 8px',
            color: '#9ca3af',
            '& svg': { width: '16px', height: '16px', opacity: 0.5 },
        }),
        clearIndicator: (base: any) => ({
            ...base,
            padding: '0 4px',
            color: '#9ca3af',
        }),
        menu: (base: any) => ({ ...base, zIndex: 50 }),
        option: (base: any, state: any) => ({
            ...base,
            fontSize: '14px',
            backgroundColor: state.isSelected ? '#000' : state.isFocused ? '#f3f4f6' : 'white',
            color: state.isSelected ? 'white' : '#000',
            '&:active': { backgroundColor: '#000' },
        }),
        placeholder: (base: any) => ({
            ...base,
            fontSize: '14px',
            color: '#9ca3af',
        }),
        singleValue: (base: any) => ({
            ...base,
            fontSize: '14px',
        }),
    };

    function submit(e: React.FormEvent) {
        e.preventDefault();

        post(partners.store().url, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
            },
        });
    }

    const addBranch = () => {
        setData('branches', [
            ...data.branches,
            {
                branch_name: '',
                email: '',
                country: '',
                state: '',
                city: '',
            },
        ]);
    };

    const removeBranch = (index: number) => {
        const newBranches = data.branches.filter((_, i) => i !== index);
        setData('branches', newBranches);
    };

    const updateBranch = (
        index: number,
        field: keyof Branch,
        value: string,
    ) => {
        const newBranches = [...data.branches];
        newBranches[index][field] = value;

        // Reset state and city when country changes
        if (field === 'country') {
            newBranches[index].state = '';
            newBranches[index].city = '';
        }

        // Reset city when state changes
        if (field === 'state') {
            newBranches[index].city = '';
        }

        setData('branches', newBranches);
    };

    // Handle country change for main address
    const handleCountryChange = (option: CountryOption | null) => {
        setData({
            ...data,
            country: option?.value || '',
            state: '',
            city: '',
        });
    };

    // Handle state change for main address
    const handleStateChange = (option: SelectOption | null) => {
        setData({
            ...data,
            state: option?.value || '',
            city: '',
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add new partners" />

            <div className="bg-white">
                <div className="mx-auto max-w-5xl px-6 py-8">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-gray-900">
                            Add New Partner
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Fill in the information below to add a new partner
                            to the system.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-8">
                        {/* Primary Information Section */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Primary Information
                            </h2>

                            {/* Profile Pic */}
                            <div>
                                <Label>Profile Picture</Label>
                                <Dropzone
                                    onChange={(files) =>
                                        setData('files', files)
                                    }
                                />
                                {errors.files && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.files}
                                    </p>
                                )}
                            </div>

                            <Separator />

                            {/* FIRST ROW */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <Label htmlFor="master_category_id">
                                        Master Category
                                    </Label>
                                    <select
                                        id="master_category_id"
                                        value={data.master_category_id}
                                        onChange={(e) =>
                                            setData(
                                                'master_category_id',
                                                e.target.value,
                                            )
                                        }
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                    >
                                        <option value="">
                                            Select master category
                                        </option>
                                        {masterCategories.map((category) => (
                                            <option
                                                key={category.value}
                                                value={category.value}
                                            >
                                                {category.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.master_category_id && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.master_category_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="partner_type_id">
                                        Partner Type
                                    </Label>
                                    <select
                                        id="partner_type_id"
                                        value={data.partner_type_id}
                                        onChange={(e) =>
                                            setData(
                                                'partner_type_id',
                                                e.target.value,
                                            )
                                        }
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                    >
                                        <option value="">
                                            Select partner type
                                        </option>
                                        {partnerTypes.map((type) => (
                                            <option
                                                key={type.value}
                                                value={type.value}
                                            >
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.partner_type_id && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.partner_type_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="partner_name">
                                        Partner Name
                                    </Label>
                                    <Input
                                        id="partner_name"
                                        value={data.partner_name}
                                        onChange={(e) =>
                                            setData(
                                                'partner_name',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            {/* SECOND ROW */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="workflows">
                                        Service Workflow
                                    </Label>
                                    <SelectPills
                                        options={workflows}
                                        value={data.workflows}
                                        onChange={(val) =>
                                            setData('workflows', val)
                                        }
                                        placeholder="Search workflows eg. Education-Australia"
                                    />
                                    {errors.workflows && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.workflows}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <CurrencySelect
                                        value={data.currency}
                                        onChange={(val: string) =>
                                            setData('currency', val)
                                        }
                                    />
                                </div>
                            </div>

                            {/* THIRD ROW */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label>Bussiness Registration Number</Label>
                                    <Input
                                        value={
                                            data.bussiness_registration_number
                                        }
                                        onChange={(e) =>
                                            setData(
                                                'bussiness_registration_number',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="commission_report"
                                        checked={data.commission_report}
                                        onCheckedChange={(val) =>
                                            setData('commission_report', val)
                                        }
                                    />
                                    <Label
                                        htmlFor="commission_report"
                                        className="cursor-pointer font-normal"
                                    >
                                        Show this on commission Invoice Report.
                                    </Label>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Address and Contact Details Section */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Address and Contact Details
                            </h2>

                            {/* ADDRESS */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <Label>Country</Label>
                                    <Select
                                        id="country"
                                        options={countryOptions}
                                        value={countryOptions.find(
                                            (opt) => opt.value === data.country,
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
                                    {errors.country && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.country}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label>State</Label>
                                    <Select
                                        id="state"
                                        options={stateOptions}
                                        value={stateOptions.find(
                                            (opt) => opt.value === data.state,
                                        )}
                                        onChange={handleStateChange}
                                        placeholder={
                                            data.country
                                                ? 'Select state'
                                                : 'Select country first'
                                        }
                                        styles={selectStyles}
                                        isClearable
                                        isSearchable
                                        isDisabled={!data.country}
                                    />
                                    {errors.state && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.state}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label>City</Label>
                                    <Select
                                        id="city"
                                        options={cityOptions}
                                        value={cityOptions.find(
                                            (opt) => opt.value === data.city,
                                        )}
                                        onChange={(option) =>
                                            setData('city', option?.value || '')
                                        }
                                        placeholder={
                                            data.state
                                                ? 'Select city'
                                                : 'Select state first'
                                        }
                                        styles={selectStyles}
                                        isClearable
                                        isSearchable
                                        isDisabled={!data.state}
                                    />
                                    {errors.city && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.city}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="street">Street</Label>
                                    <Input
                                        id="street"
                                        value={data.street}
                                        onChange={(e) =>
                                            setData('street', e.target.value)
                                        }
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="zip">ZIP Code</Label>
                                    <Input
                                        id="zip"
                                        value={data.zip}
                                        onChange={(e) =>
                                            setData('zip', e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            {/* CONTACT */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <Label htmlFor="phone">Phone</Label>
                                    <PhoneInput
                                        country={'au'}
                                        value={data.phone}
                                        onChange={(val) => setData('phone', val)}
                                        enableSearch={true}
                                        searchPlaceholder="Search country..."
                                        inputStyle={{
                                            width: '100%',
                                            height: '36px',
                                            fontSize: '14px',
                                            borderColor: '#e5e7eb',
                                            borderRadius: '6px',
                                            backgroundColor: 'transparent',
                                        }}
                                        buttonStyle={{
                                            borderColor: '#e5e7eb',
                                            borderRight: 'none',
                                            borderRadius: '6px 0 0 6px',
                                            backgroundColor: 'transparent',
                                        }}
                                        searchStyle={{
                                            width: '100%',
                                            padding: '8px',
                                            marginBottom: '8px',
                                        }}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="fax">Fax</Label>
                                    <Input
                                        id="fax"
                                        value={data.fax}
                                        onChange={(e) =>
                                            setData('fax', e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="website">Website</Label>
                                <Input
                                    id="website"
                                    value={data.website}
                                    onChange={(e) =>
                                        setData('website', e.target.value)
                                    }
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* Branch Section */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Branch Information
                            </h2>

                            {/* BRANCHES */}
                            {data.branches.map((branch, index) => {
                                const branchStateOptions =
                                    getBranchStateOptions(branch.country);
                                const branchCityOptions = getBranchCityOptions(
                                    branch.country,
                                    branch.state,
                                );

                                return (
                                    <div
                                        key={index}
                                        className="space-y-4 rounded-lg border border-gray-200 p-4"
                                    >
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-sm font-medium text-gray-700">
                                                Branch {index + 1}
                                            </h3>
                                            {data.branches.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        removeBranch(index)
                                                    }
                                                    className="text-red-500 hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <Trash2 className="mr-1 h-4 w-4" />
                                                    Remove
                                                </Button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <div>
                                                <Label
                                                    htmlFor={`branch_name_${index}`}
                                                >
                                                    Name{' '}
                                                    {index === 0 && (
                                                        <span className="text-red-500">
                                                            *
                                                        </span>
                                                    )}
                                                </Label>
                                                <Input
                                                    id={`branch_name_${index}`}
                                                    value={branch.branch_name}
                                                    onChange={(e) =>
                                                        updateBranch(
                                                            index,
                                                            'branch_name',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>

                                            <div>
                                                <Label
                                                    htmlFor={`branch_email_${index}`}
                                                >
                                                    Email Address{' '}
                                                    {index === 0 && (
                                                        <span className="text-red-500">
                                                            *
                                                        </span>
                                                    )}
                                                </Label>
                                                <Input
                                                    id={`branch_email_${index}`}
                                                    type="email"
                                                    placeholder="Enter Email Address"
                                                    value={branch.email}
                                                    onChange={(e) =>
                                                        updateBranch(
                                                            index,
                                                            'email',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                            <div>
                                                <Label
                                                    htmlFor={`branch_country_${index}`}
                                                >
                                                    Country
                                                </Label>
                                                <Select
                                                    id={`branch_country_${index}`}
                                                    options={countryOptions}
                                                    value={countryOptions.find(
                                                        (opt) =>
                                                            opt.value ===
                                                            branch.country,
                                                    )}
                                                    onChange={(option) =>
                                                        updateBranch(
                                                            index,
                                                            'country',
                                                            option?.value || '',
                                                        )
                                                    }
                                                    placeholder="Select country"
                                                    styles={selectStyles}
                                                    components={{
                                                        Option: CountryOption,
                                                        SingleValue:
                                                            CountrySingleValue,
                                                    }}
                                                    isClearable
                                                    isSearchable
                                                />
                                            </div>

                                            <div>
                                                <Label
                                                    htmlFor={`branch_state_${index}`}
                                                >
                                                    State
                                                </Label>
                                                <Select
                                                    id={`branch_state_${index}`}
                                                    options={branchStateOptions}
                                                    value={branchStateOptions.find(
                                                        (opt) =>
                                                            opt.value ===
                                                            branch.state,
                                                    )}
                                                    onChange={(option) =>
                                                        updateBranch(
                                                            index,
                                                            'state',
                                                            option?.value || '',
                                                        )
                                                    }
                                                    placeholder={
                                                        branch.country
                                                            ? 'Select state'
                                                            : 'Select country first'
                                                    }
                                                    styles={selectStyles}
                                                    isClearable
                                                    isSearchable
                                                    isDisabled={!branch.country}
                                                />
                                            </div>

                                            <div>
                                                <Label
                                                    htmlFor={`branch_city_${index}`}
                                                >
                                                    City
                                                </Label>
                                                <Select
                                                    id={`branch_city_${index}`}
                                                    options={branchCityOptions}
                                                    value={branchCityOptions.find(
                                                        (opt) =>
                                                            opt.value ===
                                                            branch.city,
                                                    )}
                                                    onChange={(option) =>
                                                        updateBranch(
                                                            index,
                                                            'city',
                                                            option?.value || '',
                                                        )
                                                    }
                                                    placeholder={
                                                        branch.state
                                                            ? 'Select city'
                                                            : 'Select state first'
                                                    }
                                                    styles={selectStyles}
                                                    isClearable
                                                    isSearchable
                                                    isDisabled={!branch.state}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* ADD ANOTHER BRANCH BUTTON */}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={addBranch}
                                className="w-full border-dashed"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Add Another Branch
                            </Button>
                        </div>

                        <Separator />

                        {/* ACTION BUTTONS */}
                        <div className="flex justify-end gap-3 border-t border-gray-200 pt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => window.history.back()}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Saving...' : 'Save Partner'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
