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
import { FollowerSelector } from '../common/FollowerSelector';
import RichTextEditor from '../RichTextEditor';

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
                
                <FollowerSelector
                    label="Select Users *"
                    hint="Users who can access this email account"
                    users={users} // Daftar semua user yang tersedia
                    selectedFollowers={formData.selectedUsers} // Data user yang sudah dipilih
                    onAddFollower={(user : any) => addUser(user as any)} 
                    onRemoveFollower={(id : any) => removeUser(id as number)}
                    placeholder="Search and add users"
                />
            </div>

            <hr className="border-gray-200" />

            {/* Company Email Signature Section */}
            {/* Company Email Signature Section */}
            <div className="space-y-4 bg-white p-6 rounded-lg">
                <h3 className="font-semibold text-base text-gray-900">Company Email Signature</h3>
                
                {/* Memanggil komponen Lexical RichTextEditor */}
                <div className="border-0">
                    <RichTextEditor
                        value={formData.emailSignature}
                        onChange={(value) => setFormData({ emailSignature: value })}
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
