import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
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
import ClientApplications from '@/routes/client-applications';
import { useForm } from '@inertiajs/react';
import { Briefcase, Calendar, DollarSign, Save, X } from 'lucide-react';
import { FormEventHandler, useEffect } from 'react';

interface Workflow {
    id: number;
    name: string;
}

interface Partner {
    id: number;
    name: string;
}

interface Product {
    id: number;
    name: string;
}

interface Application {
    id: string;
    workflow_id?: number;
    partner_id?: number;
    product_id?: number;
    client_id?: number;
    sales_forecast?: string;
    status?: string;
    started_date?: string;
    raw_status?: string;
    raw_started_date?: string;
}

interface EditApplicationModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: Application | null;
    workflows: Workflow[];
    partners: Partner[];
    products: Product[];
}

export default function EditApplicationModal({
    open,
    onOpenChange,
    application,
    workflows,
    partners,
    products,
}: EditApplicationModalProps) {
    const { data, setData, put, processing, errors, reset } = useForm({
        workflow_id: '',
        partner_id: '',
        product_id: '',
        sales_forecast: '',
        status: 'in_progress',
        started_date: '',
    });

    // Populate form when application changes
    useEffect(() => {
        if (application) {
            setData({
                workflow_id: application.workflow_id?.toString() || '',
                partner_id: application.partner_id?.toString() || '',
                product_id: application.product_id?.toString() || '',
                sales_forecast: application.sales_forecast || '',
                status: application.raw_status || 'in_progress',
                started_date: application.raw_started_date || '',
            });
        }
    }, [application]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!application) return;

        put(`/client-applications/${application.id}`, {
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
        });
    };

    const handleClose = () => {
        reset();
        onOpenChange(false);
    };

    if (!application) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] w-[90vw] max-w-2xl gap-0 overflow-hidden rounded-2xl border-0 bg-white p-0 shadow-2xl">
                {/* Header */}
                <DialogHeader className="border-b border-gray-100 bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Briefcase className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-semibold text-white">
                                    Edit Application
                                </DialogTitle>
                                <p className="mt-0.5 text-sm text-indigo-100">
                                    Update application details
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleClose}
                            className="h-8 w-8 rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </DialogHeader>

                {/* Form Content */}
                <form onSubmit={handleSubmit}>
                    <div className="max-h-[calc(90vh-180px)] overflow-y-auto p-6">
                        <div className="space-y-5">
                            {/* Product Selection */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="product_id"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Application Name{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={data.product_id}
                                    onValueChange={(value) =>
                                        setData('product_id', value)
                                    }
                                >
                                    <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                        <SelectValue placeholder="Select product" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {products.map((product) => (
                                            <SelectItem
                                                key={product.id}
                                                value={String(product.id)}
                                            >
                                                {product.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.product_id && (
                                    <p className="text-sm text-red-500">
                                        {errors.product_id}
                                    </p>
                                )}
                            </div>

                            {/* Partner Selection */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="partner_id"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Partner{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={data.partner_id}
                                    onValueChange={(value) =>
                                        setData('partner_id', value)
                                    }
                                >
                                    <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                        <SelectValue placeholder="Select partner" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {partners.map((partner) => (
                                            <SelectItem
                                                key={partner.id}
                                                value={String(partner.id)}
                                            >
                                                {partner.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.partner_id && (
                                    <p className="text-sm text-red-500">
                                        {errors.partner_id}
                                    </p>
                                )}
                            </div>

                            {/* Workflow Selection */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="workflow_id"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Workflow{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={data.workflow_id}
                                    onValueChange={(value) =>
                                        setData('workflow_id', value)
                                    }
                                >
                                    <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                        <SelectValue placeholder="Select workflow" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {workflows.map((workflow) => (
                                            <SelectItem
                                                key={workflow.id}
                                                value={String(workflow.id)}
                                            >
                                                {workflow.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.workflow_id && (
                                    <p className="text-sm text-red-500">
                                        {errors.workflow_id}
                                    </p>
                                )}
                            </div>

                            {/* Sales Forecast */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="sales_forecast"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Sales Forecast (AUD)
                                </Label>
                                <div className="relative">
                                    <DollarSign className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <Input
                                        id="sales_forecast"
                                        type="number"
                                        min="0"
                                        value={data.sales_forecast}
                                        onChange={(e) =>
                                            setData(
                                                'sales_forecast',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Enter amount"
                                        className="h-12 rounded-lg border-gray-200 pl-10 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                                {errors.sales_forecast && (
                                    <p className="text-sm text-red-500">
                                        {errors.sales_forecast}
                                    </p>
                                )}
                            </div>

                            {/* Status Selection */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="status"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Status{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) =>
                                        setData('status', value)
                                    }
                                >
                                    <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="in_progress">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                                In Progress
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="at_halt">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-amber-500" />
                                                At Halt
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="discontinued">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-rose-500" />
                                                Discontinued
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="completed">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-blue-500" />
                                                Completed
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.status && (
                                    <p className="text-sm text-red-500">
                                        {errors.status}
                                    </p>
                                )}
                            </div>

                            {/* Started Date */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="started_date"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Started Date
                                </Label>
                                <div className="relative">
                                    <Calendar className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <Input
                                        id="started_date"
                                        type="date"
                                        value={data.started_date}
                                        onChange={(e) =>
                                            setData(
                                                'started_date',
                                                e.target.value,
                                            )
                                        }
                                        className="h-12 rounded-lg border-gray-200 pl-10 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                                {errors.started_date && (
                                    <p className="text-sm text-red-500">
                                        {errors.started_date}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                            <span>Required fields</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleClose}
                                className="h-10 rounded-lg border-gray-200 px-5 font-medium text-gray-700 hover:bg-gray-100"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-10 rounded-lg bg-indigo-600 px-5 font-medium shadow-sm hover:bg-indigo-700"
                            >
                                <Save className="mr-2 h-4 w-4" />
                                {processing
                                    ? 'Updating...'
                                    : 'Update Application'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
