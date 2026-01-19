import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';

interface FormData {
    companyName: string;
    website: string;
    branchType: string;
    registeredBusinessName: string;
    registrationNumber: string;
    active: boolean;
    addressType: string;
    address: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    contactType: string;
    phoneNumber: string;
    emailType: string;
    emailAddress: string;
}

interface BranchFormProps {
    formData: FormData;
    onFormDataChange: (data: FormData) => void;
    idPrefix?: string;
}

export function BranchForm({ formData, onFormDataChange, idPrefix = '' }: BranchFormProps) {
    const setFormData = (updates: Partial<FormData>) => {
        onFormDataChange({ ...formData, ...updates });
    };

    return (
        <div className="space-y-6">
            {/* Company Information */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base">Company Information</h3>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}companyName`}>Company Name *</Label>
                        <Input
                            id={`${idPrefix}companyName`}
                            value={formData.companyName}
                            onChange={(e) => setFormData({ companyName: e.target.value })}
                            placeholder="Nipuna Prabiddhik Sewa"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}website`}>Website *</Label>
                        <div className="flex">
                            <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm text-muted-foreground">
                                http://
                            </span>
                            <Input
                                id={`${idPrefix}website`}
                                value={formData.website}
                                onChange={(e) => setFormData({ website: e.target.value })}
                                className="rounded-l-none"
                                placeholder="Nipunasewa.com"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}branchType`}>Branch Type *</Label>
                        <Select
                            value={formData.branchType}
                            onValueChange={(value) => setFormData({ branchType: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select branch type" />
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
                        <Label htmlFor={`${idPrefix}registeredBusinessName`}>Registered Business Name *</Label>
                        <Input
                            id={`${idPrefix}registeredBusinessName`}
                            value={formData.registeredBusinessName}
                            onChange={(e) => setFormData({ registeredBusinessName: e.target.value })}
                            placeholder="Nipuna Prabiddhik Sewa"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}registrationNumber`}>Registration Number *</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                id={`${idPrefix}registrationNumber`}
                                value={formData.registrationNumber}
                                onChange={(e) => setFormData({ registrationNumber: e.target.value })}
                                placeholder="123456789"
                            />
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.active}
                                    onChange={(e) => setFormData({ active: e.target.checked })}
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
                        <Label htmlFor={`${idPrefix}addressType`}>Address Type *</Label>
                        <Select
                            value={formData.addressType}
                            onValueChange={(value) => setFormData({ addressType: value })}
                        >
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
                        <Label htmlFor={`${idPrefix}address`}>Address *</Label>
                        <Input
                            id={`${idPrefix}address`}
                            value={formData.address}
                            onChange={(e) => setFormData({ address: e.target.value })}
                            placeholder="Pokhara"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}country`}>Country *</Label>
                        <Select
                            value={formData.country}
                            onValueChange={(value) => setFormData({ country: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Nepal" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Nepal">🇳🇵 Nepal</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}state`}>State *</Label>
                        <Input
                            id={`${idPrefix}state`}
                            value={formData.state}
                            onChange={(e) => setFormData({ state: e.target.value })}
                            placeholder="MADESH PROVINCE"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}city`}>City *</Label>
                        <Select
                            value={formData.city}
                            onValueChange={(value) => setFormData({ city: value })}
                        >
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
                        <Label htmlFor={`${idPrefix}zipcode`}>Zipcode *</Label>
                        <Input
                            id={`${idPrefix}zipcode`}
                            value={formData.zipcode}
                            onChange={(e) => setFormData({ zipcode: e.target.value })}
                            placeholder="44300"
                        />
                    </div>
                </div>

                {/* Phone */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${idPrefix}contactType`}>Contact Type *</Label>
                        <Select
                            value={formData.contactType}
                            onValueChange={(value) => setFormData({ contactType: value })}
                        >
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
                        <Label htmlFor={`${idPrefix}phoneNumber`}>Phone Number *</Label>
                        <div className="flex items-center gap-2">
                            <div className="flex flex-1">
                                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm">
                                    +977
                                </span>
                                <Input
                                    id={`${idPrefix}phoneNumber`}
                                    value={formData.phoneNumber}
                                    onChange={(e) => setFormData({ phoneNumber: e.target.value })}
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
                        <Label htmlFor={`${idPrefix}emailType`}>Email Type *</Label>
                        <Select
                            value={formData.emailType}
                            onValueChange={(value) => setFormData({ emailType: value })}
                        >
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
                        <Label htmlFor={`${idPrefix}emailAddress`}>Email Address *</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                id={`${idPrefix}emailAddress`}
                                type="email"
                                value={formData.emailAddress}
                                onChange={(e) => setFormData({ emailAddress: e.target.value })}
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
        </div>
    );
}

export type { FormData };
