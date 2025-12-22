import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import { Textarea } from '@/components/ui/textarea';
import {
    Briefcase,
    Building2,
    FileText,
    Mail,
    Phone,
    Plus,
    Save,
    Tag,
    User,
    Users,
    X,
} from 'lucide-react';

interface AddProspectModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function AddProspectModal({
    open,
    onOpenChange,
}: AddProspectModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button className="bg-indigo-600 shadow-sm hover:bg-indigo-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Prospect
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] w-[90vw] max-w-4xl gap-0 overflow-hidden rounded-2xl border-0 bg-white p-0 shadow-2xl">
                {/* Header */}
                <DialogHeader className="border-b border-gray-100 bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <User className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-semibold text-white">
                                    Add New Prospect
                                </DialogTitle>
                                <p className="mt-0.5 text-sm text-indigo-100">
                                    Fill in the details to create a new prospect
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onOpenChange(false)}
                            className="h-8 w-8 rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </DialogHeader>

                {/* Scrollable Form Content */}
                <div className="max-h-[calc(90vh-180px)] overflow-y-auto p-6">
                    <div className="space-y-8">
                        {/* Personal Information Section */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100">
                                    <User className="h-4 w-4 text-indigo-600" />
                                </div>
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900">
                                        Personal Information
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Basic contact details
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="name"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Full Name{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        <Input
                                            id="name"
                                            placeholder="Enter full name"
                                            className="h-12 rounded-lg border-gray-200 pl-10 focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="email"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Email Address{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="email@example.com"
                                            className="h-12 rounded-lg border-gray-200 pl-10 focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="phone"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Phone Number{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Phone className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        <Input
                                            id="phone"
                                            placeholder="+977 9746563063"
                                            className="h-12 rounded-lg border-gray-200 pl-10 focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="addedFrom"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Lead Source
                                    </Label>
                                    <Select>
                                        <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                            <SelectValue placeholder="Select source" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="system">
                                                System
                                            </SelectItem>
                                            <SelectItem value="manual">
                                                Manual Entry
                                            </SelectItem>
                                            <SelectItem value="import">
                                                Import
                                            </SelectItem>
                                            <SelectItem value="website">
                                                Website
                                            </SelectItem>
                                            <SelectItem value="referral">
                                                Referral
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="col-span-2 space-y-2">
                                    <Label
                                        htmlFor="notes"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Notes
                                    </Label>
                                    <Textarea
                                        id="notes"
                                        placeholder="Add any additional notes about this prospect..."
                                        className="min-h-[80px] rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>
                        </section>

                        <hr className="border-gray-100" />

                        {/* Identification Section */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100">
                                    <FileText className="h-4 w-4 text-purple-600" />
                                </div>
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900">
                                        Identification
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        IDs and portal access
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="internalId"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Internal ID
                                    </Label>
                                    <Input
                                        id="internalId"
                                        placeholder="Auto-generated"
                                        disabled
                                        className="h-12 rounded-lg border-gray-200 bg-gray-50 text-gray-500"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="clientId"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Client ID
                                    </Label>
                                    <div className="relative">
                                        <Building2 className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        <Input
                                            id="clientId"
                                            placeholder="Enter client ID"
                                            className="h-12 rounded-lg border-gray-200 pl-10 focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="clientPortal"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Client Portal Access
                                    </Label>
                                    <Select>
                                        <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-2 w-2 rounded-full bg-green-500" />
                                                    Active
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="deactivated">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-2 w-2 rounded-full bg-gray-400" />
                                                    Deactivated
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="tags"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Tags
                                    </Label>
                                    <div className="relative">
                                        <Tag className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        <Input
                                            id="tags"
                                            placeholder="Add tags (comma separated)"
                                            className="h-12 rounded-lg border-gray-200 pl-10 focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <hr className="border-gray-100" />

                        {/* Assignment Section */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100">
                                    <Users className="h-4 w-4 text-green-600" />
                                </div>
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900">
                                        Assignment
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Assign team members
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-5">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="assignee"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Primary Assignee{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <Select>
                                        <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                            <SelectValue placeholder="Select assignee" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="terry">
                                                Terry Torff
                                            </SelectItem>
                                            <SelectItem value="pave">
                                                Pave Westover
                                            </SelectItem>
                                            <SelectItem value="jaydon">
                                                Jaydon Mango
                                            </SelectItem>
                                            <SelectItem value="maria">
                                                Maria Donin
                                            </SelectItem>
                                            <SelectItem value="cheyenne">
                                                Cheyenne Workman
                                            </SelectItem>
                                            <SelectItem value="makenna">
                                                Makenna Vetrovs
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="followers"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Followers
                                    </Label>
                                    <Select>
                                        <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                            <SelectValue placeholder="Add followers" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="follower1">
                                                User 1
                                            </SelectItem>
                                            <SelectItem value="follower2">
                                                User 2
                                            </SelectItem>
                                            <SelectItem value="follower3">
                                                User 3
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="branch"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Branch
                                    </Label>
                                    <Select>
                                        <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                            <SelectValue placeholder="Select branch" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="kathmandu">
                                                Kathmandu
                                            </SelectItem>
                                            <SelectItem value="pokhara">
                                                Pokhara
                                            </SelectItem>
                                            <SelectItem value="biratnagar">
                                                Biratnagar
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </section>

                        <hr className="border-gray-100" />

                        {/* Application Section */}
                        <section>
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100">
                                    <Briefcase className="h-4 w-4 text-orange-600" />
                                </div>
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900">
                                        Application Information
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Status and priority settings
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="status"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Status
                                    </Label>
                                    <Select>
                                        <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="new">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                                                    New
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="inprogress">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-2 w-2 rounded-full bg-yellow-500" />
                                                    In Progress
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="completed">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-2 w-2 rounded-full bg-green-500" />
                                                    Completed
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="pending">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-2 w-2 rounded-full bg-orange-500" />
                                                    Pending
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="priority"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Priority
                                    </Label>
                                    <Select>
                                        <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                            <SelectValue placeholder="Select priority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">
                                                Low
                                            </SelectItem>
                                            <SelectItem value="medium">
                                                Medium
                                            </SelectItem>
                                            <SelectItem value="high">
                                                High
                                            </SelectItem>
                                            <SelectItem value="urgent">
                                                Urgent
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="source"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Source
                                    </Label>
                                    <Select>
                                        <SelectTrigger className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500">
                                            <SelectValue placeholder="Select source" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="website">
                                                Website
                                            </SelectItem>
                                            <SelectItem value="referral">
                                                Referral
                                            </SelectItem>
                                            <SelectItem value="social">
                                                Social Media
                                            </SelectItem>
                                            <SelectItem value="direct">
                                                Direct Contact
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="application"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Application Count
                                    </Label>
                                    <Input
                                        id="application"
                                        type="number"
                                        placeholder="0"
                                        defaultValue="0"
                                        className="h-12 rounded-lg border-gray-200 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>
                        </section>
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
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="h-10 rounded-lg border-gray-200 px-5 font-medium text-gray-700 hover:bg-gray-100"
                        >
                            Cancel
                        </Button>
                        <Button className="h-10 rounded-lg bg-indigo-600 px-5 font-medium shadow-sm hover:bg-indigo-700">
                            <Save className="mr-2 h-4 w-4" />
                            Save Prospect
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
