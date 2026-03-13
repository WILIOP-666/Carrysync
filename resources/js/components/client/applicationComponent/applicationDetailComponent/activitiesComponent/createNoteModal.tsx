import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import RichTextEditor from '@/components/RichTextEditor';
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { IconAssets } from '@/components/icon-assets';

interface CreateNoteModalProps {
    applicationId: string;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function CreateNoteModal({
    applicationId,
    isOpen,
    onClose,
    onSuccess,
}: CreateNoteModalProps) {
    const [title, setTitle]               = useState('');
    const [description, setDescription]   = useState('');
    const [loading, setLoading]           = useState(false);
    const [notification, setNotification] = useState<NotificationState | null>(null);
    const [editorKey, setEditorKey]       = useState(0);  // ← force-remount Lexical on open
    const drawerRef                       = useRef<HTMLDivElement>(null);
    const dismissTimer                    = useRef<ReturnType<typeof setTimeout> | null>(null);

    /* Reset form + remount Lexical editor each time drawer opens */
    useEffect(() => {
        if (isOpen) {
            setTitle('');
            setDescription('');
            setNotification(null);
            setEditorKey(k => k + 1);  // ← new key → RichTextEditor remounts clean
        }
    }, [isOpen]);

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

    const handleSubmit = async () => {
        if (!title.trim() || !description.trim()) {
            showNotification('error', 'Title and content are required.');
            return;
        }

        setLoading(true);

        try {
            await axios.post(`/client-applications/${applicationId}/activitynotes`, {
                title:       title.trim(),
                description: description.trim(),
                category:    'General',
            });

            showNotification('success', 'Note created successfully.');
            onSuccess?.();
            window.dispatchEvent(new CustomEvent('activityCreated'));

            /* Give the user a moment to see the banner before closing */
            setTimeout(onClose, 1200);
        } catch (err: any) {
            console.error('Error creating note:', err);
            const message = err.response?.data?.message || 'Failed to create note. Please try again.';
            showNotification('error', message);
        } finally {
            setLoading(false);
        }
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
                        <h2 className="text-sm font-semibold text-crm-grey-h1">Add Notes</h2>
                        <button type="button" onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 hover:bg-crm-main-fill-bg transition-colors cursor-pointer" aria-label="Close">
                            <IconAssets name="close-outline" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-5 space-y-5">

                        {/* Title Field */}
                        <div className="space-y-1.5">
                            <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                                Title <span className="text-crm-danger-400">*</span>
                            </label>
                            {/* Input with info icon inside */}
                            <div className="relative">
                                <Input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Title goes here"
                                    maxLength={255}
                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1
                                            placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal
                                            focus-visible:ring-crm-primary-normal/20"
                                />
                            </div>
                        </div>

                        {/* Rich Text Editor */}
                        <RichTextEditor
                            key={editorKey}
                            value={description}
                            onChange={setDescription}
                        />
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                        <Button
                            variant="ghost"
                            onClick={onClose}
                            disabled={loading}
                            className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal">
                            Cancel
                        </Button>
                        <Button
                            variant="default"
                            onClick={handleSubmit}
                            disabled={loading}>
                            {loading ? 'Saving…' : 'Save Note'}
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}