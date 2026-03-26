import { useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CreateNoteModalProps {
    applicationId: string;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    categories: string[];
}

export default function CreateNoteModal({
    applicationId,
    isOpen,
    onClose,
    onSuccess,
    categories
}: CreateNoteModalProps) {
    const allCategories = Array.from(new Set(categories));

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState(allCategories[0]);
    const [tags, setTags] = useState('');
    const [isPinned, setIsPinned] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim() || !description.trim()) {
            setError('Title and description are required');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await axios.post(`/client-applications/${applicationId}/notes`, {
                title: title.trim(),
                category,
                description: description.trim(),
                tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
                is_pinned: isPinned,
            });

            window.dispatchEvent(new CustomEvent('activityCreated'));
            onSuccess();
            
            // Reset form
            setTitle('');
            setDescription('');
            setCategory(categories[0] || 'General');
            setTags('');
            setIsPinned(false);
            
            onClose();
        } catch (err: any) {
            console.error('Error creating note:', err);
            setError(err.response?.data?.message || 'Failed to create note');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* ---------- Backdrop ---------- */}
            <div
                className={`fixed -inset-y-[100vh] -inset-x-[100vw] z-40 bg-crm-backdrop-60/60 transition-opacity duration-300 ${
                    isOpen
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                }`}
                onClick={onClose}
            />

            {/* ---------- Drawer ---------- */}
            <div
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-160 transform flex-col rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl transition-transform duration-300 ease-in-out ${
                    isOpen ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                }`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <div className="flex items-center gap-2.5">
                            <h2 className="text-sm font-semibold text-crm-grey-h1">
                                Create New Note
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Body */}
                    <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                        <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-5">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-crm-grey-h2">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Enter note title..."
                                    className="w-full rounded-lg border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-sm text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-1 focus-visible:ring-crm-primary-normal/20 focus-visible:outline-none"
                                    maxLength={255}
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-crm-grey-h2">
                                    Category
                                </label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full rounded-lg border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-sm text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-1 focus-visible:ring-crm-primary-normal/20 focus-visible:outline-none"
                                >
                                    {allCategories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-crm-grey-h2">
                                    Content
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={6}
                                    placeholder="Write your note here..."
                                    className="w-full rounded-lg border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-sm text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-1 focus-visible:ring-crm-primary-normal/20 focus-visible:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-crm-grey-h2">
                                    Tags
                                </label>
                                <input
                                    type="text"
                                    value={tags}
                                    onChange={(e) => setTags(e.target.value)}
                                    placeholder="Add tags separated by commas..."
                                    className="w-full rounded-lg border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-sm text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-1 focus-visible:ring-crm-primary-normal/20 focus-visible:outline-none"
                                />
                                <p className="mt-1 text-xs text-gray-500">
                                    Example: urgent, follow-up, important
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="pin"
                                    checked={isPinned}
                                    onChange={(e) => setIsPinned(e.target.checked)}
                                    className="h-4 w-4 rounded border-crm-stroke-hard text-crm-primary-normal focus:ring-crm-primary-normal/20"
                                />
                                <label
                                    htmlFor="pin"
                                    className="text-sm text-crm-grey-h2"
                                >
                                    Pin this note
                                </label>
                            </div>

                            {error && (
                                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={onClose}
                                disabled={loading}
                                className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="default"
                                disabled={loading}
                            >
                                {loading ? 'Creating...' : 'Create Note'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}