import { BranchFormDialog } from '@/components/company/branchFormDialog';
import { PencilIcon } from '@/components/icons/pencil-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { type Branch } from '@/types/branch';
import { Head, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Settings',
        href: '/settings',
    },
    {
        title: 'Company',
        href: '/settings/company',
    },
];

interface Props {
    branches: Branch[];
}

export default function Company({ branches }: Props) {
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

    const handleEditClick = (branch: Branch) => {
        setSelectedBranch(branch);
        setEditDialogOpen(true);
    };

    const handleSave = (formData: any) => {
        if (selectedBranch) {
            router.put(
                `/companys/${selectedBranch.office_branch_id}`,
                {
                    office_name: formData.officeName,
                    website: formData.website,
                    branch_type: formData.branchType,
                    registered_business_name: formData.registeredBusinessName,
                    registration_number: formData.registrationNumber,
                    is_active: formData.active,
                    address_type: formData.addressType,
                    address: formData.address,
                    state: formData.state,
                    city: formData.city,
                    zipcode: formData.zipcode,
                    contact_type: formData.contactType,
                    phone_number: formData.phoneNumber,
                    email_type: formData.emailType,
                    email_address: formData.emailAddress,
                },
                {
                    onSuccess: () => {
                        setEditDialogOpen(false);
                    },
                },
            );
        }
    };

    const handleAddBranch = () => {
        setSelectedBranch(null);
        setAddDialogOpen(true);
    };

    const handleSaveNewBranch = (formData: any) => {
        router.post(
            '/companys',
            {
                office_name: formData.officeName,
                website: formData.website,
                branch_type: formData.branchType,
                registered_business_name: formData.registeredBusinessName,
                registration_number: formData.registrationNumber,
                is_active: formData.active,
                address_type: formData.addressType,
                address: formData.address,
                state: formData.state,
                city: formData.city,
                zipcode: formData.zipcode,
                contact_type: formData.contactType,
                phone_number: formData.phoneNumber,
                email_type: formData.emailType,
                email_address: formData.emailAddress,
            },
            {
                onSuccess: () => {
                    setAddDialogOpen(false);
                },
            },
        );
    };

    const getBranchTags = (branch: Branch) => {
        const tags: {
            label: string;
            variant:
                | 'default'
                | 'secondary'
                | 'destructive'
                | 'outline'
                | 'warning'
                | 'info';
        }[] = [];

        if (branch.branch_type === 'head_office') {
            tags.push({ label: 'Head Office', variant: 'warning' });
        }

        if (branch.city) {
            tags.push({ label: branch.city, variant: 'info' });
        }

        return tags;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Company Settings" />

            <div className="flex h-full flex-1 flex-col bg-gray-200 pt-2 pl-1">
                <Tabs defaultValue="company" className="w-full">
                    <div className="rounded-s bg-white px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                    <span className="text-primary">⚙</span>{' '}
                                    Settings
                                </span>
                                <span>/</span>
                                <span>Company</span>
                            </div>
                            <div className="relative w-64">
                                <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search"
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <TabsList>
                            <TabsTrigger value="company">Company</TabsTrigger>
                            <TabsTrigger value="domain">Domain</TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="company" className="">
                        <div className="justify-center space-y-2 px-6 py-4">
                            <h2 className="text-lg font-semibold text-primary">
                                Company Profile
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Update company's profile & details here.
                            </p>
                        </div>

                        <div className="flex flex-col justify-between gap-6 rounded-s bg-white">
                            <Tabs defaultValue="all" className="w-full">
                                <div className="flex items-center justify-between border-b-2 px-6 py-4">
                                    <div>
                                        <Button
                                            className="gap-2 bg-cyan-700"
                                            onClick={handleAddBranch}
                                        >
                                            <Plus className="size-3" />
                                            Add Branch
                                        </Button>
                                    </div>
                                    <div>
                                        <TabsList
                                            variant="default"
                                            className="gap-4"
                                        >
                                            <TabsTrigger
                                                value="all"
                                                variant="underline"
                                            >
                                                All Branches
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="my-branch"
                                                variant="underline"
                                            >
                                                My Branch
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="head-office"
                                                variant="underline"
                                            >
                                                Head Office
                                            </TabsTrigger>
                                        </TabsList>
                                    </div>
                                </div>

                                <TabsContent value="all" className="">
                                    <div className="grid w-3/4 gap-4 p-6 md:grid-cols-2 lg:grid-cols-3">
                                        {branches.map((branch) => (
                                            <Card
                                                key={branch.office_branch_id}
                                                className="relative overflow-hidden transition-shadow hover:shadow-md"
                                            >
                                                <CardContent className="p-6">
                                                    <div className="space-y-4">
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex size-16 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                                                                {branch.profile_url ? (
                                                                    <img
                                                                        src={
                                                                            branch.profile_url
                                                                        }
                                                                        alt={
                                                                            branch.office_name
                                                                        }
                                                                        className="h-full w-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <span className="text-2xl font-bold text-white">
                                                                        {branch.office_name.charAt(
                                                                            0,
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-8 border-1"
                                                                onClick={() =>
                                                                    handleEditClick(
                                                                        branch,
                                                                    )
                                                                }
                                                            >
                                                                <PencilIcon className="size-4 rounded border-gray-300" />
                                                            </Button>
                                                        </div>

                                                        <div className="space-y-1">
                                                            <h3 className="leading-tight font-semibold">
                                                                {
                                                                    branch.office_name
                                                                }
                                                            </h3>
                                                            <p className="text-xs text-muted-foreground">
                                                                {branch.address}
                                                                , {branch.city},{' '}
                                                                {branch.state} -{' '}
                                                                {branch.zipcode}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {
                                                                    branch.email_address
                                                                }
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {
                                                                    branch.phone_number
                                                                }
                                                            </p>
                                                        </div>

                                                        <div className="flex flex-wrap gap-2">
                                                            {getBranchTags(
                                                                branch,
                                                            ).map(
                                                                (
                                                                    tag,
                                                                    index,
                                                                ) => (
                                                                    <Badge
                                                                        key={
                                                                            index
                                                                        }
                                                                        variant={
                                                                            tag.variant
                                                                        }
                                                                        className="text-xs"
                                                                    >
                                                                        {
                                                                            tag.label
                                                                        }
                                                                    </Badge>
                                                                ),
                                                            )}
                                                            {branch.is_active && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="text-xs"
                                                                >
                                                                    Active
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>

                                    <div className="mb-16 flex items-center justify-between border-t px-6 py-6">
                                        <Button
                                            variant="ghost"
                                            className="gap-2"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                            Previous
                                        </Button>

                                        <div className="flex items-center gap-2">
                                            <Button variant="default" size="sm">
                                                1
                                            </Button>
                                            <Button variant="ghost" size="sm">
                                                2
                                            </Button>
                                            <Button variant="ghost" size="sm">
                                                3
                                            </Button>
                                            <span className="text-gray-500">
                                                ...
                                            </span>
                                            <Button variant="ghost" size="sm">
                                                8
                                            </Button>
                                            <Button variant="ghost" size="sm">
                                                9
                                            </Button>
                                            <Button variant="ghost" size="sm">
                                                10
                                            </Button>
                                        </div>

                                        <Button
                                            variant="ghost"
                                            className="gap-2"
                                        >
                                            Next
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </TabsContent>

                                <TabsContent value="my-branch" className="p-6">
                                    <div className="space-y-6">
                                        {/* Company Information */}
                                        <div className="space-y-4 rounded-lg bg-white p-6">
                                            <h3 className="text-base font-semibold">
                                                Company Information
                                            </h3>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="officeName">
                                                        Company Name *
                                                    </Label>
                                                    <Input
                                                        id="officeName"
                                                        placeholder="Nipuna Prabiddhik Sewa"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="website">
                                                        Website *
                                                    </Label>
                                                    <div className="flex">
                                                        <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                                                            http://
                                                        </span>
                                                        <Input
                                                            id="website"
                                                            className="rounded-l-none"
                                                            placeholder="Nipunasewa.com"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="branchType">
                                                        Branch Type *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Head Office" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Head Office">
                                                                Head Office
                                                            </SelectItem>
                                                            <SelectItem value="Branch">
                                                                Branch
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="registeredBusinessName">
                                                        Registered Business Name
                                                        *
                                                    </Label>
                                                    <Input
                                                        id="registeredBusinessName"
                                                        placeholder="Nipuna Prabiddhik Sewa"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="registrationNumber">
                                                        Registration Number *
                                                    </Label>
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            id="registrationNumber"
                                                            placeholder="123456789"
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                defaultChecked
                                                                className="h-4 w-4 rounded text-green-600"
                                                            />
                                                            <span className="text-sm text-green-600">
                                                                Active
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        This is a hint text to
                                                        help user.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Company Brand/Logo */}
                                        <div className="space-y-4 rounded-lg bg-white p-6">
                                            <h3 className="text-base font-semibold">
                                                Company Brand/Logo
                                            </h3>
                                            <div className="flex items-center gap-4">
                                                <div className="flex size-16 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                                                    <span className="text-2xl font-bold text-white">
                                                        NPS
                                                    </span>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="rounded-lg border-2 border-dashed p-6 text-center">
                                                        <div className="flex flex-col items-center gap-2">
                                                            <div className="rounded-full bg-muted p-3">
                                                                <svg
                                                                    className="h-6 w-6 text-muted-foreground"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    viewBox="0 0 24 24"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        strokeWidth={
                                                                            2
                                                                        }
                                                                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                                                    />
                                                                </svg>
                                                            </div>
                                                            <div>
                                                                <span className="cursor-pointer text-sm text-primary">
                                                                    Click to
                                                                    upload
                                                                </span>
                                                                <span className="text-sm text-muted-foreground">
                                                                    {' '}
                                                                    or drag and
                                                                    drop
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">
                                                                PNG, JPG or pdf
                                                                (max. 2mb)
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Contact Information */}
                                        <div className="space-y-4 rounded-lg bg-white p-6">
                                            <h3 className="text-base font-semibold">
                                                Contact Information
                                            </h3>
                                            <div className="grid grid-cols-4 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="addressType">
                                                        Address Type *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Registered" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Registered">
                                                                Registered
                                                            </SelectItem>
                                                            <SelectItem value="Physical">
                                                                Physical
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="col-span-3 space-y-2">
                                                    <Label htmlFor="address">
                                                        Address *
                                                    </Label>
                                                    <Input
                                                        id="address"
                                                        placeholder="Pokhara"
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="country">
                                                        Country *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Nepal" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Nepal">
                                                                🇳🇵 Nepal
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="state">
                                                        State *
                                                    </Label>
                                                    <Input
                                                        id="state"
                                                        placeholder="MADESH PROVINCE"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="city">
                                                        City *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Birgunj" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Birgunj">
                                                                Birgunj
                                                            </SelectItem>
                                                            <SelectItem value="Pokhara">
                                                                Pokhara
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="zipcode">
                                                        Zipcode *
                                                    </Label>
                                                    <Input
                                                        id="zipcode"
                                                        placeholder="44300"
                                                    />
                                                </div>
                                            </div>

                                            {/* Phone */}
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="contactType">
                                                        Contact Type *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Phone (Landline)" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Phone (Landline)">
                                                                Phone (Landline)
                                                            </SelectItem>
                                                            <SelectItem value="Mobile">
                                                                Mobile
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="col-span-2 space-y-2">
                                                    <Label htmlFor="phoneNumber">
                                                        Phone Number *
                                                    </Label>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex flex-1">
                                                            <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm">
                                                                +977
                                                            </span>
                                                            <Input
                                                                id="phoneNumber"
                                                                className="rounded-l-none"
                                                                placeholder="9847859623"
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                className="h-4 w-4 rounded text-purple-600"
                                                            />
                                                            <span className="text-sm">
                                                                Preferred
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="link"
                                                className="h-auto p-0 text-sm text-primary"
                                            >
                                                + Add Another
                                            </Button>

                                            {/* Email */}
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="emailType">
                                                        Email Type *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Business" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Business">
                                                                Business
                                                            </SelectItem>
                                                            <SelectItem value="Personal">
                                                                Personal
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="col-span-2 space-y-2">
                                                    <Label htmlFor="emailAddress">
                                                        Email Address *
                                                    </Label>
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            id="emailAddress"
                                                            type="email"
                                                            className="flex-1"
                                                            placeholder="raja.swarnkar@gmail.com"
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                className="h-4 w-4 rounded text-purple-600"
                                                            />
                                                            <span className="text-sm">
                                                                Preferred
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="link"
                                                className="h-auto p-0 text-sm text-primary"
                                            >
                                                + Add Another
                                            </Button>
                                        </div>

                                        {/* Save Buttons */}
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline">
                                                Cancel
                                            </Button>
                                            <Button className="bg-primary">
                                                Save Changes
                                            </Button>
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent
                                    value="head-office"
                                    className="p-6"
                                >
                                    <div className="space-y-6">
                                        {/* Company Information */}
                                        <div className="space-y-4 rounded-lg bg-white p-6">
                                            <h3 className="text-base font-semibold">
                                                Company Information
                                            </h3>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-officeName">
                                                        Company Name *
                                                    </Label>
                                                    <Input
                                                        id="ho-officeName"
                                                        placeholder="Nipuna Prabiddhik Sewa"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-website">
                                                        Website *
                                                    </Label>
                                                    <div className="flex">
                                                        <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                                                            http://
                                                        </span>
                                                        <Input
                                                            id="ho-website"
                                                            className="rounded-l-none"
                                                            placeholder="Nipunasewa.com"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-branchType">
                                                        Branch Type *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Head Office" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Head Office">
                                                                Head Office
                                                            </SelectItem>
                                                            <SelectItem value="Branch">
                                                                Branch
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-registeredBusinessName">
                                                        Registered Business Name
                                                        *
                                                    </Label>
                                                    <Input
                                                        id="ho-registeredBusinessName"
                                                        placeholder="Nipuna Prabiddhik Sewa"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-registrationNumber">
                                                        Registration Number *
                                                    </Label>
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            id="ho-registrationNumber"
                                                            placeholder="123456789"
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                defaultChecked
                                                                className="h-4 w-4 rounded text-green-600"
                                                            />
                                                            <span className="text-sm text-green-600">
                                                                Active
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        This is a hint text to
                                                        help user.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Company Brand/Logo */}
                                        <div className="space-y-4 rounded-lg bg-white p-6">
                                            <h3 className="text-base font-semibold">
                                                Company Brand/Logo
                                            </h3>
                                            <div className="flex items-center gap-4">
                                                <div className="flex size-16 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                                                    <span className="text-2xl font-bold text-white">
                                                        NPS
                                                    </span>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="rounded-lg border-2 border-dashed p-6 text-center">
                                                        <div className="flex flex-col items-center gap-2">
                                                            <div className="rounded-full bg-muted p-3">
                                                                <svg
                                                                    className="h-6 w-6 text-muted-foreground"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    viewBox="0 0 24 24"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        strokeWidth={
                                                                            2
                                                                        }
                                                                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                                                    />
                                                                </svg>
                                                            </div>
                                                            <div>
                                                                <span className="cursor-pointer text-sm text-primary">
                                                                    Click to
                                                                    upload
                                                                </span>
                                                                <span className="text-sm text-muted-foreground">
                                                                    {' '}
                                                                    or drag and
                                                                    drop
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">
                                                                PNG, JPG or pdf
                                                                (max. 2mb)
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Contact Information */}
                                        <div className="space-y-4 rounded-lg bg-white p-6">
                                            <h3 className="text-base font-semibold">
                                                Contact Information
                                            </h3>
                                            <div className="grid grid-cols-4 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-addressType">
                                                        Address Type *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Registered" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Registered">
                                                                Registered
                                                            </SelectItem>
                                                            <SelectItem value="Physical">
                                                                Physical
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="col-span-3 space-y-2">
                                                    <Label htmlFor="ho-address">
                                                        Address *
                                                    </Label>
                                                    <Input
                                                        id="ho-address"
                                                        placeholder="Pokhara"
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-country">
                                                        Country *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Nepal" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Nepal">
                                                                🇳🇵 Nepal
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-state">
                                                        State *
                                                    </Label>
                                                    <Input
                                                        id="ho-state"
                                                        placeholder="MADESH PROVINCE"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-city">
                                                        City *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Birgunj" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Birgunj">
                                                                Birgunj
                                                            </SelectItem>
                                                            <SelectItem value="Pokhara">
                                                                Pokhara
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-zipcode">
                                                        Zipcode *
                                                    </Label>
                                                    <Input
                                                        id="ho-zipcode"
                                                        placeholder="44300"
                                                    />
                                                </div>
                                            </div>

                                            {/* Phone */}
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-contactType">
                                                        Contact Type *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Phone (Landline)" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Phone (Landline)">
                                                                Phone (Landline)
                                                            </SelectItem>
                                                            <SelectItem value="Mobile">
                                                                Mobile
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="col-span-2 space-y-2">
                                                    <Label htmlFor="ho-phoneNumber">
                                                        Phone Number *
                                                    </Label>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex flex-1">
                                                            <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm">
                                                                +977
                                                            </span>
                                                            <Input
                                                                id="ho-phoneNumber"
                                                                className="rounded-l-none"
                                                                placeholder="9847859623"
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                className="h-4 w-4 rounded text-purple-600"
                                                            />
                                                            <span className="text-sm">
                                                                Preferred
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="link"
                                                className="h-auto p-0 text-sm text-primary"
                                            >
                                                + Add Another
                                            </Button>

                                            {/* Email */}
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="ho-emailType">
                                                        Email Type *
                                                    </Label>
                                                    <Select>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Business" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Business">
                                                                Business
                                                            </SelectItem>
                                                            <SelectItem value="Personal">
                                                                Personal
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="col-span-2 space-y-2">
                                                    <Label htmlFor="ho-emailAddress">
                                                        Email Address *
                                                    </Label>
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            id="ho-emailAddress"
                                                            type="email"
                                                            className="flex-1"
                                                            placeholder="raja.swarnkar@gmail.com"
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                className="h-4 w-4 rounded text-purple-600"
                                                            />
                                                            <span className="text-sm">
                                                                Preferred
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="link"
                                                className="h-auto p-0 text-sm text-primary"
                                            >
                                                + Add Another
                                            </Button>
                                        </div>

                                        {/* Save Buttons */}
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline">
                                                Cancel
                                            </Button>
                                            <Button className="bg-primary">
                                                Save Changes
                                            </Button>
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>
                    </TabsContent>

                    <TabsContent value="domain">
                        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed">
                            <p className="text-muted-foreground">
                                Domain settings coming soon...
                            </p>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <BranchFormDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                branch={selectedBranch}
                onSave={handleSave}
                mode="edit"
            />

            <BranchFormDialog
                open={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                onSave={handleSaveNewBranch}
                mode="add"
            />
        </AppLayout>
    );
}
