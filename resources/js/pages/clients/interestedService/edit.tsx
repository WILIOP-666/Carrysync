import { useEffect, useState } from "react";
import { useForm, router, usePage } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

interface ServiceItem {
    id: number;
    workflow_id: number | null;
    partner_id:  number | null;
    product_id:  number | null;
    workflow:    string;
    partner:     string;
    product:     string;
    branch?:     string | null;
    office_branch_id: string | null;
    status:      string;
    expected_start_date: string | null;
    expected_win_date:   string | null;
    comment:     string | null;
    updated_at?: string;
    created_at?: string;
    added_by_name?: string;
    edited_by_name?: string;
}

interface Props {
    isOpen:      boolean;
    onClose:     () => void;
    serviceData: ServiceItem | null;
    clientId:    number;
    workflows:   Workflow[];
    partners:    Partner[];
    products:    Product[];
    officeBranches: OfficeBranch[];
}

const formatToDDMMYYYY = (dateStr: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
        // Fallback for strict YYYY-MM-DD strings
        const parts = dateStr.split('T')[0].split('-');
        if (parts.length === 3) return `${parts[2]} - ${parts[1]} - ${parts[0]}`;
        return dateStr;
    }
    return `${String(d.getDate()).padStart(2, '0')} - ${String(d.getMonth() + 1).padStart(2, '0')} - ${d.getFullYear()}`;
};

export default function EditServiceSheet({ isOpen, onClose, serviceData, clientId, workflows, partners, products, officeBranches }: Props) {
    const { props } = usePage();
    const auth: any = props.auth;
    const inputClass = "text-sm border-gray-300 focus-visible:ring-[#6363AE]";

    const getStatusColors = (status: string) => {
        switch (status) {
            case 'In Draft': return 'bg-blue-50 text-blue-600 border-blue-200';
            case 'Active': return 'bg-green-50 text-green-600 border-green-200';
            case 'On Hold': return 'bg-orange-50 text-orange-600 border-orange-200';
            case 'Cancelled': return 'bg-red-50 text-red-600 border-red-200';
            default: return 'bg-gray-50 text-gray-600 border-gray-200';
        }
    };

    const StatusOption = ({ status, label }: { status: string, label: string }) => (
        <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${
                status === 'In Draft' ? 'bg-blue-500' :
                status === 'Active' ? 'bg-green-500' :
                status === 'On Hold' ? 'bg-orange-500' :
                status === 'Cancelled' ? 'bg-red-500' : 'bg-gray-400'
            }`} />
            {label}
        </div>
    );

    const { data, setData, put, processing, reset } = useForm({
        workflow_id:         '',
        partner_id:          '',
        product_id:          '',
        office_branch_id:    '',
        status:              'In Draft',
        expected_start_date: '',
        expected_win_date:   '',
        comment:             '',
    });

    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (serviceData) {
            setData({
                workflow_id:         serviceData.workflow_id ? String(serviceData.workflow_id) : '',
                partner_id:          serviceData.partner_id  ? String(serviceData.partner_id)  : '',
                product_id:          serviceData.product_id  ? String(serviceData.product_id)  : '',
                office_branch_id:    serviceData.office_branch_id ? String(serviceData.office_branch_id) : '',
                status:              serviceData.status               ?? 'In Draft',
                expected_start_date: serviceData.expected_start_date  ?? '',
                expected_win_date:   serviceData.expected_win_date    ?? '',
                comment:             serviceData.comment              ?? '',
            });
            setFormErrors({});
        }
    }, [serviceData]);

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

    const handleUpdate = () => {
        if (!serviceData) return;
        if (!validate()) return;
        put(`/clients/${clientId}/interested-services/${serviceData.id}`, {
            onSuccess: () => { reset(); onClose(); },
        });
    };

    const handleDelete = () => {
        if (!serviceData) return;
        if (!confirm('Are you sure you want to delete this service?')) return;
        router.delete(`/clients/${clientId}/interested-services/${serviceData.id}`, {
            onSuccess: () => onClose(),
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
                <div className="flex h-full flex-col rounded-lg bg-white overflow-hidden">

                    {/* === 1. HEADER === */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4 shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center">
                               <IconAssets name="Services-bold" />
                            </div>
                            <div>
                                <h1 className="text-sm font-semibold text-gray-900">
                                    {serviceData?.product || 'Australia Education International'}
                                </h1>
                                <p className="text-xs text-gray-400 mt-0.5">Service ID: #SRV-2024-001</p>
                            </div>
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

                    {/* === 2. SCROLLABLE CONTENT === */}
                    <div className="flex-1 overflow-y-auto">

                        {/* META INFO */}
                        <div className="px-5 py-3 border-b border-gray-100 bg-white">
                            <div className="grid grid-cols-2 gap-y-2 text-xs">
                                <div className="text-gray-500 font-medium flex items-center">Added By</div>
                                <div className="flex items-center justify-end gap-2">
                                    <span className="text-gray-900 font-semibold">{serviceData?.added_by_name || "Unknown"}</span>
                                    <Avatar className="w-5 h-5">
                                        {/* You can use a deterministic seed based on user's name or their actual profile photo if they have one */}
                                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${serviceData?.added_by_name || "User"}`} alt="avatar" />
                                        <AvatarFallback className="text-[9px] uppercase">{serviceData?.added_by_name?.[0] || "U"}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="text-gray-500 font-medium flex items-center">Added On</div>
                                <div className="text-right text-gray-900 font-semibold">
                                    {serviceData?.created_at 
                                        ? formatToDDMMYYYY(serviceData.created_at)
                                        : '-'}
                                </div>

                                <div className="text-gray-500 font-medium flex items-center">Edited By</div>
                                <div className="flex items-center justify-end gap-2">
                                    <span className="text-gray-900 font-semibold">{serviceData?.edited_by_name || "Unknown"}</span>
                                    <Avatar className="w-5 h-5">
                                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${serviceData?.edited_by_name || "User"}`} alt="avatar" />
                                        <AvatarFallback className="text-[9px] uppercase">{serviceData?.edited_by_name?.[0] || "U"}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="text-gray-500 font-medium flex items-center">Edited On</div>
                                <div className="text-right text-gray-900 font-semibold">
                                    {serviceData?.updated_at 
                                        ? formatToDDMMYYYY(serviceData.updated_at)
                                        : '-'}
                                </div>

                                <div className="text-gray-500 font-medium flex items-center">Status</div>
                                <div className="text-right">
                                    <Badge variant="outline" className={`font-medium text-[10px] px-2.5 py-0.5 pointer-events-none ${getStatusColors(serviceData?.status || 'In Draft')}`}>
                                        {serviceData?.status || 'In Draft'}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {/* FORM INPUTS — compact, no scroll */}
                        <div className="px-5 py-3 space-y-3">

                            {/* Row 1: Status & Workflow */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <Label className="text-xs font-semibold text-gray-700">Status</Label>
                                    <Select value={data.status} onValueChange={(val) => setData('status', val)}>
                                        <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="In Draft"><StatusOption status="In Draft" label="In Draft" /></SelectItem>
                                            <SelectItem value="Active"><StatusOption status="Active" label="Active" /></SelectItem>
                                            <SelectItem value="On Hold"><StatusOption status="On Hold" label="On Hold" /></SelectItem>
                                            <SelectItem value="Cancelled"><StatusOption status="Cancelled" label="Cancelled" /></SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-1.5">
                                    <Label className="text-xs font-semibold text-gray-700">Workflow</Label>
                                    <Select value={data.workflow_id} onValueChange={(val) => { setData('workflow_id', val); setFormErrors(e => ({ ...e, workflow_id: '' })); }}>
                                        <SelectTrigger className={`${inputClass}${formErrors.workflow_id ? ' border-red-400' : ''}`}><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            {(workflows || []).map((w) => (
                                                <SelectItem key={w.id} value={String(w.id)}>{w.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {formErrors.workflow_id && <p className="text-xs text-red-500">{formErrors.workflow_id}</p>}
                                </div>
                            </div>

                            {/* Row 2: Partner & Branch */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <Label className="text-xs font-semibold text-gray-700">Partner</Label>
                                    <Select value={data.partner_id} onValueChange={(val) => { setData('partner_id', val); setFormErrors(e => ({ ...e, partner_id: '' })); }}>
                                        <SelectTrigger className={`${inputClass}${formErrors.partner_id ? ' border-red-400' : ''}`}><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            {(partners || []).map((p) => (
                                                <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {formErrors.partner_id && <p className="text-xs text-red-500">{formErrors.partner_id}</p>}
                                </div>
                                <div className="grid gap-1.5">
                                    <Label className="text-xs font-semibold text-gray-700 after:content-['*'] after:ml-0.5 after:text-red-500">Branch</Label>
                                    <Select value={data.office_branch_id} onValueChange={(val) => { setData('office_branch_id', val); setFormErrors(ex => ({ ...ex, office_branch_id: '' })); }}>
                                        <SelectTrigger className={`${inputClass}${formErrors.office_branch_id ? ' border-red-400' : ''}`}><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            {(officeBranches || []).map((branch) => (
                                                <SelectItem key={branch.id} value={String(branch.id)}>{branch.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {formErrors.office_branch_id && <p className="text-xs text-red-500">{formErrors.office_branch_id}</p>}
                                </div>
                            </div>

                            {/* Row 3: Product (full width) */}
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold text-gray-700">Product</Label>
                                <Select value={data.product_id} onValueChange={(val) => { setData('product_id', val); setFormErrors(e => ({ ...e, product_id: '' })); }}>
                                    <SelectTrigger className={`${inputClass}${formErrors.product_id ? ' border-red-400' : ''}`}><SelectValue placeholder="Select" /></SelectTrigger>
                                    <SelectContent>
                                        {(products || []).map((p) => (
                                            <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {formErrors.product_id && <p className="text-xs text-red-500">{formErrors.product_id}</p>}
                            </div>

                            {/* Row 4: Dates */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <Label className="text-xs font-semibold text-gray-700 after:content-['*'] after:ml-0.5 after:text-red-500">Expected Start Date</Label>
                                    <Input
                                        type="date"
                                        value={data.expected_start_date}
                                        onChange={(e) => { setData('expected_start_date', e.target.value); setFormErrors(ex => ({ ...ex, expected_start_date: '' })); }}
                                        className={`${inputClass} text-gray-500${formErrors.expected_start_date ? ' border-red-400' : ''}`}
                                    />
                                    {formErrors.expected_start_date
                                        ? <p className="text-xs text-red-500">{formErrors.expected_start_date}</p>
                                        : <p className="text-xs text-gray-500">Date format: DD MM YYYY.</p>}
                                </div>
                                <div className="grid gap-1.5">
                                    <Label className="text-xs font-semibold text-gray-700 after:content-['*'] after:ml-0.5 after:text-red-500">Expected Win Date</Label>
                                    <Input
                                        type="date"
                                        value={data.expected_win_date}
                                        onChange={(e) => { setData('expected_win_date', e.target.value); setFormErrors(ex => ({ ...ex, expected_win_date: '' })); }}
                                        className={`${inputClass} text-gray-500${formErrors.expected_win_date ? ' border-red-400' : ''}`}
                                    />
                                    {formErrors.expected_win_date
                                        ? <p className="text-xs text-red-500">{formErrors.expected_win_date}</p>
                                        : <p className="text-xs text-gray-500">Date format: DD MM YYYY.</p>}
                                </div>
                            </div>

                            {/* Row 5: Comment */}
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold text-gray-700">Comment</Label>
                                <Textarea
                                    value={data.comment}
                                    onChange={(e) => setData('comment', e.target.value)}
                                    className="min-h-[80px] resize-none text-sm border-gray-300 focus-visible:ring-[#6363AE]"
                                    placeholder="Enter comment here."
                                />
                                <p className="text-xs text-gray-500">Enter comment here.</p>
                            </div>

                        </div>
                    </div>

                    {/* === 3. FOOTER === */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 shrink-0 flex items-center justify-between">
                        <Button variant="outline" onClick={handleDelete} disabled={processing} className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 h-9">
                            <IconAssets name="delete" />
                            Delete Task
                        </Button>
                        <div className="flex gap-3">
                            <Button variant="outline" onClick={onClose} disabled={processing} className="h-9 text-gray-700">
                                Cancel
                            </Button>
                            <Button
                                onClick={handleUpdate}
                                disabled={
                                    processing ||
                                    !data.workflow_id ||
                                    !data.partner_id ||
                                    !data.product_id ||
                                    !data.office_branch_id ||
                                    !data.expected_start_date ||
                                    !data.expected_win_date
                                }
                                className="bg-[#6363AE] hover:bg-[#525296] text-white h-9 px-6"
                            >
                                {processing ? 'Updating…' : 'Update'}
                            </Button>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}