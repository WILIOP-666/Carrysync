import { IconAssets } from '@/components/icon-assets';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useForm } from '@inertiajs/react';
import { Briefcase, Calendar, DollarSign } from 'lucide-react';
import { FormEventHandler, useEffect, useRef } from 'react';

const today = () => new Date().toISOString().split('T')[0];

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
    partner_id: number;
}

interface Client {
    id: number;
    name: string;
}

interface AddApplicationModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    workflows: Workflow[];
    partners: Partner[];
    products: Product[];
    clients: Client[];
    clientId?: number; // Optional: pre-fill when coming from client detail page
}

export default function AddApplicationModal({
    open,
    onOpenChange,
    workflows,
    partners,
    products,
    clients,
    clientId,
}: AddApplicationModalProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        application_name: '',
        workflow_id: '',
        partner_id: '',
        product_id: '',
        client_id: clientId ? String(clientId) : '',
        sales_forecast: '',
        status: 'in_progress',
        started_date: today(),
    });

    const drawerRef = useRef<HTMLDivElement>(null);
    const selectedProduct = products.find(
        (product) => String(product.id) === data.product_id,
    );
    const derivedPartnerId = selectedProduct
        ? String(selectedProduct.partner_id)
        : '';
    const selectedPartner = partners.find(
        (partner) => String(partner.id) === derivedPartnerId,
    );

    // Update client_id when clientId prop changes
    useEffect(() => {
        if (clientId) {
            setData('client_id', String(clientId));
        }
    }, [clientId, setData]);

    useEffect(() => {
        if (data.partner_id !== derivedPartnerId) {
            setData('partner_id', derivedPartnerId);
        }
    }, [data.partner_id, derivedPartnerId, setData]);

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && open) handleClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    useEffect(() => {
        const product = products.find((p) => String(p.id) === data.product_id);

        if (product) {
            const partner = partners.find((p) => p.id === product.partner_id);

            if (partner) {
                setData('application_name', `${product.name}`);
            }
        }
    }, [data.product_id]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();

        post('/client-applications', {
            onSuccess: () => {
                reset();
                setData('started_date', today());
                onOpenChange(false);
            },
        });
    };

    const handleClose = () => {
        reset();
        setData('started_date', today());
        onOpenChange(false);
    };

    const dateInputRef = useRef<HTMLInputElement>(null);

    return (
        <>
            {/* ---------- Backdrop ---------- */}
            <div
                className={`fixed inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${
                    open
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                }`}
                onClick={handleClose}
            />

            {/* ---------- Drawer ---------- */}
            <div
                ref={drawerRef}
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-160 transform flex-col rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl transition-transform duration-300 ease-in-out ${
                    open ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                }`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <div className="flex items-center gap-2.5">
                            <Briefcase className="h-4 w-4 text-crm-primary-normal" />
                            <h2 className="text-sm font-semibold text-crm-grey-h1">
                                Add New Application
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                            aria-label="Close"
                        >
                            <IconAssets name="close-outline" />
                        </button>
                    </div>

                    {/* Body */}
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-1 flex-col overflow-hidden"
                    >
                        <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-5">
                            {/* Client Selection */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Client{' '}
                                    <span className="text-crm-danger-400">
                                        *
                                    </span>
                                </label>
                                <Select
                                    value={data.client_id}
                                    onValueChange={(value) =>
                                        setData('client_id', value)
                                    }
                                    disabled={!!clientId}
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20">
                                        <SelectValue placeholder="Select client" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {clients.map((client) => (
                                            <SelectItem
                                                key={client.id}
                                                value={String(client.id)}
                                            >
                                                {client.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.client_id && (
                                    <p className="text-sm text-crm-danger-400">
                                        {errors.client_id}
                                    </p>
                                )}
                            </div>

                            {/* Product Selection */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Product{' '}
                                    <span className="text-crm-danger-400">
                                        *
                                    </span>
                                </label>
                                <Select
                                    value={data.product_id}
                                    onValueChange={(value) =>
                                        setData('product_id', value)
                                    }
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20">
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
                                    <p className="text-sm text-crm-danger-400">
                                        {errors.product_id}
                                    </p>
                                )}
                            </div>

                            {/* Partner Selection */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Partner{' '}
                                    <span className="text-crm-danger-400">
                                        *
                                    </span>
                                </label>
                                <Input
                                    value={selectedPartner?.name ?? ''}
                                    readOnly
                                    disabled
                                    placeholder={
                                        data.product_id
                                            ? 'Partner unavailable'
                                            : 'Select product first'
                                    }
                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 disabled:cursor-not-allowed disabled:opacity-100"
                                />
                                {errors.partner_id && (
                                    <p className="text-sm text-crm-danger-400">
                                        {errors.partner_id}
                                    </p>
                                )}
                            </div>

                            {/* Workflow Selection */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Workflow{' '}
                                    <span className="text-crm-danger-400">
                                        *
                                    </span>
                                </label>
                                <Select
                                    value={data.workflow_id}
                                    onValueChange={(value) =>
                                        setData('workflow_id', value)
                                    }
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20">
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
                                    <p className="text-sm text-crm-danger-400">
                                        {errors.workflow_id}
                                    </p>
                                )}
                            </div>

                            {/* Sales Forecast */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Sales Forecast (AUD)
                                </label>
                                <div className="relative">
                                    <DollarSign className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-crm-grey-h4" />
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
                                        className="border-crm-stroke-hard bg-crm-grey-light-input pl-10 text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                    />
                                </div>
                                {errors.sales_forecast && (
                                    <p className="text-sm text-crm-danger-400">
                                        {errors.sales_forecast}
                                    </p>
                                )}
                            </div>

                            {/* Status Selection */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Status{' '}
                                    <span className="text-crm-danger-400">
                                        *
                                    </span>
                                </label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) =>
                                        setData('status', value)
                                    }
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20">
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
                                    <p className="text-sm text-crm-danger-400">
                                        {errors.status}
                                    </p>
                                )}
                            </div>

                            {/* Started Date */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Started Date
                                </label>
                                <div className="flex flex-col gap-2">
                                    <div
                                        className="relative flex cursor-pointer flex-col"
                                        onClick={() => {
                                            dateInputRef.current?.showPicker(); // buka date picker dari mana aja diklik
                                        }}
                                    >
                                        <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-crm-grey-h4" />
                                        <Input
                                            ref={dateInputRef}
                                            id="started_date"
                                            type="date" 
                                            value={data.started_date}
                                            onChange={(e) =>
                                                setData(
                                                    'started_date',
                                                    e.target.value,
                                                )
                                            }
                                            className="cursor-pointer border-crm-stroke-hard bg-crm-grey-light-input pl-10 text-crm-grey-h1"
                                        />
                                    </div>

                                    <h1 className="text-sm text-crm-grey-h5">
                                        MM/DD/YYYY
                                    </h1>
                                </div>
                                {errors.started_date && (
                                    <p className="text-sm text-crm-danger-400">
                                        {errors.started_date}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={handleClose}
                                disabled={processing}
                                className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="default"
                                disabled={processing}
                            >
                                {processing ? 'Saving…' : 'Save Application'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
