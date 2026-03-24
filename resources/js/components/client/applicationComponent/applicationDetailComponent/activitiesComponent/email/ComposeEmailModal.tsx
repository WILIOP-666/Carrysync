import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import RichTextEditor from '@/components/RichTextEditor';
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { IconAssets } from '@/components/icon-assets';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Info, X } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import ContactSelect, { ContactOption } from './ContactSelect';

interface ComposeEmailModalProps {
    applicationId: string;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function ComposeEmailModal({
    applicationId,
    isOpen,
    onClose,
    onSuccess,
}: ComposeEmailModalProps) {
    const { auth } = usePage<any>().props;
    const userEmail = auth?.user?.email || 'user@example.com';

    const [fromEmail, setFromEmail] = useState(userEmail);
    const [selectedToItems, setSelectedToItems] = useState<ContactOption[]>([]);
    const [selectedCcItems, setSelectedCcItems] = useState<ContactOption[]>([]);
    const [sendIndividual, setSendIndividual] = useState(false);
    const [template, setTemplate] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [files, setFiles] = useState<File[]>([]);

    const toIds = selectedToItems.map(item => item.id);
    const ccIds = selectedCcItems.map(item => item.id);

    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState<NotificationState | null>(null);
    const [editorKey, setEditorKey] = useState(0);

    const drawerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // State baru khusus untuk menampung error validasi inline (tambahkan message)
    const [formErrors, setFormErrors] = useState<{ to?: string; subject?: string; message?: string }>({});

    // Reset form on open
    useEffect(() => {
        if (isOpen) {
            setFromEmail(userEmail);
            setSelectedToItems([]);
            setSelectedCcItems([]);
            setSendIndividual(false);
            setTemplate('');
            setSubject('');
            setMessage('');
            setFiles([]);
            setNotification(null);
            setFormErrors({}); // ← Reset error saat modal dibuka
            setEditorKey(k => k + 1);
        }
    }, [isOpen, userEmail]);

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    // Banner notification logic
    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        if (dismissTimer.current) clearTimeout(dismissTimer.current);
        dismissTimer.current = setTimeout(() => setNotification(null), 4000);
    };

    useEffect(() => () => {
        if (dismissTimer.current) clearTimeout(dismissTimer.current);
    }, []);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setFiles(prevFiles => [...prevFiles, ...Array.from(event.target.files || [])]);
        }
    };

    const removeFile = (indexToRemove: number) => {
        setFiles(prevFiles => prevFiles.filter((_, index) => index !== indexToRemove));
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            setFiles(prevFiles => [...prevFiles, ...Array.from(e.dataTransfer.files)]);
            e.dataTransfer.clearData();
        }
    };

    const handleSubmit = async () => {
        setFormErrors({}); // Reset error sebelum validasi

        const errors: { to?: string; subject?: string; message?: string } = {};

        if (selectedToItems.length === 0) {
            errors.to = 'Recipient(s) in "To" field are required.';
        }
        
        if (!subject.trim()) {
            errors.subject = 'Subject is required.';
        }

        // Membersihkan tag HTML dari Rich Text Editor untuk mengecek apakah pesan benar-benar kosong
        const strippedMessage = message.replace(/(<([^>]+)>)/gi, "").trim();
        if (!strippedMessage) {
            errors.message = 'Message is required.';
        }

        // Hentikan proses jika ada error dan tampilkan di bawah field
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('subject', subject);
        formData.append('body', message);
        formData.append('to_recipients', JSON.stringify(selectedToItems));
        formData.append('cc_recipients', JSON.stringify(selectedCcItems));
        
        files.forEach((file) => {
            formData.append('attachments[]', file);
        });

        try {
            const url = `/client-applications/${applicationId}/emails`;
            await axios.post(url, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            showNotification('success', 'Email sent successfully.');
            onSuccess?.();
            window.dispatchEvent(new CustomEvent('activityCreated'));
            setTimeout(onClose, 1200);
        } catch (err: any) {
            console.error('Error sending email:', err);
            
            // Tangkap error validasi dari Laravel (jika lolos dari frontend)
            if (err.response?.status === 422 && err.response?.data?.errors) {
                const backendErrors = err.response.data.errors;
                setFormErrors({
                    to: backendErrors.to_recipients ? backendErrors.to_recipients[0] : undefined,
                    subject: backendErrors.subject ? backendErrors.subject[0] : undefined,
                    message: backendErrors.body ? backendErrors.body[0] : undefined, // Asumsi field backend bernama 'body'
                });
            } else {
                const errorMsg = err.response?.data?.message || 'Failed to send email.';
                showNotification('error', errorMsg); // Error server yang umum tetap pakai banner
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <BannerNotification
                notification={notification}
                onClose={() => setNotification(null)}
            />

            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div
                ref={drawerRef}
                className={`fixed top-2 bottom-2 right-2 z-50 h-[calc(100vh-16px)] w-full max-w-2xl bg-crm-main-fill-bg p-4 shadow-2xl
                            flex flex-col rounded-lg transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                    }`}>
                <div className="bg-white rounded-lg h-full flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                        <div className="flex flex-col">
                            <h2 className="text-lg font-semibold text-gray-900">Compose Email</h2>
                            <p className="text-xs text-gray-500 italic mt-0.5">* fields are mandatory.</p>
                        </div>
                        <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition-colors" aria-label="Close">
                            <X size={18} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4 space-y-3">

                        {/* From */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                                From <span className="text-red-500">*</span>
                            </label>
                            <Input
                                disabled
                                value={fromEmail}
                                className="bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed h-9"
                            />
                        </div>

                        {/* To */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                                To <span className="text-red-500">*</span>
                            </label>
                            <div className={`rounded-lg transition-colors ${formErrors.to ? 'border border-red-500 ring-1 ring-red-500/20' : ''}`}>
                                <ContactSelect
                                    selectedIds={toIds}
                                    selectedItems={selectedToItems}
                                    onChange={(ids, items) => {
                                        setSelectedToItems(items);
                                        if (formErrors.to) setFormErrors({ ...formErrors, to: undefined });
                                    }}
                                    placeholder=""
                                />
                            </div>
                            {formErrors.to && (
                                <p className="text-sm text-red-500">{formErrors.to}</p>
                            )}
                        </div>

                        {/* CC */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                                CC
                            </label>
                            <ContactSelect
                                selectedIds={ccIds}
                                selectedItems={selectedCcItems}
                                onChange={(ids, items) => setSelectedCcItems(items)}
                                placeholder=""
                            />
                        </div>

                        {/* Send Individual Checkbox */}
                        <div className="flex items-center justify-between pt-0 pb-1">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={sendIndividual}
                                    onChange={(e) => setSendIndividual(e.target.checked)}
                                    className="rounded border-gray-300 text-crm-blue-normal focus:ring-crm-blue-normal h-4 w-4"
                                />
                                <span className="text-sm italic text-gray-700 font-medium">Send Individual</span>
                            </label>
                            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                <Info size={14} />
                                <span>Placeholders will only work when send individual option is enabled.</span>
                            </div>
                        </div>

                        {/* Subject */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                                Subject <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="text"
                                value={subject}
                                onChange={(e) => {
                                    setSubject(e.target.value);
                                    if (formErrors.subject) setFormErrors({ ...formErrors, subject: undefined });
                                }}
                                className={`h-9 transition-colors ${
                                    formErrors.subject 
                                        ? 'border-red-500 focus-visible:border-red-500 focus-visible:ring-1 focus-visible:ring-red-500' 
                                        : 'border-gray-200 focus-visible:border-crm-primary-normal focus-visible:ring-1 focus-visible:ring-crm-primary-normal'
                                }`}
                            />
                            {formErrors.subject && (
                                <p className="text-sm text-red-500">{formErrors.subject}</p>
                            )}
                        </div>

                        {/* Message / Rich Text */}
                        <div className="space-y-1 flex flex-col min-h-[140px]">
                            {/* Tambahkan bintang merah untuk Message */}
                            <label className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                                Message <span className="text-red-500">*</span>
                            </label>
                            <div className={`flex-1 flex flex-col rounded-lg transition-colors ${formErrors.message ? 'border border-red-500 ring-1 ring-red-500/20' : ''}`}>
                                <RichTextEditor
                                    key={editorKey}
                                    value={message}
                                    onChange={(val) => {
                                        setMessage(val);
                                        if (formErrors.message) setFormErrors({ ...formErrors, message: undefined });
                                    }}
                                />
                            </div>
                            {formErrors.message && (
                                <p className="text-sm text-red-500">{formErrors.message}</p>
                            )}
                        </div>

                        {/* Attachments Section */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                                Attachments
                            </label>
                            
                            {/* Upload Zone */}
                            <label 
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`flex h-20 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all ${
                                    isDragging 
                                    ? 'border-crm-primary-normal bg-crm-primary-normal/5 shadow-inner' 
                                    : 'border-crm-stroke-hard bg-crm-grey-light-input hover:bg-crm-main-fill-bg'
                                }`}
                            >
                                <div className={`p-1.5 rounded-full mb-1 transition-colors ${isDragging ? 'bg-crm-primary-normal/20' : 'bg-crm-main-fill-bg'}`}>
                                    <IconAssets 
                                        name="upload-outline" 
                                        className={`w-5 h-5 transition-colors ${isDragging ? 'text-crm-primary-normal' : 'text-crm-grey-h4'}`} 
                                    />
                                </div>
                                <p className={`text-xs font-medium transition-colors ${isDragging ? 'text-crm-primary-normal' : 'text-crm-primary-normal'}`}>
                                    {isDragging ? 'Drop files here' : <>Click to upload <span className="text-crm-grey-h4 font-normal">or drag and drop</span></>}
                                </p>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    multiple
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                            </label>

                            {files.length > 0 && (
                                <div className="space-y-2">
                                    {files.map((file, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between rounded-lg border border-crm-stroke-light bg-white p-2.5 shadow-sm transition-all hover:border-crm-primary-normal/30">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className="flex items-center justify-center p-1.5 rounded-md bg-white border border-gray-100 shadow-sm shrink-0">
                                                    <IconAssets
                                                        name={(() => {
                                                            const ext = file.name.split('.').pop()?.toLowerCase();
                                                            if (ext === 'pdf') return 'pdf_primary';
                                                            if (ext === 'doc' || ext === 'docx') return 'doc_primary';
                                                            if (ext === 'xls' || ext === 'xlsx') return 'xls_primary';
                                                            return 'pdf_primary';
                                                        })()}
                                                        className="w-5 h-5 text-crm-grey-h3"
                                                    />
                                                </div>
                                                <div className="overflow-hidden">
                                                    <p className="text-[13px] font-medium text-crm-grey-h1 truncate max-w-64">
                                                        {file.name}
                                                    </p>
                                                    <p className="text-[11px] text-crm-grey-h4">
                                                        {formatFileSize(file.size)}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => removeFile(index)}
                                                className="p-1.5 cursor-pointer text-crm-grey-h4 rounded-full transition-colors hover:bg-crm-danger-400/10 hover:text-crm-danger-400 shrink-0"
                                                title="Remove file"
                                            >
                                                <IconAssets name="close-outline" className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4 bg-white">
                        <Button
                            variant="ghost"
                            onClick={onClose}
                            disabled={loading}
                            className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal"
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="default"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? 'Sending...' : 'Send'}
                        </Button>
                    </div>
                </div>
            </div >
        </>
    );
}