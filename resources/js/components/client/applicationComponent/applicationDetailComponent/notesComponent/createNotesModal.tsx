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
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState(categories[0] || 'General');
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

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-crm-backdrop-60/60 transition-opacity duration-300">
            <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between border-b border-crm-stroke-light pb-4">
                    <h3 className="text-lg font-semibold text-crm-grey-h1">
                        Create New Note
                    </h3>
                    <button
                        onClick={onClose}
                        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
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
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                                <option value="General">General</option>
                                <option value="Meeting Notes">Meeting Notes</option>
                                <option value="Document Review">Document Review</option>
                                <option value="Finance">Finance</option>
                                <option value="Application">Application</option>
                                <option value="Requirements">Requirements</option>
                                <option value="Communication">Communication</option>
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

                    <div className="mt-6 flex justify-end gap-3 border-t border-crm-stroke-light pt-4">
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
    );
}