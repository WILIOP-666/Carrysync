import { useState } from 'react';
import Dropzone from '@/components/Dropzone';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import partners from '@/routes/partners';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Add new Partners',
        href: partners.create().url,
    },
];

export default function Create() {

    const [files, setFiles] = useState<File[]>([]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add new partners" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <h1>Add Partner</h1>

                <div>
                    <form action="">
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                 <Label htmlFor="url">
                                   Profile Picture
                                </Label>
                                <Dropzone onChange={setFiles} />
                            </div>
                        </div>

                        <Separator className="my-6 bg-gray-300" />

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="master_category_id">
                                    Master Category
                                </Label>
                                <Input
                                    id="master_category_id"
                                    name="master_category_id"
                                    type="text"
                                    placeholder="Master Category"
                                ></Input>
                            </div>
                            <div>
                                <Label htmlFor="partner_type_id">
                                    Partner Type
                                </Label>
                                <Input
                                    id="partner_type_id"
                                    name="partner_type_id"
                                    type="text"
                                    placeholder="Partner Type"
                                ></Input>
                            </div>
                            <div>
                                <Label htmlFor="partner_name">
                                    Partner Name
                                </Label>
                                <Input
                                    id="partner_name"
                                    name="partner_name"
                                    type="text"
                                    placeholder="Partner Name"
                                ></Input>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="service_workflow">
                                    Service Workflow
                                </Label>
                                <Input
                                    id="service_workflow"
                                    name="service_workflow"
                                    type="text"
                                ></Input>
                            </div>
                            <div>
                                <Label htmlFor="currency">Currency</Label>
                                <Input
                                    id="currency"
                                    name="currency"
                                    type="text"
                                    placeholder="Currency"
                                ></Input>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="business_registration_number">
                                    Bussiness Registration Number
                                </Label>
                                <Input
                                    id="business_registration_number"
                                    name="business_registration_number"
                                    type="text"
                                    placeholder="Bussiness Registration Number"
                                />
                            </div>
                            <div>
                                <Label htmlFor="business_registration_number">
                                    Bussiness Registration Number
                                </Label>
                                <Input
                                    id="business_registration_number"
                                    name="business_registration_number"
                                    type="text"
                                    placeholder="Bussiness Registration Number"
                                />
                            </div>
                        </div>

                        <Separator className="my-6 bg-gray-300" />

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="street">Street</Label>
                                <Input
                                    id="street"
                                    name="street"
                                    type="text"
                                    placeholder="Street"
                                ></Input>
                            </div>
                            <div>
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    name="city"
                                    type="text"
                                    placeholder="City"
                                ></Input>
                            </div>
                            <div>
                                <Label htmlFor="state">State</Label>
                                <Input
                                    id="state"
                                    name="state"
                                    type="text"
                                    placeholder="State"
                                ></Input>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="zip">ZIP Code</Label>
                                <Input
                                    id="zip"
                                    name="zip"
                                    type="text"
                                    placeholder="ZIP Code"
                                ></Input>
                            </div>
                            <div>
                                <Label htmlFor="country">Country</Label>
                                <Input
                                    id="country"
                                    name="country"
                                    type="text"
                                    placeholder="Country"
                                ></Input>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="text"
                                    placeholder="Phone"
                                />
                            </div>
                            <div>
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="Email"
                                />
                            </div>
                            <div>
                                <Label htmlFor="fax">Fax</Label>
                                <Input
                                    id="fax"
                                    name="fax"
                                    type="text"
                                    placeholder="Fax"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label htmlFor="website">Website</Label>
                                <Input
                                    id="website"
                                    name="website"
                                    type="text"
                                    placeholder="Website"
                                ></Input>
                            </div>
                        </div>

                        <Separator className="my-6 bg-gray-300" />

                        <div>
                            <Label htmlFor="partner_branch_id">
                                Partner Branch
                            </Label>
                            <Input
                                id="partner_branch_id"
                                name="partner_branch_id"
                                type="text"
                                placeholder="Partner Branch"
                            ></Input>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
