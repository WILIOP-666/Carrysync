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
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { X, HelpCircle, Upload } from 'lucide-react';
import { useState } from 'react';

interface FormData {
    emailId: string;
    displayName: string;
    enableEmailStatus: boolean;
    incomingEmailsRule: 'all' | 'nipuna';
    selectedUsers: Array<{ id: number; name: string }>;
    emailSignature: string;
    attachments: File[];
}

interface EmailAccountFormProps {
    formData: FormData;
    onFormDataChange: (data: FormData) => void;
    idPrefix?: string;
    availableUsers?: Array<{ id: number; name: string }>;
}

export function EmailAccountForm({
    formData,
    onFormDataChange,
    idPrefix = '',
    availableUsers = [],
}: EmailAccountFormProps) {
    const [showUserSelect, setShowUserSelect] = useState(false);
    const [userSearch, setUserSearch] = useState('');

    const setFormData = (updates: Partial<FormData>) => {
        onFormDataChange({ ...formData, ...updates });
    };

    // Sample users for dropdown
    const fallbackUsers = [
        { id: 1, name: 'John Doe' },
        { id: 2, name: 'Jane Smith' },
        { id: 3, name: 'Bob Johnson' },
        { id: 4, name: 'Alice Brown' },
        { id: 5, name: 'Charlie Wilson' },
    ];

    const users = availableUsers.length > 0 ? availableUsers : fallbackUsers;

    const filteredUsers = users.filter(
        (user) =>
            user.name.toLowerCase().includes(userSearch.toLowerCase()) &&
            !formData.selectedUsers.some((u) => u.id === user.id)
    );

    const addUser = (user: { id: number; name: string }) => {
        setFormData({
            selectedUsers: [...formData.selectedUsers, user],
        });
        setUserSearch('');
    };

    const removeUser = (userId: number) => {
        setFormData({
            selectedUsers: formData.selectedUsers.filter((u) => u.id !== userId),
        });
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFormData({
                attachments: [...formData.attachments, ...Array.from(e.target.files)],
            });
        }
    };

    const removeAttachment = (index: number) => {
        setFormData({
            attachments: formData.attachments.filter((_, i) => i !== index),
        });
    };

    return (
        <div className="space-y-6">
            {/* Email Setup Section */}
            <div className="space-y-4 bg-white px-2 rounded-lg">
                <h3 className="font-semibold text-base text-gray-900">Email Setup</h3>
                <div className="grid grid-cols-3 gap-4 justify-items-end">
                    <div className="space-y-2 w-auto">
                        <Label htmlFor={`${idPrefix}emailId`} className="text-gray-700 font-medium">
                            Email ID <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id={`${idPrefix}emailId`}
                            type="email"
                            value={formData.emailId}
                            onChange={(e) => setFormData({ emailId: e.target.value })}
                            placeholder="example@gmail.com"
                            required
                        />
                    </div>
                    <div className="space-y-2 w-auto">
                        <Label htmlFor={`${idPrefix}displayName`} className="text-gray-700 font-medium">Display Name</Label>
                        <Input
                            id={`${idPrefix}displayName`}
                            value={formData.displayName}
                            onChange={(e) => setFormData({ displayName: e.target.value })}
                            placeholder="Your Company Name"
                        />
                        <p className="text-xs text-gray-500">
                            The recipient will see the display name as sender's name.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 mb-4">
                        <Switch
                            id={`${idPrefix}enableEmailStatus`}
                            checked={formData.enableEmailStatus}
                            onCheckedChange={(checked) => setFormData({ enableEmailStatus: checked })}
                        />
                        <Label htmlFor={`${idPrefix}enableEmailStatus`} className="font-medium text-gray-700">
                            Enable Email Status
                        </Label>
                    </div>
                </div>
            </div>

            <hr className="border-gray-200" />

            {/* Incoming Emails Section */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base text-gray-900">Incoming Emails</h3>
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <input
                            type="radio"
                            id={`${idPrefix}allowAll`}
                            name={`${idPrefix}incomingEmails`}
                            value="all"
                            checked={formData.incomingEmailsRule === 'all'}
                            onChange={() => setFormData({ incomingEmailsRule: 'all' })}
                            className="w-4 h-4"
                        />
                        <Label htmlFor={`${idPrefix}allowAll`} className="font-normal text-gray-700 cursor-pointer">
                            Allow all inbox emails
                        </Label>
                    </div>
                    <div className="flex items-center gap-3">
                        <input
                            type="radio"
                            id={`${idPrefix}allowNipuna`}
                            name={`${idPrefix}incomingEmails`}
                            value="nipuna"
                            checked={formData.incomingEmailsRule === 'nipuna'}
                            onChange={() => setFormData({ incomingEmailsRule: 'nipuna' })}
                            className="w-4 h-4"
                        />
                        <Label htmlFor={`${idPrefix}allowNipuna`} className="font-normal text-gray-700 cursor-pointer">
                            Allow only Nipuna associated emails
                        </Label>
                    </div>
                </div>
            </div>

            <hr className="border-gray-200" />

            {/* User Sharing Section */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base text-gray-900">User Sharing</h3>
                <div className="space-y-2">
                    <Label htmlFor={`${idPrefix}selectUsers`} className="text-gray-700 font-medium">
                        Select Users <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                        <Input
                            id={`${idPrefix}selectUsers`}
                            placeholder="Add users"
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                            onFocus={() => setShowUserSelect(true)}
                            onBlur={() => setTimeout(() => setShowUserSelect(false), 200)}
                        />
                        {showUserSelect && userSearch && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-md shadow-lg z-10">
                                {filteredUsers.length > 0 ? (
                                    <ul className="max-h-40 overflow-y-auto">
                                        {filteredUsers.map((user) => (
                                            <li
                                                key={user.id}
                                                onClick={() => addUser(user)}
                                                className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm text-gray-700"
                                            >
                                                {user.name}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="px-3 py-2 text-sm text-gray-500">
                                        No users found
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    {formData.selectedUsers.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                            {formData.selectedUsers.map((user) => (
                                <Badge key={user.id} variant="secondary" className="gap-1">
                                    {user.name}
                                    <X
                                        className="w-3 h-3 cursor-pointer"
                                        onClick={() => removeUser(user.id)}
                                    />
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <hr className="border-gray-200" />

            {/* Company Email Signature Section */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base text-gray-900">Company Email Signature</h3>
                <div className="border rounded-lg">
                    {/* Toolbar */}
                    <div className="flex items-center flex-wrap gap-1 p-3 border-b bg-gray-50 rounded-t-lg">
                        <button className="p-1.5 hover:bg-gray-200 rounded" title="Bold">
                            <strong>B</strong>
                        </button>
                        <button className="p-1.5 hover:bg-gray-200 rounded italic" title="Italic">
                            I
                        </button>
                        <button className="p-1.5 hover:bg-gray-200 rounded underline" title="Underline">
                            U
                        </button>
                        <div className="w-px h-6 bg-gray-300 mx-1" />
                        <button className="p-1.5 hover:bg-gray-200 rounded text-sm" title="Heading">
                            H
                        </button>
                        <div className="w-px h-6 bg-gray-300 mx-1" />
                        <button className="p-1.5 hover:bg-gray-200 rounded" title="Align Left">
                            ≡
                        </button>
                        <button className="p-1.5 hover:bg-gray-200 rounded" title="Align Center">
                            ⫶
                        </button>
                        <button className="p-1.5 hover:bg-gray-200 rounded" title="Align Right">
                            ≡
                        </button>
                        <div className="w-px h-6 bg-gray-300 mx-1" />
                        <button className="p-1.5 hover:bg-gray-200 rounded" title="Link">
                            🔗
                        </button>
                        <button className="p-1.5 hover:bg-gray-200 rounded" title="Image">
                            🖼
                        </button>
                        <button className="p-1.5 hover:bg-gray-200 rounded" title="Quote">
                            "
                        </button>
                    </div>
                    {/* Editor */}
                    <textarea
                        value={formData.emailSignature}
                        onChange={(e) => setFormData({ emailSignature: e.target.value })}
                        placeholder="Insert text here…"
                        className="w-full h-40 p-3 border-0 focus:outline-none focus:ring-0 resize-none"
                    />
                </div>
            </div>

            <hr className="border-gray-200" />

            {/* Attachments Section */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-base text-gray-900">Upload Attachments</h3>
                    <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
                </div>
                <div className="border-2 border-dashed rounded-lg p-6 text-center hover:bg-gray-50 transition-colors">
                    <label htmlFor={`${idPrefix}attachments`} className="cursor-pointer">
                        <div className="flex flex-col items-center gap-2">
                            <Upload className="w-6 h-6 text-muted-foreground" />
                            <div>
                                <span className="text-sm text-primary font-medium">Click to upload</span>
                                <span className="text-sm text-muted-foreground"> or drag and drop</span>
                            </div>
                            <p className="text-xs text-muted-foreground">PNG, JPG, PDF (max. 10MB)</p>
                        </div>
                        <input
                            id={`${idPrefix}attachments`}
                            type="file"
                            multiple
                            onChange={handleFileUpload}
                            className="hidden"
                        />
                    </label>
                </div>
                {formData.attachments.length > 0 && (
                    <div className="space-y-2">
                        <p className="text-sm font-medium">Selected Attachments:</p>
                        <div className="space-y-1">
                            {formData.attachments.map((file, index) => (
                                <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                    <span className="text-sm text-gray-700">{file.name}</span>
                                    <button
                                        onClick={() => removeAttachment(index)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export type { FormData };
