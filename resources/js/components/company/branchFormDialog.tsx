import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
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
import { type Branch, type BranchFormData } from '@/types/branch';
import { useEffect, useState } from 'react';

interface BranchFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    branch?: Branch | null;
    onSave: (formData: BranchFormData) => void;
    mode: 'add' | 'edit';
}

const initialFormData: BranchFormData = {
    office_name: '',
    website: '',
    branch_type: '',
    registered_business_name: '',
    registration_number: '',
    is_active: true,
    profile_url: '',
    address_type: '',
    is_default: true,
    address: '',
    country: '',
    state: '',
    city: '',
    zipcode: '',
    contact_type: '',
    phone_number: '',
    is_prefered_number: true,
    email_type: '',
    email_address: '',
    is_prefered_email: true,
};

export function BranchFormDialog({
    open,
    onOpenChange,
    branch,
    onSave,
    mode,
}: BranchFormDialogProps) {
    const [formData, setFormData] = useState<BranchFormData>(initialFormData);

    useEffect(() => {
        if (mode === 'edit' && branch) {
            setFormData({
                office_name: branch.office_name || '',
                website: branch.website || '',
                branch_type: branch.branch_type || '',
                registered_business_name: branch.registered_business_name || '',
                registration_number: branch.registration_number || '',
                is_active: branch.is_active ?? true,
                profile_url: branch.profile_url || '',
                address_type: branch.address_type || '',
                is_default: branch.is_default ?? true,
                address: branch.address || '',
                country: branch.country || '',
                state: branch.state || '',
                city: branch.city || '',
                zipcode: branch.zipcode || '',
                contact_type: branch.contact_type || '',
                phone_number: branch.phone_number || '',
                is_prefered_number: branch.is_prefered_number ?? true,
                email_type: branch.email_type || '',
                email_address: branch.email_address || '',
                is_prefered_email: branch.is_prefered_email ?? true,
            });
        } else {
            setFormData(initialFormData);
        }
    }, [branch, mode, open]);

    const handleSubmit = () => {
        onSave(formData);
    };

    const handleCancel = () => {
        onOpenChange(false);
        setFormData(initialFormData);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[800px]">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            {mode === 'edit' && branch && (
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <span>All Branches</span>
                                    <span>/</span>
                                    <span>My Branch</span>
                                    <span>/</span>
                                    <span className="text-foreground">
                                        {branch.office_name}
                                    </span>
                                </div>
                            )}
                            <DialogTitle>
                                {mode === 'edit'
                                    ? `Edit Branch - ${branch?.office_name}`
                                    : 'Add New Branch'}
                            </DialogTitle>
                            {mode === 'add' && (
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Create a comprehensive branch profile with
                                    all essential information
                                </p>
                            )}
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Company Information */}
                    <div className="space-y-4">
                        <h3 className="text-base font-semibold">
                            Company Information
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="office_name">
                                    Company Name *
                                </Label>
                                <Input
                                    id="office_name"
                                    value={formData.office_name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            office_name: e.target.value,
                                        })
                                    }
                                    placeholder="Nipuna Prabiddhik Sewa"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="website">Website</Label>
                                <div className="flex">
                                    <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                                        https://
                                    </span>
                                    <Input
                                        id="website"
                                        value={formData.website}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                website: e.target.value,
                                            })
                                        }
                                        className="rounded-l-none"
                                        placeholder="nipunasewa.com"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="branch_type">
                                    Branch Type *
                                </Label>
                                <Select
                                    value={formData.branch_type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            branch_type: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select branch type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="head_office">
                                            Head Office
                                        </SelectItem>
                                        <SelectItem value="branch_office">
                                            Branch Office
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="registered_business_name">
                                    Registered Business Name
                                </Label>
                                <Input
                                    id="registered_business_name"
                                    value={formData.registered_business_name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            registered_business_name:
                                                e.target.value,
                                        })
                                    }
                                    placeholder="Nipuna Prabiddhik Sewa"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="registration_number">
                                    Registration Number
                                </Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="registration_number"
                                        value={formData.registration_number}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                registration_number:
                                                    e.target.value,
                                            })
                                        }
                                        placeholder="123456789"
                                    />
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_active}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    is_active: e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 rounded text-green-600"
                                        />
                                        <span className="text-sm text-green-600">
                                            Active
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Company Brand/Logo */}
                    <div className="space-y-4">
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
                                                    strokeWidth={2}
                                                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                                />
                                            </svg>
                                        </div>
                                        <div>
                                            <span className="cursor-pointer text-sm text-primary">
                                                Click to upload
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                                {' '}
                                                or drag and drop
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            PNG, JPG or pdf (max. 2mb)
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-4">
                        <h3 className="text-base font-semibold">
                            Contact Information
                        </h3>
                        <div className="grid grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="address_type">
                                    Address Type
                                </Label>
                                <Select
                                    value={formData.address_type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            address_type: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="registered">
                                            Registered
                                        </SelectItem>
                                        <SelectItem value="physical">
                                            Physical
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="col-span-3 space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="address"
                                        value={formData.address}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                address: e.target.value,
                                            })
                                        }
                                        placeholder="Pokhara"
                                        className="flex-1"
                                    />
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_default}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    is_default: e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 rounded text-purple-600"
                                        />
                                        <span className="text-sm">Default</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="country">Country</Label>
                                <Select
                                    value={formData.country}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            country: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select country" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Nepal">
                                            🇳🇵 Nepal
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="state">State</Label>
                                <Input
                                    id="state"
                                    value={formData.state}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            state: e.target.value,
                                        })
                                    }
                                    placeholder="MADESH PROVINCE"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Select
                                    value={formData.city}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            city: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select city" />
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
                                <Label htmlFor="zipcode">Zipcode</Label>
                                <Input
                                    id="zipcode"
                                    value={formData.zipcode}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            zipcode: e.target.value,
                                        })
                                    }
                                    placeholder="44300"
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="contact_type">
                                    Contact Type
                                </Label>
                                <Select
                                    value={formData.contact_type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            contact_type: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="landline">
                                            Phone (Landline)
                                        </SelectItem>
                                        <SelectItem value="mobile">
                                            Mobile
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label htmlFor="phone_number">
                                    Phone Number
                                </Label>
                                <div className="flex items-center gap-2">
                                    <div className="flex flex-1">
                                        <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm">
                                            +977
                                        </span>
                                        <Input
                                            id="phone_number"
                                            value={formData.phone_number}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    phone_number: e.target.value,
                                                })
                                            }
                                            className="rounded-l-none"
                                            placeholder="9847859623"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_prefered_number}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    is_prefered_number: e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 rounded text-purple-600"
                                        />
                                        <span className="text-sm">
                                            Preferred
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Email */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email_type">Email Type</Label>
                                <Select
                                    value={formData.email_type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            email_type: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="business">
                                            Business
                                        </SelectItem>
                                        <SelectItem value="personal">
                                            Personal
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label htmlFor="email_address">
                                    Email Address
                                </Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="email_address"
                                        type="email"
                                        value={formData.email_address}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                email_address: e.target.value,
                                            })
                                        }
                                        className="flex-1"
                                        placeholder="raja.swarnkar@gmail.com"
                                    />
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_prefered_email}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    is_prefered_email: e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 rounded text-purple-600"
                                        />
                                        <span className="text-sm">
                                            Preferred
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} className="bg-primary">
                        {mode === 'edit' ? 'Save Changes' : 'Add Branch'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}