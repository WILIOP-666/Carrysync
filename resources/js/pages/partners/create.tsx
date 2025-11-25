import Dropzone from '@/components/Dropzone';
import CountryDropdown from '@/components/ui/country-dropdown';
import CurrencySelect from '@/components/ui/currency-select';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';

import partners from '@/routes/partners';
import { Head, useForm } from '@inertiajs/react';

import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

import { type BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Add new Partners',
        href: partners.create().url,
    },
];

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        files: [] as File[],
        phone: '',
        currency: 'AUD',
        country: '',
        master_category_id: '',
        partner_type_id: '',
        partner_name: '',
        service_workflow: '',
        business_registration_number: '',
        commission_report: false,

        street: '',
        city: '',
        state: '',
        zip: '',
        email: '',
        fax: '',
        website: '',

        partner_branch_id: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();

        post(partners.store().url, {
            preserveScroll: true,
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add new partners" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <h1>Add Partner</h1>

                <form onSubmit={submit} className="space-y-6">
                    {/* Profile Pic */}
                    <div>
                        <Label>Profile Picture</Label>
                        <Dropzone
                            onChange={(files) => setData('files', files)}
                        />
                        {errors.files && (
                            <p className="text-sm text-red-600">
                                {errors.files}
                            </p>
                        )}
                    </div>

                    <Separator />

                    {/* FIRST ROW */}
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="master_category_id">
                                Master Category
                            </Label>
                            <Input
                                id="master_category_id"
                                value={data.master_category_id}
                                onChange={(e) =>
                                    setData(
                                        'master_category_id',
                                        e.target.value,
                                    )
                                }
                            />
                            {errors.master_category_id && (
                                <p className="text-sm text-red-600">
                                    {errors.master_category_id}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label htmlFor="partner_type_id">
                                Partner Type
                            </Label>
                            <Input
                                id="partner_type_id"
                                value={data.partner_type_id}
                                onChange={(e) =>
                                    setData('partner_type_id', e.target.value)
                                }
                            />
                        </div>

                        <div>
                            <Label htmlFor="partner_name">Partner Name</Label>
                            <Input
                                id="partner_name"
                                value={data.partner_name}
                                onChange={(e) =>
                                    setData('partner_name', e.target.value)
                                }
                            />
                        </div>
                    </div>

                    {/* SECOND ROW */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="service_workflow">
                                Service Workflow
                            </Label>
                            <Input
                                id="service_workflow"
                                value={data.service_workflow}
                                onChange={(e) =>
                                    setData('service_workflow', e.target.value)
                                }
                            />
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
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Bussiness Registration Number</Label>
                            <Input
                                value={data.business_registration_number}
                                onChange={(e) =>
                                    setData(
                                        'business_registration_number',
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
                            <span className="text-sm text-gray-600">
                                Show this on commission Invoice Report.
                            </span>
                        </div>
                    </div>

                    <Separator />

                    {/* ADDRESS */}
                    <div className="grid grid-cols-3 gap-4">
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

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="zip">ZIP Code</Label>
                            <Input
                                id="zip"
                                value={data.zip}
                                onChange={(e) => setData('zip', e.target.value)}
                            />
                        </div>

                        <div>
                            <CountryDropdown
                                value={data.country}
                                onChange={(val) => setData('country', val)}
                            />
                        </div>
                    </div>

                    {/* CONTACT */}
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="phone">Phone</Label>
                            <PhoneInput
                                country={'au'}
                                value={data.phone}
                                onChange={(val) => setData('phone', val)}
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

                    <Separator />

                    <div>
                        <Label htmlFor="partner_branch_id">
                            Partner Branch
                        </Label>
                        <Input
                            id="partner_branch_id"
                            value={data.partner_branch_id}
                            onChange={(e) =>
                                setData('partner_branch_id', e.target.value)
                            }
                        />
                    </div>

                    {/* SUBMIT */}
                    <Button type="submit" disabled={processing}>
                        Save
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
