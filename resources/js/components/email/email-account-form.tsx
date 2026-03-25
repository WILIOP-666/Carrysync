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
import { X, HelpCircle, Upload, Image as ImageIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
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
  const [previews, setPreviews] = useState<Record<number, string>>({});

  const setFormData = (updates: Partial<FormData>) => {
    onFormDataChange({ ...formData, ...updates });
  };

  // Sample users for dropdown (fallback)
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
      const newFiles = Array.from(e.target.files);
      const newAttachments = [...formData.attachments, ...newFiles];

      // Buat preview URL hanya untuk file gambar
      const newPreviews: Record<number, string> = { ...previews };
      newFiles.forEach((file, idx) => {
        const globalIndex = formData.attachments.length + idx;
        if (file.type.startsWith('image/')) {
          const url = URL.createObjectURL(file);
          newPreviews[globalIndex] = url;
        }
      });

      setPreviews(newPreviews);
      setFormData({ attachments: newAttachments });
    }
  };

  const removeAttachment = (index: number) => {
    // Revoke URL preview jika ada
    if (previews[index]) {
      URL.revokeObjectURL(previews[index]);
    }

    const newPreviews = { ...previews };
    delete newPreviews[index];
    setPreviews(newPreviews);

    setFormData({
      attachments: formData.attachments.filter((_, i) => i !== index),
    });
  };

  // Cleanup semua object URL saat component unmount
  useEffect(() => {
    return () => {
      Object.values(previews).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  return (
    <div className="space-y-6">
      {/* Email Setup Section */}
      <div className="space-y-4 bg-white px-2 rounded-lg">
        <h3 className="font-semibold text-base text-gray-900">Email Setup</h3>
        <div className="grid grid-cols-3 gap-4 justify-items-between w-full">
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
            <Label htmlFor={`${idPrefix}displayName`} className="text-gray-700 font-medium">
              Display Name
            </Label>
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
          users={users}
          selectedFollowers={formData.selectedUsers}
          onAddFollower={(user: any) => addUser(user as any)}
          onRemoveFollower={(id: any) => removeUser(id as number)}
          placeholder="Search and add users"
        />
      </div>

      <hr className="border-gray-200" />

      {/* Company Email Signature Section */}
      <div className="space-y-4 bg-white p-6 rounded-lg">
        <h3 className="font-semibold text-base text-gray-900">Company Email Signature</h3>
        
        <div className="border-0">
          <RichTextEditor
            value={formData.emailSignature}
            onChange={(value) => setFormData({ emailSignature: value })}
          />
        </div>
      </div>

      <hr className="border-gray-200" />

      {/* Attachments Section dengan Preview Gambar */}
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
              accept="image/*,.pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {formData.attachments.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-medium">Selected Attachments:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {formData.attachments.map((file, index) => {
                const isImage = file.type.startsWith('image/');
                const previewUrl = previews[index];

                return (
                  <div
                    key={index}
                    className="relative bg-gray-50 rounded-lg overflow-hidden border border-gray-200 group hover:shadow-md transition-shadow"
                  >
                    {/* Area Preview */}
                    <div className="aspect-square relative bg-gray-100">
                      {isImage && previewUrl ? (
                        <img
                          src={previewUrl}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      ) : isImage ? (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-10 h-10 text-gray-400 animate-pulse" />
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                          <ImageIcon className="w-10 h-10 text-gray-400 mb-2" />
                          <p className="text-xs text-gray-600 font-medium truncate w-full">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {file.type.split('/')[1]?.toUpperCase() || 'FILE'}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Nama file + tombol hapus */}
                    <div className="p-2 flex items-center justify-between bg-white/90 backdrop-blur-sm">
                      <span className="text-xs text-gray-700 truncate max-w-[70%]">
                        {file.name}
                      </span>
                      <button
                        onClick={() => removeAttachment(index)}
                        className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export type { FormData };