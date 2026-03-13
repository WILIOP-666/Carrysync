import { useEffect, useState } from "react";
import { useForm } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Workflow { id: number; name: string; }
interface Partner  { id: number; name: string; }
interface Product  { id: number; name: string; }
interface OfficeBranch { id: number; name: string; }

interface Props {
    isOpen: boolean;
    onClose: () => void;
    clientId: number;
    workflows: Workflow[];
    partners: Partner[];
    products: Product[];
    officeBranches: OfficeBranch[];
}

export default function AddServiceModal({ isOpen, onClose, clientId, workflows, partners, products, officeBranches }: Props) {
    const { data, setData, post, processing, reset } = useForm({
        workflow_id:         '',
        partner_id:          '',
        product_id:          '',
        office_branch_id:     '',
        status:              'In Draft',
        expected_start_date: '',
        expected_win_date:   '',
        comment:             '',
    });

    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (isOpen) { reset(); setFormErrors({}); }
    }, [isOpen]);

    const validate = () => {
        const errors: Record<string, string> = {};
        if (!data.workflow_id)         errors.workflow_id         = 'Workflow is required.';
        if (!data.partner_id)          errors.partner_id          = 'Partner is required.';
        if (!data.product_id)          errors.product_id          = 'Product is required.';
        if (!data.office_branch_id)    errors.office_branch_id    = 'Branch is required.';
        if (!data.expected_start_date) errors.expected_start_date = 'Expected Start Date is required.';
        if (!data.expected_win_date)   errors.expected_win_date   = 'Expected Win Date is required.';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;
        post(`/clients/${clientId}/interested-services`, {
            onSuccess: () => { reset(); onClose(); },
        });
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${
                    isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                }`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-160 transform flex-col rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl transition-transform duration-300 ease-in-out ${
                    isOpen ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                }`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <div className="flex items-center gap-2.5">
                            <IconAssets name="Services" />
                            <h2 className="text-sm font-semibold text-crm-grey-h1">
                                Add Interested Services
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                            aria-label="Close"
                        >
                            <IconAssets name="close-outline" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-5">

                        {/* 1. Select Workflow */}
                        <div className="grid gap-2">
                            <Label className="after:content-['*'] after:ml-0.5 after:text-red-500">
                                Select Workflow
                            </Label>
                            <Select
                                value={data.workflow_id}
                                onValueChange={(val) => { setData('workflow_id', val); setFormErrors(e => ({ ...e, workflow_id: '' })); }}
                            >
                                <SelectTrigger className={formErrors.workflow_id ? 'border-red-400 focus:ring-red-300' : ''}>
                                    <SelectValue placeholder="Please select a workflow" />
                                </SelectTrigger>
                                <SelectContent>
                                    {(workflows || []).map((w) => (
                                        <SelectItem key={w.id} value={String(w.id)}>{w.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {formErrors.workflow_id && <p className="text-xs text-red-500">{formErrors.workflow_id}</p>}
                        </div>

                        {/* 2. Select Partner */}
                        <div className="grid gap-2">
                            <Label className="after:content-['*'] after:ml-0.5 after:text-red-500">Select Partner</Label>
                            <Select
                                value={data.partner_id}
                                onValueChange={(val) => { setData('partner_id', val); setFormErrors(e => ({ ...e, partner_id: '' })); }}
                            >
                                <SelectTrigger className={formErrors.partner_id ? 'border-red-400 focus:ring-red-300' : ''}>
                                    <SelectValue placeholder="Please select a partner" />
                                </SelectTrigger>
                                <SelectContent>
                                    {(partners || []).map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {formErrors.partner_id && <p className="text-xs text-red-500">{formErrors.partner_id}</p>}
                        </div>

                        {/* 3. Select Product */}
                        <div className="grid gap-2">
                            <Label className="after:content-['*'] after:ml-0.5 after:text-red-500">Select Product</Label>
                            <Select
                                value={data.product_id}
                                onValueChange={(val) => { setData('product_id', val); setFormErrors(e => ({ ...e, product_id: '' })); }}
                            >
                                <SelectTrigger className={formErrors.product_id ? 'border-red-400 focus:ring-red-300' : ''}>
                                    <SelectValue placeholder="Please select a product" />
                                </SelectTrigger>
                                <SelectContent>
                                    {(products || []).map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {formErrors.product_id && <p className="text-xs text-red-500">{formErrors.product_id}</p>}
                        </div>

                        {/* 4. Select Branch */}
                        <div className="grid gap-2">
                            <Label className="after:content-['*'] after:ml-0.5 after:text-red-500">Select Branch</Label>
                            <Select
                                value={data.office_branch_id}
                                onValueChange={(val) => { setData('office_branch_id', val); setFormErrors(ex => ({ ...ex, office_branch_id: '' })); }}
                            >
                                <SelectTrigger className={formErrors.office_branch_id ? 'border-red-400 focus:ring-red-300' : ''}>
                                    <SelectValue placeholder="Please select a branch" />
                                </SelectTrigger>
                                <SelectContent>
                                    {(officeBranches || []).map((branch) => (
                                        <SelectItem key={branch.id} value={String(branch.id)}>{branch.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {formErrors.office_branch_id && <p className="text-xs text-red-500">{formErrors.office_branch_id}</p>}
                        </div>

                        {/* 5. Dates Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label className="after:content-['*'] after:ml-0.5 after:text-red-500">Expected Start Date</Label>
                                <Input
                                    type="date"
                                    value={data.expected_start_date}
                                    onChange={(e) => { setData('expected_start_date', e.target.value); setFormErrors(ex => ({ ...ex, expected_start_date: '' })); }}
                                    className={formErrors.expected_start_date ? 'border-red-400 focus-visible:ring-red-300' : ''}
                                />
                                {formErrors.expected_start_date
                                    ? <p className="text-xs text-red-500">{formErrors.expected_start_date}</p>
                                    : <p className="text-[11px] text-muted-foreground">Date must be in MM-DD-YYYY format.</p>}
                            </div>
                            <div className="grid gap-2">
                                <Label className="after:content-['*'] after:ml-0.5 after:text-red-500">Expected Win Date</Label>
                                <Input
                                    type="date"
                                    value={data.expected_win_date}
                                    onChange={(e) => { setData('expected_win_date', e.target.value); setFormErrors(ex => ({ ...ex, expected_win_date: '' })); }}
                                    className={formErrors.expected_win_date ? 'border-red-400 focus-visible:ring-red-300' : ''}
                                />
                                {formErrors.expected_win_date
                                    ? <p className="text-xs text-red-500">{formErrors.expected_win_date}</p>
                                    : <p className="text-[11px] text-muted-foreground">Date must be in MM-DD-YYYY format.</p>}
                            </div>
                        </div>

                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onClose}
                            disabled={processing}
                            className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="default"
                            onClick={handleSave}
                            disabled={
                                processing ||
                                !data.workflow_id ||
                                !data.partner_id ||
                                !data.product_id ||
                                !data.office_branch_id ||
                                !data.expected_start_date ||
                                !data.expected_win_date
                            }
                        >
                            {processing ? 'Saving…' : 'Save'}
                        </Button>
                    </div>

                </div>
            </div>
        </>
    );
}