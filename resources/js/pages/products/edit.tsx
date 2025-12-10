import RichTextEditor from '@/components/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import SelectPills from '@/components/ui/select-pills';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import products from '@/routes/products';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Expand, X } from 'lucide-react';
import { useMemo } from 'react';

interface Partner {
    partner_id: number;
    partner_name: string;
    partner_branches: Branch[];
}

interface Branch {
    partner_branch_id: number;
    branch_name: string;
    partner_id: number;
}

interface ProductType {
    product_type_id: number;
    type: string;
}

interface Product {
    product_id: number;
    name: string;
    partner_id: number;
    branch_ids: number[];
    product_type_id: number;
    revenue_type: string;
    duration: string;
    intake_months: string[];
    description: string;
    notes: string;
}

interface EditProductFormProps {
    hideHeader?: boolean;
    partners: Partner[];
    productType: ProductType[];
    product: Product;
}

interface FormData {
    name: string;
    partner_id: string;
    branch_ids: string[];
    product_type_id: string;
    revenue_type: string;
    duration: string;
    intake_months: string[];
    description: string;
    notes: string;
}

export default function Edit({
    hideHeader = false,
    partners = [],
    productType = [],
    product,
}: EditProductFormProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Edit Product',
            href: products.edit(product.product_id).url,
        },
    ];

    const { data, setData, put, processing, errors, reset, isDirty } =
        useForm<FormData>({
            name: product.name || '',
            partner_id: product.partner_id?.toString() || '',
            branch_ids: product.branch_ids?.map((id) => id.toString()) || [],
            product_type_id: product.product_type_id?.toString() || '',
            revenue_type: product.revenue_type || 'commision_from_partner',
            duration: product.duration || '',
            intake_months: product.intake_months || [],
            description: product.description || '',
            notes: product.notes || '',
        });

    const intakeMonthOptions = [
        { value: 'january', label: 'January' },
        { value: 'february', label: 'February' },
        { value: 'march', label: 'March' },
        { value: 'april', label: 'April' },
        { value: 'may', label: 'May' },
        { value: 'june', label: 'June' },
        { value: 'july', label: 'July' },
        { value: 'august', label: 'August' },
        { value: 'september', label: 'September' },
        { value: 'october', label: 'October' },
        { value: 'november', label: 'November' },
        { value: 'december', label: 'December' },
    ];

    // Use useMemo to compute available branches and branch options
    const { availableBranches, branchOptions } = useMemo(() => {
        const branches = data.partner_id
            ? partners.find(
                  (p) => p?.partner_id?.toString() === data.partner_id,
              )?.partner_branches || []
            : [];

        const options = branches
            .map((branch) => ({
                value: branch?.partner_branch_id?.toString() || '',
                label: branch?.branch_name || '',
            }))
            .filter((option) => option.value);

        return { availableBranches: branches, branchOptions: options };
    }, [data.partner_id, partners]);

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const { name, value } = e.target;
        setData(name as keyof FormData, value as never);
    };

    const handleSelectChange = (name: string, value: string) => {
        // If partner changes, reset branches selection
        if (name === 'partner_id') {
            setData({
                ...data,
                partner_id: value,
                branch_ids: [],
            });
        } else if (name === 'product_type_id') {
            setData('product_type_id', value);
        } else {
            setData(name as keyof FormData, value as never);
        }
    };

    const handleRevenueTypeChange = (value: string) => {
        setData('revenue_type', value as never);
    };

    const handleCancel = () => {
        reset();
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();

        put(products.update(product.product_id).url, {
            preserveScroll: true,
            onSuccess: () => {
                console.log('Product updated successfully!');
            },
            onError: (errors) => {
                console.error('Validation errors:', errors);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Product - ${product.name}`} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <form onSubmit={handleUpdate}>
                    <div className="w-full rounded-lg bg-white shadow-sm">
                        {/* Header - conditionally rendered */}
                        {!hideHeader && (
                            <div className="border-design-stroke-light flex items-center justify-between border-b p-6">
                                <div className="flex items-center gap-2">
                                    <h1 className="text-design-text-dark text-sm font-medium">
                                        Edit Product
                                    </h1>
                                </div>
                                <div className="flex items-center gap-4">
                                    <button
                                        type="button"
                                        className="text-design-text-muted hover:text-design-text-dark transition-colors"
                                    >
                                        <Expand className="h-6 w-6" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        className="text-design-text-muted hover:text-design-text-dark transition-colors"
                                    >
                                        <X className="h-6 w-6" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Content */}
                        <div
                            className={cn(
                                'space-y-6',
                                hideHeader ? 'p-6' : 'p-6',
                            )}
                        >
                            {/* Primary Information Section */}
                            <section className="space-y-5">
                                <h2 className="text-design-text-dark text-sm font-medium">
                                    Primary Information
                                </h2>

                                {/* First Row - Name, Partner, Branches */}
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {/* Name Field */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="name"
                                            className="text-design-text-soft text-xs font-medium"
                                        >
                                            Name *
                                        </Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            placeholder="Enter Product Name"
                                            value={data.name}
                                            onChange={handleInputChange}
                                            className={cn(
                                                'border-design-stroke-hard h-10 rounded-lg border bg-white',
                                                'text-design-text-soft placeholder:text-design-text-soft text-sm',
                                                'focus:border-transparent focus:ring-2 focus:ring-primary focus:ring-offset-0 focus:outline-none',
                                                errors.name && 'border-red-500',
                                            )}
                                        />
                                        {errors.name && (
                                            <p className="text-xs text-red-500">
                                                {errors.name}
                                            </p>
                                        )}
                                        <p className="text-design-text-muted text-xs">
                                            Enter a unique name for the product.
                                        </p>
                                    </div>

                                    {/* Partner Dropdown */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="partner_id"
                                            className="text-design-text-soft text-xs font-medium"
                                        >
                                            Partner *
                                        </Label>
                                        <Select
                                            value={data.partner_id}
                                            onValueChange={(value) =>
                                                handleSelectChange(
                                                    'partner_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                className={cn(
                                                    'border-design-stroke-hard h-10 rounded-lg border bg-white',
                                                    'text-design-text-soft text-sm',
                                                    errors.partner_id &&
                                                        'border-red-500',
                                                )}
                                            >
                                                <SelectValue placeholder="Select a Partner" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {partners &&
                                                partners.length > 0 ? (
                                                    partners
                                                        .filter(
                                                            (partner) =>
                                                                partner?.partner_id,
                                                        )
                                                        .map((partner) => (
                                                            <SelectItem
                                                                key={
                                                                    partner.partner_id
                                                                }
                                                                value={partner.partner_id.toString()}
                                                            >
                                                                {
                                                                    partner.partner_name
                                                                }
                                                            </SelectItem>
                                                        ))
                                                ) : (
                                                    <div className="px-2 py-1.5 text-sm text-gray-500">
                                                        No partners available
                                                    </div>
                                                )}
                                            </SelectContent>
                                        </Select>
                                        {errors.partner_id && (
                                            <p className="text-xs text-red-500">
                                                {errors.partner_id}
                                            </p>
                                        )}
                                        <p className="text-design-text-muted text-xs">
                                            Select the partner organization
                                            associated with this product.
                                        </p>
                                    </div>

                                    {/* Branches SelectPills */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="branch_ids"
                                            className="text-design-text-soft text-xs font-medium"
                                        >
                                            Branches *
                                        </Label>
                                        {!data.partner_id ? (
                                            <div
                                                className={cn(
                                                    'border-design-stroke-hard flex h-10 items-center rounded-lg border bg-gray-50 px-3',
                                                    'text-design-text-muted text-sm',
                                                )}
                                            >
                                                Select a partner first
                                            </div>
                                        ) : (
                                            <SelectPills
                                                options={branchOptions}
                                                value={data.branch_ids}
                                                onChange={(val) =>
                                                    setData(
                                                        'branch_ids',
                                                        val as never,
                                                    )
                                                }
                                                placeholder="Search branches..."
                                            />
                                        )}
                                        {errors.branch_ids && (
                                            <p className="text-xs text-red-500">
                                                {errors.branch_ids}
                                            </p>
                                        )}
                                        <p className="text-design-text-muted text-xs">
                                            Choose which branches can offer this
                                            product.
                                        </p>
                                    </div>
                                </div>

                                {/* Second Row - Product Type and Revenue Type */}
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                    {/* Product Type */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="product_type_id"
                                            className="text-design-text-soft text-xs font-medium"
                                        >
                                            Product Type *
                                        </Label>
                                        <Select
                                            value={data.product_type_id}
                                            onValueChange={(value) =>
                                                handleSelectChange(
                                                    'product_type_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                className={cn(
                                                    'border-design-stroke-hard h-10 rounded-lg border bg-white',
                                                    'text-design-text-soft text-sm',
                                                    errors.product_type_id &&
                                                        'border-red-500',
                                                )}
                                            >
                                                <SelectValue placeholder="Select Product Type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {productType &&
                                                productType.length > 0 ? (
                                                    productType.map((type) => (
                                                        <SelectItem
                                                            key={
                                                                type.product_type_id
                                                            }
                                                            value={type.product_type_id.toString()}
                                                        >
                                                            {type.type}
                                                        </SelectItem>
                                                    ))
                                                ) : (
                                                    <div className="px-2 py-1.5 text-sm text-gray-500">
                                                        No product types
                                                        available
                                                    </div>
                                                )}
                                            </SelectContent>
                                        </Select>
                                        {errors.product_type_id && (
                                            <p className="text-xs text-red-500">
                                                {errors.product_type_id}
                                            </p>
                                        )}
                                        <p className="text-design-text-muted text-xs">
                                            Select the category that best
                                            describes this product.
                                        </p>
                                    </div>

                                    {/* Revenue Type */}
                                    <div className="space-y-3">
                                        <Label className="text-design-text-soft text-xs font-medium">
                                            Revenue Type *
                                        </Label>
                                        <RadioGroup
                                            value={data.revenue_type}
                                            onValueChange={
                                                handleRevenueTypeChange
                                            }
                                            className="flex items-center gap-8"
                                        >
                                            <div className="flex items-center gap-3">
                                                <RadioGroupItem
                                                    value="commision_from_partner"
                                                    id="revenue-commision_from_partner"
                                                    className="border-design-stroke-hard h-4 w-4 border"
                                                />
                                                <Label
                                                    htmlFor="revenue-commision_from_partner"
                                                    className="text-design-text-soft cursor-pointer text-xs font-normal"
                                                >
                                                    Revenue From Client
                                                </Label>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <RadioGroupItem
                                                    value="commission"
                                                    id="revenue-commission"
                                                    className="border-design-stroke-hard h-4 w-4 border"
                                                />
                                                <Label
                                                    htmlFor="revenue-commission"
                                                    className="text-design-text-dark cursor-pointer text-xs font-normal"
                                                >
                                                    Commission From Partner
                                                </Label>
                                            </div>
                                        </RadioGroup>
                                        {errors.revenue_type && (
                                            <p className="text-xs text-red-500">
                                                {errors.revenue_type}
                                            </p>
                                        )}
                                        <p className="text-design-text-muted text-xs">
                                            Choose how revenue is generated for
                                            this product.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* Divider */}
                            <div className="bg-design-stroke-light h-px" />

                            {/* Product Information Section */}
                            <section className="space-y-5">
                                <h2 className="text-design-text-dark text-sm font-medium">
                                    Product Information
                                </h2>

                                {/* Duration and Intake Month */}
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                    {/* Duration */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="duration"
                                            className="text-design-text-soft text-xs font-medium"
                                        >
                                            Duration
                                        </Label>
                                        <Input
                                            id="duration"
                                            name="duration"
                                            placeholder="Enter Duration"
                                            value={data.duration}
                                            onChange={handleInputChange}
                                            className={cn(
                                                'border-design-stroke-hard h-10 rounded-lg border bg-white',
                                                'text-design-text-soft placeholder:text-design-text-soft text-sm',
                                                'focus:border-transparent focus:ring-2 focus:ring-primary focus:ring-offset-0 focus:outline-none',
                                            )}
                                        />
                                        <p className="text-design-text-muted text-xs">
                                            eg. 2 years 3 months 2 weeks.
                                        </p>
                                    </div>

                                    {/* Intake Month */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="intake_months"
                                            className="text-design-text-soft text-xs font-medium"
                                        >
                                            Intake Month
                                        </Label>
                                        <SelectPills
                                            options={intakeMonthOptions}
                                            value={data.intake_months}
                                            onChange={(val) =>
                                                setData(
                                                    'intake_months',
                                                    val as never,
                                                )
                                            }
                                            placeholder="Search intake months..."
                                        />
                                        <p className="text-design-text-muted text-xs">
                                            Select the months when new
                                            enrollments are accepted.
                                        </p>
                                    </div>
                                </div>

                                {/* Description and Notes */}
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                    {/* Description */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="description"
                                            className="text-design-text-soft text-xs font-medium"
                                        >
                                            Description
                                        </Label>
                                        <RichTextEditor
                                            key={product.product_id}
                                            value={data.description || ''}
                                            onChange={(value) =>
                                                setData(
                                                    'description',
                                                    value as never,
                                                )
                                            }
                                        />
                                        <p className="text-design-text-muted text-xs">
                                            Provide a detailed description of
                                            the product features and benefits.
                                        </p>
                                    </div>

                                    {/* Notes */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="notes"
                                            className="text-design-text-soft text-xs font-medium"
                                        >
                                            Notes
                                        </Label>
                                        <Textarea
                                            id="notes"
                                            name="notes"
                                            placeholder="Enter notes here..."
                                            value={data.notes}
                                            onChange={handleInputChange}
                                            className={cn(
                                                'border-design-stroke-hard min-h-32 rounded-lg border bg-white',
                                                'text-design-text-soft placeholder:text-design-text-soft text-sm',
                                                'focus:border-transparent focus:ring-2 focus:ring-primary focus:ring-offset-0 focus:outline-none',
                                            )}
                                        />
                                        <p className="text-design-text-muted text-xs">
                                            Add any internal notes or additional
                                            information for reference.
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Footer with Buttons */}
                        <div className="border-design-stroke-light flex justify-end gap-4 border-t bg-gray-50 p-6">
                            <Button
                                type="button"
                                onClick={handleCancel}
                                variant="outline"
                                disabled={processing}
                                className={cn(
                                    'h-10 rounded-lg px-4 text-xs font-medium',
                                    'border-design-stroke-hard text-design-blue border',
                                    'hover:bg-design-fill hover:text-design-blue',
                                    'transition-colors',
                                )}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing || !isDirty}
                                className={cn(
                                    'h-10 rounded-lg px-6 text-xs font-medium',
                                    'bg-primary text-white',
                                    'hover:bg-primary/90',
                                    'transition-colors',
                                    'disabled:cursor-not-allowed disabled:opacity-50',
                                )}
                            >
                                {processing ? 'Updating...' : 'Update'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
