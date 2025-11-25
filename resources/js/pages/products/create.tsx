import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';

import partners from '@/routes/partners';
import { Head, useForm } from '@inertiajs/react';

import { type BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';


const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Add new Partners',
        href: partners.create().url,
    },
];

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        product_name: '',
        sync: false,
        partner_id: '',
        revenue_type: '',
        duration: '',
        intake_month: '',
        description: '',
        notes: '',
        product_type: '',
        enrolled: '',
        in_progress: '',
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

                    {/* FIRST ROW */}
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="product_name">
                                Product Name
                            </Label>
                            <Input
                                id="product_name"
                                value={data.product_name}
                                onChange={(e) =>
                                    setData(
                                        'product_name',
                                        e.target.value,
                                    )
                                }
                            />
                            {errors.product_name && (
                                <p className="text-sm text-red-600">
                                    {errors.product_name}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label htmlFor="sync">
                                Sync
                            </Label>
                            <Switch
                                id="sync"
                                checked={data.sync}
                                onCheckedChange={(val) =>
                                    setData('sync', val)
                                }
                            />
                        </div>

                        <div>
                            <Label htmlFor="partner_id">Partner</Label>
                            <Input
                                id="partner_id"
                                value={data.partner_id}
                                onChange={(e) =>
                                    setData('partner_id', e.target.value)
                                }
                            />
                        </div>
                    </div>

                    {/* SECOND ROW */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="revenue_type">
                                Revenue Type
                            </Label>
                            <Input
                                id="revenue_type"
                                value={data.revenue_type}
                                onChange={(e) =>
                                    setData('revenue_type', e.target.value)
                                }
                            />
                        </div>
                    </div>

                    {/* THIRD ROW */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Duration</Label>
                            <Input
                                value={data.duration}
                                onChange={(e) =>
                                    setData(
                                        'duration',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>
                    </div>

                    <Separator />

                    {/* ADDRESS */}
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="intake_month">Intake Month</Label>
                            <Input
                                id="intake_month"
                                value={data.intake_month}
                                onChange={(e) =>
                                    setData('intake_month', e.target.value)
                                }
                            />
                        </div>

                        <div>
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                            />
                        </div>

                        <div>
                            <Label htmlFor="notes">Notes</Label>
                            <Input
                                id="notes"
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="product_type">Product Type </Label>
                            <Input
                                id="product_type"
                                value={data.product_type}
                                onChange={(e) => setData('product_type', e.target.value)}
                            />
                        </div>
                    </div>

                    {/* CONTACT */}
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="enrolled">Enrolled</Label>
                            <Input
                                id="enrolled"
                                type="enrolled"
                                value={data.enrolled}
                                onChange={(e) =>
                                    setData('enrolled', e.target.value)
                                }
                            />
                        </div>

                        <div>
                            <Label htmlFor="in_progress">In Progress</Label>
                            <Input
                                id="in_progress"
                                value={data.in_progress}
                                onChange={(e) => setData('in_progress', e.target.value)}
                            />
                        </div>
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
