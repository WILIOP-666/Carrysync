import Dropzone from '@/components/Dropzone';
import { Button } from '@/components/ui/button';
import CountryDropdown from '@/components/ui/country-dropdown';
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
import { Plus, Trash2 } from 'lucide-react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

interface Branch {
    partner_branch_id?: number;
    branch_name: string;
    email: string;
    country: string;
    city: string;
}

interface ExistingBranch extends Branch {
    partner_branch_id: number;
}

interface NewBranch extends Branch {
    partner_branch_id?: never;
}

interface Partner {
    partner_id: number;
    partner_name: string;
    master_category_id: string;
    partner_type_id: string;
    phone: string;
    currency: string;
    country: string;
    bussiness_registration_number: string;
    commission_report: boolean;
    street: string;
    city: string;
    state: string;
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
        master_category_id: partner.master_category_id?.toString() || '',
        partner_type_id: partner.partner_type_id?.toString() || '',
        partner_name: partner.partner_name || '',
        workflows:
            partner.workflows?.map((w) => w.workflow_id.toString()) || [],
        bussiness_registration_number:
            partner.bussiness_registration_number || '',
        commission_report: partner.commission_report || false,
        street: partner.street || '',
        city: partner.city || '',
        state: partner.state || '',
        zip: partner.zip || '',
        email: partner.email || '',
        fax: partner.fax || '',
        website: partner.website || '',
        branches: partner.partner_branches?.map(
            (b) =>
                ({
                    partner_branch_id: b.partner_branch_id,
                    branch_name: b.branch_name,
                    email: b.email,
                    country: b.country,
                    city: b.city,
                }) as Branch,
        ) || [
            {
                branch_name: '',
                email: '',
                country: '',
                city: '',
            } as Branch,
        ],
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();

        post(partners.update(partner.partner_id).url, {
            preserveScroll: true,
        });
    }

    const addBranch = () => {
        setData('branches', [
            ...data.branches,
            {
                branch_name: '',
                email: '',
                country: '',
                city: '',
            } as Branch,
        ]);
    };

    const removeBranch = (index: number) => {
        const newBranches = data.branches.filter((_, i) => i !== index);
        setData('branches', newBranches);
    };

    const updateBranch = (
        index: number,
        field: keyof Branch,
        value: string | number,
    ) => {
        const newBranches = [...data.branches];
        (newBranches[index] as any)[field] = value;
        setData('branches', newBranches);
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
                            Update the information below to modify the partner
                            details.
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
                                    <Select
                                        value={data.master_category_id}
                                        onValueChange={(val) =>
                                            setData('master_category_id', val)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select master category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {masterCategories.map(
                                                (category) => (
                                                    <SelectItem
                                                        key={category.value}
                                                        value={category.value}
                                                    >
                                                        {category.label}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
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
                                    <Select
                                        value={data.partner_type_id}
                                        onValueChange={(val) =>
                                            setData('partner_type_id', val)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select partner type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {partnerTypes.map((type) => (
                                                <SelectItem
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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
                                    <Label htmlFor="city">City</Label>
                                    <Input
                                        id="city"
                                        value={data.city}
                                        onChange={(e) =>
                                            setData('city', e.target.value)
                                        }
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="state">State</Label>
                                    <Input
                                        id="state"
                                        value={data.state}
                                        onChange={(e) =>
                                            setData('state', e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

                                <div>
                                    <Label htmlFor="country">Country</Label>
                                    <CountryDropdown
                                        value={data.country}
                                        onChange={(val) =>
                                            setData('country', val)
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
                                        onChange={(val) =>
                                            setData('phone', val)
                                        }
                                        inputStyle={{ width: '100%' }}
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
                            {data.branches.map((branch, index) => (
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

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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

                                        <div>
                                            <Label
                                                htmlFor={`branch_country_${index}`}
                                            >
                                                Country
                                            </Label>
                                            <CountryDropdown
                                                value={branch.country}
                                                onChange={(val) =>
                                                    updateBranch(
                                                        index,
                                                        'country',
                                                        val,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <div>
                                            <Label
                                                htmlFor={`branch_city_${index}`}
                                            >
                                                City
                                            </Label>
                                            <Input
                                                id={`branch_city_${index}`}
                                                value={branch.city}
                                                onChange={(e) =>
                                                    updateBranch(
                                                        index,
                                                        'city',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}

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
                                {processing ? 'Updating...' : 'Update Partner'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
