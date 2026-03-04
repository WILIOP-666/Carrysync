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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Head, useForm } from '@inertiajs/react';
import { City, Country, State } from 'country-state-city';
import { Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import ReactSelect, { components } from 'react-select';

interface Branch {
    partner_branch_id?: number | undefined;
    branch_name: string;
    email: string;
    country: string;
    state: string;
    city: string;
}

interface Partner {
    partner_id: number;
    partner_name: string;
    master_category_id: string;
    partner_type_id: string;
    phone: string;
    currency: string;
    country: string;
    state: string;
    city: string;
    bussiness_registration_number: string;
    commission_report: boolean;
    street: string;
    zip: string;
    email: string;
    fax: string;
    website: string;
    url?: string;
    workflows: Array<{ workflow_id: string }>;
    partner_branches: Branch[];
}

interface EditProps {
    partner: Partner;
    workflows?: Array<{ value: string; label: string }>;
    masterCategories?: Array<{ value: string; label: string }>;
    partnerTypes?: Array<{ value: string; label: string }>;
}

interface SelectOption {
    value: string;
    label: string;
}

interface CountryOption extends SelectOption {
    flag: string;
}

// Custom option component with flag
const CountryOptionComponent = (props: any) => (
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

export default function Edit({
    partner,
    workflows = [],
    masterCategories = [],
    partnerTypes = [],
}: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Partners', href: '/partners' },
        { title: 'Edit Partner', href: partners.edit(partner.partner_id).url },
    ];

    const { data, setData, post, processing, errors } = useForm({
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
        workflows:
            partner.workflows?.map((w) => w.workflow_id.toString()) || [],
        bussiness_registration_number:
            partner.bussiness_registration_number || '',
        commission_report: partner.commission_report || false,
        street: partner.street || '',
        zip: partner.zip || '',
        email: partner.email || '',
        fax: partner.fax || '',
        website: partner.website || '',
        branches: partner.partner_branches?.map((b) => ({
            partner_branch_id: b.partner_branch_id,
            branch_name: b.branch_name,
            email: b.email,
            country: b.country,
            state: b.state || '',
            city: b.city,
        })) || [
            {
                partner_branch_id: undefined,
                branch_name: '',
                email: '',
                country: '',
                state: '',
                city: '',
            },
        ],
    });

    // Memoize country options with flags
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

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(partners.update(partner.partner_id).url, {
            preserveScroll: true,
        });
    }

    const addBranch = () => {
        setData('branches', [
            ...data.branches,
            { partner_branch_id: undefined, branch_name: '', email: '', country: '', state: '', city: '' },
        ]);
    };

    const removeBranch = (index: number) => {
        setData('branches', data.branches.filter((_, i) => i !== index));
    };

    const updateBranch = (index: number, field: keyof Branch, value: string | number) => {
        const newBranches = [...data.branches];
        (newBranches[index] as any)[field] = value;

        if (field === 'country') {
            newBranches[index].state = '';
            newBranches[index].city = '';
        }
        if (field === 'state') {
            newBranches[index].city = '';
        }

        setData('branches', newBranches);
    };

    // Handle country change for main address
    const handleCountryChange = (option: CountryOption | null) => {
        setData({ ...data, country: option?.value || '', state: '', city: '' });
    };

    // Handle state change for main address
    const handleStateChange = (option: SelectOption | null) => {
        setData({ ...data, state: option?.value || '', city: '' });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${partner.partner_name}`} />

            <div className="bg-white">
                <div className="mx-auto max-w-5xl px-6 py-8">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-gray-900">
                            Edit Partner
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Update the information below to modify the partner details.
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
                                {partner.url && (
                                    <div className="mb-2">
                                        <img
                                            src={`/storage/${partner.url}`}
                                            alt="Current profile"
                                            className="h-20 w-20 rounded-lg object-cover"
                                        />
                                        <p className="mt-1 text-xs text-gray-500">
                                            Current image
                                        </p>
                                    </div>
                                )}
                                <Dropzone onChange={(files) => setData('files', files)} />
                                {errors.files && (
                                    <p className="mt-1 text-sm text-red-600">{errors.files}</p>
                                )}
                            </div>

                            <Separator />

                            {/* FIRST ROW */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <Label htmlFor="master_category_id">Master Category</Label>
                                    <Select
                                        value={data.master_category_id}
                                        onValueChange={(val) => setData('master_category_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select master category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {masterCategories.map((category) => (
                                                <SelectItem key={category.value} value={category.value}>
                                                    {category.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.master_category_id && (
                                        <p className="mt-1 text-sm text-red-600">{errors.master_category_id}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="partner_type_id">Partner Type</Label>
                                    <Select
                                        value={data.partner_type_id}
                                        onValueChange={(val) => setData('partner_type_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select partner type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {partnerTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.partner_type_id && (
                                        <p className="mt-1 text-sm text-red-600">{errors.partner_type_id}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="partner_name">Partner Name</Label>
                                    <Input
                                        id="partner_name"
                                        value={data.partner_name}
                                        onChange={(e) => setData('partner_name', e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* SECOND ROW */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="workflows">Service Workflow</Label>
                                    <SelectPills
                                        options={workflows}
                                        value={data.workflows}
                                        onChange={(val) => setData('workflows', val)}
                                        placeholder="Search workflows eg. Education-Australia"
                                    />
                                    {errors.workflows && (
                                        <p className="mt-1 text-sm text-red-600">{errors.workflows}</p>
                                    )}
                                </div>

                                <div>
                                    <CurrencySelect
                                        value={data.currency}
                                        onChange={(val: string) => setData('currency', val)}
                                    />
                                </div>
                            </div>

                            {/* THIRD ROW */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label>Bussiness Registration Number</Label>
                                    <Input
                                        value={data.bussiness_registration_number}
                                        onChange={(e) =>
                                            setData('bussiness_registration_number', e.target.value)
                                        }
                                    />
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="commission_report"
                                        checked={data.commission_report}
                                        onCheckedChange={(val) => setData('commission_report', val)}
                                    />
                                    <Label htmlFor="commission_report" className="cursor-pointer font-normal">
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

                            {/* ADDRESS — cascading Country / State / City */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <Label htmlFor="country">Country</Label>
                                    <ReactSelect
                                        id="country"
                                        options={countryOptions}
                                        value={countryOptions.find((opt) => opt.value === data.country) ?? null}
                                        onChange={handleCountryChange}
                                        placeholder="Select country"
                                        styles={selectStyles}
                                        components={{
                                            Option: CountryOptionComponent,
                                            SingleValue: CountrySingleValue,
                                        }}
                                        isClearable
                                        isSearchable
                                    />
                                    {errors.country && (
                                        <p className="mt-1 text-sm text-red-600">{errors.country}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="state">State</Label>
                                    <ReactSelect
                                        id="state"
                                        options={stateOptions}
                                        value={stateOptions.find((opt) => opt.value === data.state) ?? null}
                                        onChange={handleStateChange}
                                        placeholder={data.country ? 'Select state' : 'Select country first'}
                                        styles={selectStyles}
                                        isClearable
                                        isSearchable
                                        isDisabled={!data.country}
                                    />
                                    {errors.state && (
                                        <p className="mt-1 text-sm text-red-600">{errors.state}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="city">City</Label>
                                    <ReactSelect
                                        id="city"
                                        options={cityOptions}
                                        value={cityOptions.find((opt) => opt.value === data.city) ?? null}
                                        onChange={(option) => setData('city', option?.value || '')}
                                        placeholder={data.state ? 'Select city' : 'Select state first'}
                                        styles={selectStyles}
                                        isClearable
                                        isSearchable
                                        isDisabled={!data.state}
                                    />
                                    {errors.city && (
                                        <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="street">Street</Label>
                                    <Input
                                        id="street"
                                        value={data.street}
                                        onChange={(e) => setData('street', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="zip">ZIP Code</Label>
                                    <Input
                                        id="zip"
                                        value={data.zip}
                                        onChange={(e) => setData('zip', e.target.value)}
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

                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="fax">Fax</Label>
                                    <Input
                                        id="fax"
                                        value={data.fax}
                                        onChange={(e) => setData('fax', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="website">Website</Label>
                                <Input
                                    id="website"
                                    value={data.website}
                                    onChange={(e) => setData('website', e.target.value)}
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* Branch Section */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Branch Information
                            </h2>

                            {data.branches.map((branch, index) => {
                                const branchStateOptions = getBranchStateOptions(branch.country);
                                const branchCityOptions = getBranchCityOptions(branch.country, branch.state);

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
                                                    onClick={() => removeBranch(index)}
                                                    className="text-red-500 hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <Trash2 className="mr-1 h-4 w-4" />
                                                    Remove
                                                </Button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <div>
                                                <Label htmlFor={`branch_name_${index}`}>
                                                    Name{' '}
                                                    {index === 0 && (
                                                        <span className="text-red-500">*</span>
                                                    )}
                                                </Label>
                                                <Input
                                                    id={`branch_name_${index}`}
                                                    value={branch.branch_name}
                                                    onChange={(e) =>
                                                        updateBranch(index, 'branch_name', e.target.value)
                                                    }
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor={`branch_email_${index}`}>
                                                    Email Address{' '}
                                                    {index === 0 && (
                                                        <span className="text-red-500">*</span>
                                                    )}
                                                </Label>
                                                <Input
                                                    id={`branch_email_${index}`}
                                                    type="email"
                                                    placeholder="Enter Email Address"
                                                    value={branch.email}
                                                    onChange={(e) =>
                                                        updateBranch(index, 'email', e.target.value)
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                            <div>
                                                <Label htmlFor={`branch_country_${index}`}>Country</Label>
                                                <ReactSelect
                                                    id={`branch_country_${index}`}
                                                    options={countryOptions}
                                                    value={countryOptions.find((opt) => opt.value === branch.country) ?? null}
                                                    onChange={(option) =>
                                                        updateBranch(index, 'country', option?.value || '')
                                                    }
                                                    placeholder="Select country"
                                                    styles={selectStyles}
                                                    components={{
                                                        Option: CountryOptionComponent,
                                                        SingleValue: CountrySingleValue,
                                                    }}
                                                    isClearable
                                                    isSearchable
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor={`branch_state_${index}`}>State</Label>
                                                <ReactSelect
                                                    id={`branch_state_${index}`}
                                                    options={branchStateOptions}
                                                    value={branchStateOptions.find((opt) => opt.value === branch.state) ?? null}
                                                    onChange={(option) =>
                                                        updateBranch(index, 'state', option?.value || '')
                                                    }
                                                    placeholder={branch.country ? 'Select state' : 'Select country first'}
                                                    styles={selectStyles}
                                                    isClearable
                                                    isSearchable
                                                    isDisabled={!branch.country}
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor={`branch_city_${index}`}>City</Label>
                                                <ReactSelect
                                                    id={`branch_city_${index}`}
                                                    options={branchCityOptions}
                                                    value={branchCityOptions.find((opt) => opt.value === branch.city) ?? null}
                                                    onChange={(option) =>
                                                        updateBranch(index, 'city', option?.value || '')
                                                    }
                                                    placeholder={branch.state ? 'Select city' : 'Select state first'}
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
                                {processing ? 'Updating...' : 'Update Partner'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}