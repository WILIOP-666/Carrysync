import { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import RichTextEditor from '@/components/RichTextEditor';
import { Button } from '@/components/ui/button';

interface Note {
    id: string;
    title: string;
    content: string;
    category: string;
    tags: string[];
    isPinned: boolean;
}

interface EditNoteModalProps {
    applicationId: string;
    note: Note;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    categories: string[];
}

export default function EditNoteModal({
    applicationId,
    note,
    isOpen,
    onClose,
    onSuccess,
    categories
}: EditNoteModalProps) {
    const allCategories = Array.from(new Set(categories));

    const [title, setTitle] = useState(note?.title || '');
    const [description, setDescription] = useState(note?.content || '');
    const [category, setCategory] = useState(note?.category || allCategories[0]);
    const [tags, setTags] = useState(note?.tags ? note.tags.join(', ') : '');
    const [isPinned, setIsPinned] = useState(note?.isPinned || false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (note) {
            setTitle(note.title);
            setDescription(note.content);
            setCategory(note.category);
            setTags(note.tags.join(', '));
            setIsPinned(note.isPinned);
        }
    }, [note?.id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim() || !description.trim()) {
            setError('Title and description are required');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const tagArray = tags
                .split(',')
                .map(tag => tag.trim())
                .filter(tag => tag.length > 0);

            await axios.put(`/client-applications/${applicationId}/notes/${note.id}`, {
                title: title.trim(),
                description: description.trim(),
                category,
                tags: tagArray,
                is_pinned: isPinned,
            });

            window.dispatchEvent(new CustomEvent('activityCreated'));
            onSuccess();
            onClose();
        } catch (err: any) {
            console.error('Error updating note:', err);
            setError(err.response?.data?.message || 'Failed to update note');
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
                                Edit Note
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
                                <RichTextEditor
                                    key={note?.id || 'new-editor'}
                                    value={description}
                                    onChange={(val) => setDescription(val)}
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
                                    id="edit-pin"
                                    checked={isPinned}
                                    onChange={(e) => setIsPinned(e.target.checked)}
                                    className="h-4 w-4 rounded border-crm-stroke-hard text-crm-primary-normal focus:ring-crm-primary-normal/20"
                                />
                                <label
                                    htmlFor="edit-pin"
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
                                {loading ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}