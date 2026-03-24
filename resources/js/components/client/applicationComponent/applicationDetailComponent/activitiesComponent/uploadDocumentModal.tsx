import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import { Button } from '@/components/ui/button';
import { IconAssets } from '@/components/icon-assets';

interface UploadDocumentsModalProps {
    applicationId: string;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function UploadDocumentsModal({
    applicationId,
    isOpen,
    onClose,
    onSuccess
}: UploadDocumentsModalProps) {
    const [files, setFiles]               = useState<File[]>([]);
    const [loading, setLoading]           = useState(false);
    const [notification, setNotification] = useState<NotificationState | null>(null);
    const [requirements, setRequirements] = useState<{name: string, stageTitle: string}[]>([]);
    const [fileRequirements, setFileRequirements] = useState<Record<number, string>>({});
    const drawerRef                       = useRef<HTMLDivElement>(null);
    const dismissTimer                    = useRef<ReturnType<typeof setTimeout> | null>(null);

    /* Reset form on open */
    useEffect(() => {
        if (isOpen) {
            setFiles([]);
            setNotification(null);
            setFileRequirements({});
            fetchRequirements();
        }
    }, [isOpen]);

    const fetchRequirements = async () => {
        try {
            const response = await axios.get(`/client-applications/${applicationId}/documents`);
            // Get all pending requirements across all stages
            const pendingReqs: {name: string, stageTitle: string}[] = [];
            response.data.stages.forEach((stage: any) => {
                stage.checklists.forEach((item: any) => {
                    if (!item.completed && item.is_requirement) {
                        pendingReqs.push({
                            name: item.name,
                            stageTitle: stage.title
                        });
                    }
                });
            });
            setRequirements(pendingReqs);
        } catch (error) {
            console.error('Error fetching requirements:', error);
        }
    };

    /* Close on Escape */
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    /* Auto-dismiss notification after 4 s */
    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });

        if (dismissTimer.current) clearTimeout(dismissTimer.current);
        dismissTimer.current = setTimeout(() => setNotification(null), 4000);
    };

    /* Cleanup timer on unmount */
    useEffect(() => () => {
        if (dismissTimer.current) clearTimeout(dismissTimer.current);
    }, []);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(e.target.files || []);

        // Validate file sizes (10MB max per file)
        const invalidFiles = selectedFiles.filter(file => file.size > 10 * 1024 * 1024);

        if (invalidFiles.length > 0) {
            showNotification('error', `Some files exceed 10MB: ${invalidFiles.map(f => f.name).join(', ')}`);
            return;
        }

        setFiles(prev => [...prev, ...selectedFiles]);
    };

    const handleUpload = async () => {
        if (files.length === 0) {
            showNotification('error', 'Please select at least one file');
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            files.forEach((file, index) => {
                formData.append('documents[]', file);
                if (fileRequirements[index]) {
                    formData.append(`checklist_items[${index}]`, fileRequirements[index]);
                }
            });

            await axios.post(`/client-applications/${applicationId}/activitydocuments`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            showNotification('success', 'Documents uploaded successfully.');
            onSuccess?.();
            window.dispatchEvent(new CustomEvent('activityCreated'));
            
            /* Give the user a moment to see the banner before closing */
            setTimeout(onClose, 1200);
        } catch (err: any) {
            console.error('Error uploading documents:', err);
            const message = err.response?.data?.message || 'Failed to upload documents';
            showNotification('error', message);
        } finally {
            setLoading(false);
        }
    };

    const removeFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <>
            {/* Banner Notification — floats above everything */}
            <BannerNotification
                notification={notification}
                onClose={() => setNotification(null)}
            />

            {/* ---------- Backdrop ---------- */}
            <div
                className={`fixed inset-0 z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${
                    isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
            />

            {/* ---------- Drawer ---------- */}
            <div
                ref={drawerRef}
                className={`fixed top-2 bottom-2 right-2 z-50 h-[calc(100vh-16px)] w-full max-w-160 bg-crm-main-fill-bg p-4 shadow-2xl
                            flex flex-col rounded-lg transform transition-transform duration-300 ease-in-out ${
                    isOpen ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                }`}>
                <div className="bg-white rounded-lg h-full flex flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-crm-stroke-light">
                        <h2 className="text-sm font-semibold text-crm-grey-h1">Upload from your devices</h2>
                        <button type="button" onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 hover:bg-crm-main-fill-bg transition-colors cursor-pointer" aria-label="Close">
                            <IconAssets name="close-outline" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-5 space-y-5">
                        <div className="space-y-1.5">
                            <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                Select Files <span className="text-crm-danger-400">*</span>
                            </label>
                            
                            {/* Upload Zone */}
                            <label className="flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-crm-stroke-hard bg-crm-grey-light-input hover:bg-crm-main-fill-bg transition-colors">
                                <div className="p-3 rounded-full bg-crm-main-fill-bg mb-2">
                                    <IconAssets name="upload-outline" className="w-6 h-6 text-crm-grey-h4" />
                                </div>
                                <p className="text-sm text-crm-primary-normal font-medium">
                                    Click to upload <span className="text-crm-grey-h4 font-normal">or drag and drop</span>
                                </p>
                                <p className="text-xs text-crm-grey-h4 mt-1">PDF, DOC, TXT, JPG, PNG (Max 10MB per file)</p>
                                <input
                                    type="file"
                                    multiple
                                    onChange={handleFileSelect}
                                    className="hidden"
                                    accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                                />
                            </label>
                        </div>

                        {/* File List */}
                        {files.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-xs font-semibold text-crm-grey-h4 uppercase tracking-wider">
                                    Selected Files ({files.length})
                                </h3>
                                <div className="space-y-2">
                                    {files.map((file, index) => (
                                            <div
                                                key={index}
                                                className="flex flex-col gap-3 rounded-xl border border-crm-stroke-light bg-white p-3 shadow-sm transition-all hover:border-crm-primary-normal/30">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex items-center justify-center rounded-lg">
                                                            <IconAssets 
                                                                name={(() => {
                                                                    const ext = file.name.split('.').pop()?.toLowerCase();
                                                                    if (ext === 'pdf') return 'pdf_primary';
                                                                    if (ext === 'doc') return 'doc_primary';
                                                                    if (ext === 'docx') return 'docx_primary';
                                                                    if (ext === 'xls' || ext === 'xlsx') return 'xls_primary';
                                                                    return 'pdf_primary';
                                                                })()} 
                                                                className="w-10 h-10 text-crm-grey-h3" 
                                                            />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-crm-grey-h1 truncate max-w-64">
                                                                {file.name}
                                                            </p>
                                                            <p className="text-xs text-crm-grey-h4">
                                                                {formatFileSize(file.size)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button onClick={() => removeFile(index)} className="p-2 cursor-pointer text-crm-grey-h4 rounded-full transition-colors hover:bg-crm-danger-400/10 hover:text-crm-danger-400" title="Remove file">
                                                        <IconAssets name="close-outline" className="w-5 h-5" />
                                                    </button>
                                                </div>

                                                {/* Requirement Selector */}
                                                <div className="pt-2 border-t border-crm-stroke-light">
                                                    <label className="block text-xs font-bold text-crm-grey-h4 uppercase tracking-wider mb-1.5">
                                                        Associate with Requirement
                                                    </label>
                                                    <select 
                                                        value={fileRequirements[index] || ''} 
                                                        onChange={(e) => setFileRequirements(prev => ({...prev, [index]: e.target.value}))}
                                                        className="w-full text-[13px] rounded-lg border border-crm-stroke-light bg-crm-grey-light-input py-2 px-3 focus:ring-1 focus:ring-crm-primary-normal focus:border-crm-primary-normal outline-none transition-all cursor-pointer">
                                                        <option value="">No Stage Requirement (Custom Upload)</option>
                                                        {requirements.map((req, i) => (
                                                            <option key={i} value={req.name}>
                                                                [{req.stageTitle}] {req.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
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
                            onClick={handleUpload}
                            disabled={loading || files.length === 0}
                        >
                            {loading ? 'Uploading…' : `Upload ${files.length} ${files.length === 1 ? 'File' : 'Files'}`}
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}