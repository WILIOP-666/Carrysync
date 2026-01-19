import { Button } from '@/components/ui/button';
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
import { Plus } from 'lucide-react';
import { EmailAccountCard, EmailAccountPagination, type EmailAccount } from '.';

interface EmailAccountTabsProps {
    emailAccounts: EmailAccount[];
    onAddEmailAccount: () => void;
    onEditEmailAccount: (emailAccount: EmailAccount) => void;
}

export function EmailAccountTabs({ emailAccounts, onAddEmailAccount, onEditEmailAccount }: EmailAccountTabsProps) {
    return (
        <Tabs defaultValue="all" className="w-full">
            <div className="flex justify-between items-center px-6 py-4 border-b">
                <div>
                    <Button className="gap-2 bg-cyan-700" onClick={onAddEmailAccount}>
                        <Plus className="size-3" />
                        Add Email
                    </Button>
                </div>
                <div>
                    <TabsList variant="default" className="gap-4">
                        <TabsTrigger value="all" variant="underline">
                            All Emails
                        </TabsTrigger>
                        <TabsTrigger value="my-branch" variant="underline">
                            My Email
                        </TabsTrigger>
                        <TabsTrigger value="head-office" variant="underline">
                            Primary Email
                        </TabsTrigger>
                    </TabsList>
                </div>
            </div>

            <TabsContent value="all" className="">
                {/* Email Accounts Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 p-6 w-3/4">
                    {emailAccounts.map((emailAccount) => (
                        <EmailAccountCard
                            key={emailAccount.id}
                            emailAccount={emailAccount}
                            onEdit={onEditEmailAccount}
                        />
                    ))}
                </div>

                <EmailAccountPagination />
            </TabsContent>

            <TabsContent value="my-branch" className="p-6">
                <MyBranchForm />
            </TabsContent>

            <TabsContent value="head-office" className="p-6">
                <HeadOfficeForm />
            </TabsContent>
        </Tabs>
    );
}

function MyBranchForm() {
    return (
        <div className="space-y-6">
            {/* Company Information */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base">Company Information</h3>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="companyName">Company Name *</Label>
                        <Input
                            id="companyName"
                            placeholder="Nipuna Prabiddhik Sewa"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="website">Website *</Label>
                        <div className="flex">
                            <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm text-muted-foreground">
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
                        <Label htmlFor="branchType">Branch Type *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Head Office" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Head Office">Head Office</SelectItem>
                                <SelectItem value="Branch">Branch</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="registeredBusinessName">Registered Business Name *</Label>
                        <Input
                            id="registeredBusinessName"
                            placeholder="Nipuna Prabiddhik Sewa"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="registrationNumber">Registration Number *</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                id="registrationNumber"
                                placeholder="123456789"
                            />
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    defaultChecked
                                    className="w-4 h-4 text-green-600 rounded"
                                />
                                <span className="text-sm text-green-600">Active</span>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">This is a hint text to help user.</p>
                    </div>
                </div>
            </div>

            {/* Company Brand/Logo */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base">Company Brand/Logo</h3>
                <div className="flex items-center gap-4">
                    <div className="flex size-16 items-center justify-center rounded-lg overflow-hidden bg-linear-to-br from-blue-500 to-purple-600">
                        <span className="text-2xl font-bold text-white">NPS</span>
                    </div>
                    <div className="flex-1">
                        <div className="border-2 border-dashed rounded-lg p-6 text-center">
                            <div className="flex flex-col items-center gap-2">
                                <div className="rounded-full bg-muted p-3">
                                    <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                </div>
                                <div>
                                    <span className="text-sm text-primary cursor-pointer">Click to upload</span>
                                    <span className="text-sm text-muted-foreground"> or drag and drop</span>
                                </div>
                                <p className="text-xs text-muted-foreground">PNG, JPG or pdf (max. 2mb)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base">Contact Information</h3>
                <div className="grid grid-cols-4 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="addressType">Address Type *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Registered" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Registered">Registered</SelectItem>
                                <SelectItem value="Physical">Physical</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 col-span-3">
                        <Label htmlFor="address">Address *</Label>
                        <Input
                            id="address"
                            placeholder="Pokhara"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="country">Country *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Nepal" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Nepal">🇳🇵 Nepal</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="state">State *</Label>
                        <Input
                            id="state"
                            placeholder="MADESH PROVINCE"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Birgunj" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Birgunj">Birgunj</SelectItem>
                                <SelectItem value="Pokhara">Pokhara</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="zipcode">Zipcode *</Label>
                        <Input
                            id="zipcode"
                            placeholder="44300"
                        />
                    </div>
                </div>

                {/* Phone */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="contactType">Contact Type *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Phone (Landline)" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Phone (Landline)">Phone (Landline)</SelectItem>
                                <SelectItem value="Mobile">Mobile</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="phoneNumber">Phone Number *</Label>
                        <div className="flex items-center gap-2">
                            <div className="flex flex-1">
                                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm">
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
                                    className="w-4 h-4 text-purple-600 rounded"
                                />
                                <span className="text-sm">Preferred</span>
                            </div>
                        </div>
                    </div>
                </div>
                <Button variant="link" className="p-0 h-auto text-sm text-primary">
                    + Add Another
                </Button>

                {/* Email */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="emailType">Email Type *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Business" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Business">Business</SelectItem>
                                <SelectItem value="Personal">Personal</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="emailAddress">Email Address *</Label>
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
                                    className="w-4 h-4 text-purple-600 rounded"
                                />
                                <span className="text-sm">Preferred</span>
                            </div>
                        </div>
                    </div>
                </div>
                <Button variant="link" className="p-0 h-auto text-sm text-primary">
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
    );
}

function HeadOfficeForm() {
    return (
        <div className="space-y-6">
            {/* Company Information */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base">Company Information</h3>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="ho-companyName">Company Name *</Label>
                        <Input
                            id="ho-companyName"
                            placeholder="Nipuna Prabiddhik Sewa"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ho-website">Website *</Label>
                        <div className="flex">
                            <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm text-muted-foreground">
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
                        <Label htmlFor="ho-branchType">Branch Type *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Head Office" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Head Office">Head Office</SelectItem>
                                <SelectItem value="Branch">Branch</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="ho-registeredBusinessName">Registered Business Name *</Label>
                        <Input
                            id="ho-registeredBusinessName"
                            placeholder="Nipuna Prabiddhik Sewa"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ho-registrationNumber">Registration Number *</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                id="ho-registrationNumber"
                                placeholder="123456789"
                            />
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    defaultChecked
                                    className="w-4 h-4 text-green-600 rounded"
                                />
                                <span className="text-sm text-green-600">Active</span>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">This is a hint text to help user.</p>
                    </div>
                </div>
            </div>

            {/* Company Brand/Logo */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base">Company Brand/Logo</h3>
                <div className="flex items-center gap-4">
                    <div className="flex size-16 items-center justify-center rounded-lg overflow-hidden bg-linear-to-br from-blue-500 to-purple-600">
                        <span className="text-2xl font-bold text-white">NPS</span>
                    </div>
                    <div className="flex-1">
                        <div className="border-2 border-dashed rounded-lg p-6 text-center">
                            <div className="flex flex-col items-center gap-2">
                                <div className="rounded-full bg-muted p-3">
                                    <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                </div>
                                <div>
                                    <span className="text-sm text-primary cursor-pointer">Click to upload</span>
                                    <span className="text-sm text-muted-foreground"> or drag and drop</span>
                                </div>
                                <p className="text-xs text-muted-foreground">PNG, JPG or pdf (max. 2mb)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base">Contact Information</h3>
                <div className="grid grid-cols-4 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="ho-addressType">Address Type *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Registered" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Registered">Registered</SelectItem>
                                <SelectItem value="Physical">Physical</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 col-span-3">
                        <Label htmlFor="ho-address">Address *</Label>
                        <Input
                            id="ho-address"
                            placeholder="Pokhara"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="ho-country">Country *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Nepal" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Nepal">🇳🇵 Nepal</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ho-state">State *</Label>
                        <Input
                            id="ho-state"
                            placeholder="MADESH PROVINCE"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ho-city">City *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Birgunj" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Birgunj">Birgunj</SelectItem>
                                <SelectItem value="Pokhara">Pokhara</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="ho-zipcode">Zipcode *</Label>
                        <Input
                            id="ho-zipcode"
                            placeholder="44300"
                        />
                    </div>
                </div>

                {/* Phone */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="ho-contactType">Contact Type *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Phone (Landline)" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Phone (Landline)">Phone (Landline)</SelectItem>
                                <SelectItem value="Mobile">Mobile</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="ho-phoneNumber">Phone Number *</Label>
                        <div className="flex items-center gap-2">
                            <div className="flex flex-1">
                                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm">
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
                                    className="w-4 h-4 text-purple-600 rounded"
                                />
                                <span className="text-sm">Preferred</span>
                            </div>
                        </div>
                    </div>
                </div>
                <Button variant="link" className="p-0 h-auto text-sm text-primary">
                    + Add Another
                </Button>

                {/* Email */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="ho-emailType">Email Type *</Label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Business" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Business">Business</SelectItem>
                                <SelectItem value="Personal">Personal</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="ho-emailAddress">Email Address *</Label>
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
                                    className="w-4 h-4 text-purple-600 rounded"
                                />
                                <span className="text-sm">Preferred</span>
                            </div>
                        </div>
                    </div>
                </div>
                <Button variant="link" className="p-0 h-auto text-sm text-primary">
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
    );
}
