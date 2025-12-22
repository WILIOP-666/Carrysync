import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ChevronDown, HelpCircle, Plus, Trash2 } from 'lucide-react';

type AddressType = {
    id: string;
    isDefault: boolean;
    addressType: string;
    street: string;
    city: string;
    state: string;
    zipcode: string;
    country: string;
    assignee: string;
};

type ContactPhone = {
    id: string;
    type: string;
    countryCode: string;
    number: string;
    preferred: boolean;
};

type ContactEmail = {
    id: string;
    type: string;
    email: string;
    preferred: boolean;
};

interface ContactDetailsProps {
    addresses: AddressType[];
    onAddressesChange: (addresses: AddressType[]) => void;
    phones: ContactPhone[];
    onPhonesChange: (phones: ContactPhone[]) => void;
    emails: ContactEmail[];
    onEmailsChange: (emails: ContactEmail[]) => void;
}

export default function ContactDetails({
    addresses,
    onAddressesChange,
    phones,
    onPhonesChange,
    emails,
    onEmailsChange,
}: ContactDetailsProps) {
    const addAddress = () => {
        onAddressesChange([
            ...addresses,
            {
                id: Date.now().toString(),
                isDefault: false,
                addressType: '',
                street: '',
                city: '',
                state: '',
                zipcode: '',
                country: '',
                assignee: '',
            },
        ]);
    };

    const removeAddress = (id: string) => {
        onAddressesChange(addresses.filter((addr) => addr.id !== id));
    };

    const updateAddress = (
        index: number,
        field: string,
        value: string | boolean,
    ) => {
        const newAddresses = [...addresses];
        (newAddresses[index] as any)[field] = value;
        onAddressesChange(newAddresses);
    };

    const addPhone = () => {
        onPhonesChange([
            ...phones,
            {
                id: Date.now().toString(),
                type: '',
                countryCode: '+977',
                number: '',
                preferred: false,
            },
        ]);
    };

    const updatePhone = (
        index: number,
        field: string,
        value: string | boolean,
    ) => {
        const newPhones = [...phones];
        (newPhones[index] as any)[field] = value;
        onPhonesChange(newPhones);
    };

    const addEmail = () => {
        onEmailsChange([
            ...emails,
            {
                id: Date.now().toString(),
                type: '',
                email: '',
                preferred: false,
            },
        ]);
    };

    const updateEmail = (
        index: number,
        field: string,
        value: string | boolean,
    ) => {
        const newEmails = [...emails];
        (newEmails[index] as any)[field] = value;
        onEmailsChange(newEmails);
    };

    return (
        <div className="p-6">
            <div className="space-y-6">
                {/* Address Sections */}
                {addresses.map((address, index) => (
                    <div key={address.id} className="space-y-4">
                        {/* Default Toggle */}
                        <div className="flex items-center gap-2">
                            <Switch
                                checked={address.isDefault}
                                onCheckedChange={(checked) =>
                                    updateAddress(index, 'isDefault', checked)
                                }
                                className="data-[state=checked]:bg-success-status"
                            />
                            <span className="text-grey-h3 text-xs leading-[18px]">
                                Default
                            </span>
                            <HelpCircle
                                className="h-4 w-4 text-[#979797]"
                                strokeWidth={1.33}
                            />
                        </div>

                        {/* Address Type & Add Another */}
                        <div className="flex items-center gap-6">
                            <div className="w-80 space-y-1.5">
                                <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                    Address Type
                                </label>
                                <Select
                                    value={address.addressType}
                                    onValueChange={(value) =>
                                        updateAddress(
                                            index,
                                            'addressType',
                                            value,
                                        )
                                    }
                                >
                                    <SelectTrigger className="text-grey-h2 border-stroke-hard h-9 rounded-lg border-[0.5px] px-3 text-xs font-medium">
                                        <SelectValue placeholder="Select address type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Permanent">
                                            Permanent
                                        </SelectItem>
                                        <SelectItem value="Temporary">
                                            Temporary
                                        </SelectItem>
                                        <SelectItem value="Mailing">
                                            Mailing
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {index === addresses.length - 1 && (
                                <div className="flex items-center gap-3.5">
                                    <button
                                        onClick={addAddress}
                                        className="text-blue-normal flex items-center gap-2 text-xs leading-[18px] font-medium"
                                    >
                                        <Plus
                                            className="h-5 w-5"
                                            strokeWidth={1.5}
                                        />
                                        Add Another
                                    </button>
                                    {addresses.length > 1 && (
                                        <button
                                            onClick={() =>
                                                removeAddress(address.id)
                                            }
                                        >
                                            <Trash2
                                                className="h-6 w-6 text-[#FF452C]"
                                                strokeWidth={1.67}
                                            />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Address Fields */}
                        <div className="space-y-6">
                            <div className="flex flex-wrap gap-6">
                                <div className="w-80 space-y-1.5">
                                    <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                        Street
                                    </label>
                                    <Input
                                        value={address.street}
                                        onChange={(e) =>
                                            updateAddress(
                                                index,
                                                'street',
                                                e.target.value,
                                            )
                                        }
                                        className="text-grey-h1 border-stroke-hard h-9 rounded-lg border-[0.5px] px-3 py-2 text-xs leading-[18px]"
                                    />
                                </div>
                                <div className="w-80 space-y-1.5">
                                    <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                        City
                                    </label>
                                    <Input
                                        value={address.city}
                                        onChange={(e) =>
                                            updateAddress(
                                                index,
                                                'city',
                                                e.target.value,
                                            )
                                        }
                                        className="text-grey-h1 border-stroke-hard h-9 rounded-lg border-[0.5px] px-3 py-2 text-xs leading-[18px]"
                                    />
                                </div>
                                <div className="w-80 space-y-1.5">
                                    <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                        State
                                    </label>
                                    <Input
                                        value={address.state}
                                        onChange={(e) =>
                                            updateAddress(
                                                index,
                                                'state',
                                                e.target.value,
                                            )
                                        }
                                        className="text-grey-h1 border-stroke-hard h-9 rounded-lg border-[0.5px] px-3 py-2 text-xs leading-[18px]"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-6">
                                <div className="w-80 space-y-1.5">
                                    <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                        Zipcode
                                    </label>
                                    <Input
                                        value={address.zipcode}
                                        onChange={(e) =>
                                            updateAddress(
                                                index,
                                                'zipcode',
                                                e.target.value,
                                            )
                                        }
                                        className="text-grey-h1 border-stroke-hard h-9 rounded-lg border-[0.5px] px-3 py-2 text-xs leading-[18px]"
                                    />
                                </div>
                                <div className="w-80 space-y-1.5">
                                    <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                        Country
                                    </label>
                                    <Select
                                        value={address.country}
                                        onValueChange={(value) =>
                                            updateAddress(
                                                index,
                                                'country',
                                                value,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="text-grey-h2 border-stroke-hard h-9 rounded-lg border-[0.5px] px-3 text-xs font-medium">
                                            <SelectValue placeholder="Select country" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Nepal">
                                                🇳🇵 Nepal
                                            </SelectItem>
                                            <SelectItem value="India">
                                                🇮🇳 India
                                            </SelectItem>
                                            <SelectItem value="USA">
                                                🇺🇸 USA
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Divider */}
                <div className="bg-stroke-light h-px" />

                {/* Contact Information */}
                <div className="space-y-6">
                    {/* Phone Numbers */}
                    {phones.map((phone, index) => (
                        <div key={phone.id} className="space-y-2.5">
                            <div className="flex items-start gap-6">
                                <div className="w-80 space-y-1.5">
                                    <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                        Contact Type *
                                    </label>
                                    <Select
                                        value={phone.type}
                                        onValueChange={(value) =>
                                            updatePhone(index, 'type', value)
                                        }
                                    >
                                        <SelectTrigger className="text-grey-h2 border-stroke-hard h-9 rounded-lg border-[0.5px] px-3 text-xs font-medium">
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Phone(Landline)">
                                                📞 Phone(Landline)
                                            </SelectItem>
                                            <SelectItem value="Mobile">
                                                📱 Mobile
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-end gap-3">
                                    <div className="w-80 space-y-1.5">
                                        <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                            Contact Number *
                                        </label>
                                        <div className="border-stroke-hard flex h-9 items-center overflow-hidden rounded-lg border-[0.5px]">
                                            <div className="border-stroke-hard flex items-center gap-1 border-r bg-white px-3">
                                                <span className="text-grey-h2 text-xs leading-[18px] font-medium">
                                                    {phone.countryCode}
                                                </span>
                                                <ChevronDown
                                                    className="h-[18px] w-[18px] text-[#979797]"
                                                    strokeWidth={1.5}
                                                />
                                            </div>
                                            <input
                                                type="text"
                                                value={phone.number}
                                                onChange={(e) =>
                                                    updatePhone(
                                                        index,
                                                        'number',
                                                        e.target.value,
                                                    )
                                                }
                                                className="text-grey-h1 flex-1 bg-white px-2 text-xs leading-[18px] outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 pb-1">
                                        <Checkbox
                                            checked={phone.preferred}
                                            onCheckedChange={(checked) =>
                                                updatePhone(
                                                    index,
                                                    'preferred',
                                                    checked as boolean,
                                                )
                                            }
                                            className="h-5 w-5 rounded-md data-[state=checked]:bg-primary"
                                        />
                                        <span className="text-grey-h3 text-xs leading-[18px]">
                                            Preferred
                                        </span>
                                        <HelpCircle
                                            className="h-4 w-4 text-[#979797]"
                                            strokeWidth={1.33}
                                        />
                                    </div>
                                </div>
                            </div>

                            {index === phones.length - 1 && (
                                <button
                                    onClick={addPhone}
                                    className="text-blue-normal flex items-center gap-2 text-xs leading-[18px] font-medium"
                                >
                                    <Plus
                                        className="h-5 w-5"
                                        strokeWidth={1.5}
                                    />
                                    Add Another
                                </button>
                            )}
                        </div>
                    ))}

                    {/* Email Addresses */}
                    {emails.map((email, index) => (
                        <div key={email.id} className="space-y-2.5">
                            <div className="flex items-start gap-6">
                                <div className="w-80 space-y-1.5">
                                    <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                        Email Type *
                                    </label>
                                    <Select
                                        value={email.type}
                                        onValueChange={(value) =>
                                            updateEmail(index, 'type', value)
                                        }
                                    >
                                        <SelectTrigger className="text-grey-h2 border-stroke-hard h-9 rounded-lg border-[0.5px] px-3 text-xs font-medium">
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Business">
                                                ✉️ Business
                                            </SelectItem>
                                            <SelectItem value="Personal">
                                                📧 Personal
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-end gap-3">
                                    <div className="w-80 space-y-1.5">
                                        <label className="text-grey-h3 block text-xs leading-[18px] font-medium">
                                            Email Address *
                                        </label>
                                        <Input
                                            type="email"
                                            value={email.email}
                                            onChange={(e) =>
                                                updateEmail(
                                                    index,
                                                    'email',
                                                    e.target.value,
                                                )
                                            }
                                            className="text-grey-h1 border-stroke-hard h-10 rounded-lg border-[0.5px] px-3 py-2.5 text-sm leading-5"
                                        />
                                    </div>

                                    <div className="flex items-center gap-2 pb-1.5">
                                        <Checkbox
                                            checked={email.preferred}
                                            onCheckedChange={(checked) =>
                                                updateEmail(
                                                    index,
                                                    'preferred',
                                                    checked as boolean,
                                                )
                                            }
                                            className="h-5 w-5 rounded-md data-[state=checked]:bg-primary"
                                        />
                                        <span className="text-grey-h3 text-xs leading-[18px]">
                                            Preferred
                                        </span>
                                        <HelpCircle
                                            className="h-4 w-4 text-[#979797]"
                                            strokeWidth={1.33}
                                        />
                                    </div>
                                </div>
                            </div>

                            {index === emails.length - 1 && (
                                <button
                                    onClick={addEmail}
                                    className="text-blue-normal flex items-center gap-2 text-xs leading-[18px] font-medium"
                                >
                                    <Plus
                                        className="h-5 w-5"
                                        strokeWidth={1.5}
                                    />
                                    Add Another
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
