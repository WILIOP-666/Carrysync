import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { IconAssets } from '@/components/icon-assets';
import { PhoneNumberInput } from '@/components/common/PhoneNumberInput';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';
import { Mail, User } from 'lucide-react';

interface Assignee {
    id: number;
    name: string;
    email: string;
}

interface Branch {
    id: number;
    name: string;
}

interface AddProspectModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    assignees?: Assignee[];
    branches?: Branch[];
}



export default function AddProspectModal({
    open,
    onOpenChange,
    assignees = [],
    branches = [],
}: AddProspectModalProps) {
    const [phoneClientError, setPhoneClientError] = useState<string | null>(null);
    const { data, setData, post, processing, errors, reset, transform } = useForm({
        name: '',
        email: '',
        phone: '',
        phoneCode: '+61',
        addedFrom: 'system',
        notes: '',
        clientId: '',
        clientPortal: 'deactivated',
        tags: '',
        assignee_id: '',
        office_branch_id: '',
        status: 'new',
        priority: 'medium',
        source: 'website',
    });


    const drawerRef = useRef<HTMLDivElement>(null);

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && open) handleClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);


    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();

        const digitsOnly = (data.phone || '').replace(/\s+/g, '');
        if (digitsOnly.length === 0) {
            setPhoneClientError(null);
            return;
        }
        if (digitsOnly.length < 6) {
            setPhoneClientError('Phone number is too short.');
            return;
        }
        if (digitsOnly.length > 20) {
            setPhoneClientError('Phone number is too long (max 20 characters).');
            return;
        }

        setPhoneClientError(null);
        const fullPhone = `${data.phoneCode} ${digitsOnly}`;
        transform((formData) => ({
            ...formData,
            phone: fullPhone,
        }));

        post('/clients', {
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
            onError: (errors) => {
                console.error('Form errors:', errors);
            },
            onFinish: () => {
                transform((formData) => formData);
            },
        });
    };

    const handleClose = () => {
        reset();
        onOpenChange(false);
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${
                    open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                }`}
                onClick={handleClose}
            />

            {/* Drawer */}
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
                            <User className="h-4 w-4 text-crm-primary-normal" />
                            <h2 className="text-sm font-semibold text-crm-grey-h1">
                                Add New Prospect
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

                            {/* ── Personal Information ─────────────────────── */}
                            <div className="pb-1">
                                <p className="text-xs font-semibold uppercase tracking-wide text-crm-grey-h4">
                                    Personal Information
                                </p>
                            </div>

                            {/* Full Name */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Full Name <span className="text-crm-danger-400">*</span>
                                </label>
                                <div className="relative">
                                    <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-crm-grey-h4" />
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="Enter full name"
                                        className="border-crm-stroke-hard bg-crm-grey-light-input pl-10 text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        required
                                    />
                                </div>
                                {errors.name && (
                                    <p className="text-sm text-crm-danger-400">{errors.name}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Email Address <span className="text-crm-danger-400">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-crm-grey-h4" />
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="email@example.com"
                                        className="border-crm-stroke-hard bg-crm-grey-light-input pl-10 text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                        required
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-sm text-crm-danger-400">{errors.email}</p>
                                )}
                            </div>

                            {/* Phone Number */}
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="phone"
                                    className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2"
                                >
                                    Phone Number <span className="text-crm-danger-400">*</span>
                                </label>
                                <PhoneNumberInput
                                    id="phone"
                                    phoneCode={data.phoneCode}
                                    phone={data.phone}
                                    onPhoneCodeChange={(val) => setData('phoneCode', val)}
                                    onPhoneChange={(val) => {
                                        setPhoneClientError(null);
                                        // strip leading country code if pasted in number field
                                        const cleaned = val.replace(/^(\+\d{1,4})\s*/, '');
                                        setData('phone', cleaned);
                                    }}
                                    placeholder="Enter phone number"
                                    required
                                    error={errors.phone || phoneClientError || undefined}
                                />
                            </div>

                            {/* Lead Source */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Lead Source
                                </label>
                                <Select
                                    value={data.addedFrom}
                                    onValueChange={(value) => setData('addedFrom', value)}
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20 placeholder:text-crm-grey-h5">
                                        <SelectValue placeholder="Select source" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="system">System</SelectItem>
                                        <SelectItem value="manual">Manual Entry</SelectItem>
                                        <SelectItem value="import">Import</SelectItem>
                                        <SelectItem value="website">Website</SelectItem>
                                        <SelectItem value="referral">Referral</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Notes */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Notes
                                </label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Add any additional notes about this prospect..."
                                    className="min-h-[80px] border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                />
                            </div>

                            {/* ── Identification ───────────────────────────── */}
                            <div className="border-t border-crm-stroke-light pt-4 pb-1">
                                <p className="text-xs font-semibold uppercase tracking-wide text-crm-grey-h4">
                                    Identification
                                </p>
                            </div>

                            {/* Client ID */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Client ID
                                </label>
                                <Input
                                    id="clientId"
                                    value={data.clientId}
                                    onChange={(e) => setData('clientId', e.target.value)}
                                    placeholder="Enter client ID (optional)"
                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                />
                                <p className="text-xs text-crm-grey-h4">
                                    Internal ID will be auto-generated
                                </p>
                            </div>

                            {/* Client Portal Access */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Client Portal Access
                                </label>
                                <Select
                                    value={data.clientPortal}
                                    onValueChange={(value) => setData('clientPortal', value)}
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20 placeholder:text-crm-grey-h5">
                                        <SelectValue placeholder="Select access" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="deactivated">Deactivated</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Tags */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Tags
                                </label>
                                <Input
                                    id="tags"
                                    value={data.tags}
                                    onChange={(e) => setData('tags', e.target.value)}
                                    placeholder="VIP, New Client, Priority (comma separated)"
                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                />
                            </div>

                            {/* ── Assignment & Settings ─────────────────────── */}
                            <div className="border-t border-crm-stroke-light pt-4 pb-1">
                                <p className="text-xs font-semibold uppercase tracking-wide text-crm-grey-h4">
                                    Assignment &amp; Settings
                                </p>
                            </div>

                            {/* Primary Assignee */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Primary Assignee <span className="text-crm-danger-400">*</span>
                                </label>
                                <Select
                                    value={data.assignee_id}
                                    onValueChange={(value) => setData('assignee_id', value)}
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20 placeholder:text-crm-grey-h5">
                                        <SelectValue placeholder="Select assignee" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {assignees.map((assignee) => (
                                            <SelectItem
                                                key={assignee.id}
                                                value={assignee.id.toString()}
                                            >
                                                {assignee.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.assignee_id && (
                                    <p className="text-sm text-crm-danger-400">{errors.assignee_id}</p>
                                )}
                            </div>

                            {/* Branch */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Branch
                                </label>
                                <Select
                                    value={data.office_branch_id}
                                    onValueChange={(value) => setData('office_branch_id', value)}
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20 placeholder:text-crm-grey-h5">
                                        <SelectValue placeholder="Select branch" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {branches.map((branch) => (
                                            <SelectItem
                                                key={branch.id}
                                                value={branch.id.toString()}
                                            >
                                                {branch.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.office_branch_id && (
                                    <p className="text-sm text-crm-danger-400">{errors.office_branch_id}</p>
                                )}
                            </div>

                            {/* Status */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Status
                                </label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20 placeholder:text-crm-grey-h5">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="new">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-blue-500" />
                                                New
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="in_progress">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                                In Progress
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="completed">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-indigo-500" />
                                                Completed
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="pending">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-amber-500" />
                                                Pending
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="at_halt">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-rose-500" />
                                                At Halt
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Priority */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                    Priority
                                </label>
                                <Select
                                    value={data.priority}
                                    onValueChange={(value) => setData('priority', value)}
                                >
                                    <SelectTrigger className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 focus:border-crm-primary-normal focus:ring-crm-primary-normal/20 placeholder:text-crm-grey-h5">
                                        <SelectValue placeholder="Select priority" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-slate-400" />
                                                Low
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="medium">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-amber-400" />
                                                Medium
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="high">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-orange-500" />
                                                High
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="urgent">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-rose-600" />
                                                Urgent
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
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
                                {processing ? 'Saving…' : 'Save Prospect'}
                            </Button>
                        </div>
                    </form>

                </div>
            </div>
        </>
    );
}
