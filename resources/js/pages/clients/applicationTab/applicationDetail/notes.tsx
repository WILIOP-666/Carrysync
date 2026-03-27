import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Plus, Search, Star, Edit2, Trash2, Pin } from 'lucide-react';
import { Skeleton } from '@mui/material';
import { Button } from '@/components/ui/button';
import { useConfirmation } from '@/contexts/ConfirmationContext';
import { useNotification } from '@/contexts/NotificationContext';
import CreateNoteModal from '../../../../components/client/applicationComponent/applicationDetailComponent/notesComponent/createNotesModal';
import EditNoteModal from '../../../../components/client/applicationComponent/applicationDetailComponent/notesComponent/editNotesModal';

interface Note {
    id: string;
    title: string;
    content: string;
    author: string;
    authorInitials: string;
    createdDate: string;
    updatedDate: string;
    lastModified: string;
    category: string;
    tags: string[];
    isPinned: boolean;
}

interface NotesProps {
    applicationId: string;
}

export default function Notes({ applicationId }: NotesProps) {
    const { confirm: confirmAction } = useConfirmation();
    const { showNotification } = useNotification();
    const [notes, setNotes] = useState<Note[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [stats, setStats] = useState({ total_notes: 0, pinned_notes: 0, categories: 0 });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [showNewNoteModal, setShowNewNoteModal] = useState(false);
    const [editingNote, setEditingNote] = useState<Note | null>(null);

    useEffect(() => {
        fetchNotes();

        const handleActivityUpdate = () => {
            fetchNotes();
        };

        window.addEventListener('activityCreated', handleActivityUpdate);

        return () => {
            window.removeEventListener('activityCreated', handleActivityUpdate);
        };
    }, [applicationId]);

    const fetchNotes = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/client-applications/${applicationId}/notes`);
            setNotes(response.data.notes);
            setCategories(['all', ...response.data.categories]);
            setStats(response.data.stats);
        } catch (error) {
            console.error('Error fetching notes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTogglePin = async (noteId: string) => {
        // Optimistic UI update
        setNotes(currentNotes =>
            currentNotes.map(n =>
                n.id === noteId ? { ...n, isPinned: !n.isPinned } : n
            )
        );
        try {
            await axios.post(`/client-applications/${applicationId}/notes/${noteId}/toggle-pin`);
            // Refresh notes data silently in the background
            const response = await axios.get(`/client-applications/${applicationId}/notes`);
            setNotes(response.data.notes);
            setCategories(['all', ...response.data.categories]);
            setStats(response.data.stats);
        } catch (error) {
            // Revert on failure
            setNotes(currentNotes =>
                currentNotes.map(n =>
                    n.id === noteId ? { ...n, isPinned: !n.isPinned } : n
                )
            );
            console.error('Error toggling pin:', error);
            showNotification('error', 'Failed to update pin status');
        }
    };

    const handleDeleteNote = async (noteId: string) => {
        confirmAction({
            title: 'Delete Note',
            description: 'Are you sure you want to delete this note? This action cannot be undone.',
            confirmText: 'Delete',
            variant: 'destructive',
            onConfirm: async () => {
                try {
                    await axios.delete(`/client-applications/${applicationId}/notes/${noteId}`);
                    fetchNotes();
                    showNotification('success', 'Note deleted successfully');
                } catch (error) {
                    console.error('Error deleting note:', error);
                    showNotification('error', 'Failed to delete note');
                }
            }
        });
    };

    const filteredNotes = notes.filter((note) => {
        const matchesSearch =
            note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter =
            selectedFilter === 'all' || note.category === selectedFilter;
        return matchesSearch && matchesFilter;
    });

    const pinnedNotes = filteredNotes.filter((note) => note.isPinned);
    const regularNotes = filteredNotes.filter((note) => !note.isPinned);

    const getAvatarColor = (index: number) => {
        const colors = [
            'from-purple-400 to-pink-400',
            'from-blue-400 to-cyan-400',
            'from-green-400 to-teal-400',
            'from-yellow-400 to-orange-400',
            'from-pink-400 to-red-400',
        ];
        return colors[index % colors.length];
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Skeleton width={120} height={32} />
                        <Skeleton width={250} height={20} />
                    </div>
                    <Skeleton variant="rounded" width={110} height={40} />
                </div>
                <div className="flex gap-4">
                    <Skeleton className="flex-1" height={40} />
                    <Skeleton width={150} height={40} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <Skeleton variant="rounded" height={80} />
                    <Skeleton variant="rounded" height={80} />
                    <Skeleton variant="rounded" height={80} />
                </div>
                <div className="space-y-4">
                    <Skeleton variant="rounded" height={120} />
                    <Skeleton variant="rounded" height={120} />
                    <Skeleton variant="rounded" height={120} />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Notes</h2>
                    <p className="text-sm text-gray-500">
                        Keep track of important information and updates
                    </p>
                </div>
                <Button
                    onClick={() => setShowNewNoteModal(true)}
                    className="flex items-center gap-2 bg-crm-primary-normal text-white hover:bg-crm-primary-normal/90"
                >
                    <Plus size={16} />
                    New Note
                </Button>
            </div>

            {/* Search and Filter */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search notes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 py-2 pr-4 pl-10 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                    />
                </div>
                <select
                    value={selectedFilter}
                    onChange={(e) => setSelectedFilter(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
                >
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat === 'all' ? 'All Categories' : cat}
                        </option>
                    ))}
                </select>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M13.75 2.5H6.25C4.86929 2.5 3.75 3.61929 3.75 5V17.5C3.75 17.9602 4.12679 18.3333 4.58333 18.3333H13.75C15.1307 18.3333 16.25 17.214 16.25 15.8333V5C16.25 3.61929 15.1307 2.5 13.75 2.5Z" stroke="#7C3AED" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M6.66663 6.66667H13.3333M6.66663 10H10.8333" stroke="#7C3AED" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-semibold text-gray-900">{stats.total_notes}</p>
                            <p className="text-sm text-gray-500">Total Notes</p>
                        </div>
                    </div>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
                            <Star size={20} className="text-yellow-600" fill="#F59E0B" />
                        </div>
                        <div>
                            <p className="text-2xl font-semibold text-gray-900">{stats.pinned_notes}</p>
                            <p className="text-sm text-gray-500">Pinned</p>
                        </div>
                    </div>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M2.5 6.66667C2.5 5.28595 3.61929 4.16667 5 4.16667H15C16.3807 4.16667 17.5 5.28595 17.5 6.66667M2.5 6.66667V13.3333C2.5 14.714 3.61929 15.8333 5 15.8333H15C16.3807 15.8333 17.5 14.714 17.5 13.3333V6.66667M2.5 6.66667L9.16942 10.8361C9.68529 11.1647 10.3147 11.1647 10.8306 10.8361L17.5 6.66667" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-semibold text-gray-900">{stats.categories}</p>
                            <p className="text-sm text-gray-500">Categories</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pinned Notes */}
            {pinnedNotes.length > 0 && (
                <div>
                    <div className="mb-3 flex items-center gap-2">
                        <Star size={16} className="text-yellow-600" fill="#F59E0B" />
                        <h3 className="text-sm font-semibold text-gray-900">Pinned Notes</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {pinnedNotes.map((note, index) => (
                            <NoteCard
                                key={note.id}
                                note={note}
                                index={index}
                                isPinned
                                onTogglePin={handleTogglePin}
                                onEdit={setEditingNote}
                                onDelete={handleDeleteNote}
                                getAvatarColor={getAvatarColor}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* All Notes */}
            <div>
                <h3 className="mb-3 text-sm font-semibold text-gray-900">All Notes</h3>
                <div className="space-y-3">
                    {regularNotes.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            No notes found
                        </div>
                    ) : (
                        regularNotes.map((note, index) => (
                            <NoteCard
                                key={note.id}
                                note={note}
                                index={index + pinnedNotes.length}
                                isPinned={false}
                                onTogglePin={handleTogglePin}
                                onEdit={setEditingNote}
                                onDelete={handleDeleteNote}
                                getAvatarColor={getAvatarColor}
                            />
                        ))
                    )}
                </div>
            </div>

            {/* Modals */}
            {showNewNoteModal && (
                <CreateNoteModal
                    applicationId={applicationId}
                    isOpen={showNewNoteModal}
                    onClose={() => setShowNewNoteModal(false)}
                    onSuccess={() => {
                        fetchNotes();
                        showNotification('success', 'Note created successfully');
                    }}
                    categories={Array.from(new Set([
                        'General',
                        'Meeting Notes',
                        'Document Review',
                        'Finance',
                        'Application',
                        'Requirements',
                        'Communication',
                        ...categories.filter(c => c !== 'all')
                    ]))}
                />
            )}

            {editingNote && (
                <EditNoteModal
                    applicationId={applicationId}
                    note={editingNote}
                    isOpen={!!editingNote}
                    onClose={() => setEditingNote(null)}
                    onSuccess={() => {
                        fetchNotes();
                        showNotification('success', 'Note updated successfully');
                    }}
                    categories={Array.from(new Set([
                        'General',
                        'Meeting Notes',
                        'Document Review',
                        'Finance',
                        'Application',
                        'Requirements',
                        'Communication',
                        ...categories.filter(c => c !== 'all')
                    ]))}
                />
            )}
        </div>
    );
}

// NoteCard Component
interface NoteCardProps {
    note: Note;
    index: number;
    isPinned: boolean;
    onTogglePin: (noteId: string) => void;
    onEdit: (note: Note) => void;
    onDelete: (noteId: string) => void;
    getAvatarColor: (index: number) => string;
}

function NoteCard({ note, index, isPinned, onTogglePin, onEdit, onDelete, getAvatarColor }: NoteCardProps) {
    const [showFull, setShowFull] = useState(false);
    const [canExpand, setCanExpand] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (contentRef.current && !showFull) {
            const isOverflowing = contentRef.current.scrollHeight > contentRef.current.clientHeight;
            setCanExpand(isOverflowing);
        }
    }, [note.content, showFull]);

    const renderContent = () => (
        <div className="mb-3">
            <div
                ref={contentRef}
                onClick={() => {
                    if (!showFull && canExpand) setShowFull(true);
                }}
                title={!showFull && canExpand ? "Click to expand" : undefined}
                className={`text-sm text-gray-700 note-content transition-all duration-300 ${!showFull ? `line-clamp-1 cursor-pointer ${isPinned ? 'w-full' : 'w-[50%]'} **:text-left!` : ''}`}
                style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                dangerouslySetInnerHTML={{ __html: note.content }}
            />
            {(canExpand || showFull) && (
                <button 
                    onClick={(e) => { e.stopPropagation(); setShowFull(!showFull); }} 
                    className="mt-1 text-xs font-semibold text-crm-blue-normal hover:underline transition-all"
                >
                    {showFull ? 'See less' : 'See more'}
                </button>
            )}
        </div>
    );

    if (isPinned) {
        return (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 transition-shadow hover:shadow-md">
                <div className="mb-3 flex items-start justify-between">
                    <div className="flex-1">
                        <h4 className="mb-1 text-base font-semibold text-gray-900">{note.title}</h4>
                        <span className="inline-flex items-center rounded-full border border-yellow-300 bg-white px-2 py-0.5 text-xs font-medium text-gray-700">
                            {note.category}
                        </span>
                    </div>
                    <button
                        onClick={() => onTogglePin(note.id)}
                        className="shrink-0 text-yellow-600 hover:text-yellow-700"
                    >
                        <Star size={16} fill="currentColor" />
                    </button>
                </div>
                {renderContent()}
                <div className="mb-3 flex flex-wrap gap-1.5">
                    {note.tags.map((tag) => (
                        <span key={tag} className="rounded-full border border-yellow-300 bg-white px-2 py-0.5 text-xs text-gray-600">
                            #{tag}
                        </span>
                    ))}
                </div>
                <div className="flex items-center justify-between border-t border-yellow-200 pt-3">
                    <div className="flex items-center gap-2">
                        <div className={`h-6 w-6 rounded-full bg-linear-to-br ${getAvatarColor(index)} flex items-center justify-center text-xs font-medium text-white`}>
                            {note.authorInitials}
                        </div>
                        <span className="text-xs text-gray-600">{note.author}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onEdit(note)}
                            className="rounded p-1 text-gray-500 hover:bg-white hover:text-gray-700"
                        >
                            <Edit2 size={14} />
                        </button>
                        <button
                            onClick={() => onDelete(note.id)}
                            className="rounded p-1 text-gray-500 hover:bg-white hover:text-red-600"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md">
            <div className="flex gap-4">
                <div className={`h-10 w-10 shrink-0 rounded-full bg-linear-to-br ${getAvatarColor(index)} flex items-center justify-center text-sm font-medium text-white`}>
                    {note.authorInitials}
                </div>
                <div className="flex-1">
                    <div className="mb-2 flex items-start justify-between">
                        <div className="flex-1">
                            <h4 className="mb-1 text-base font-semibold text-gray-900">{note.title}</h4>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-600">{note.author}</span>
                                <span className="text-xs text-gray-400">•</span>
                                <span className="text-xs text-gray-500">{note.createdDate}</span>
                                {note.createdDate !== note.updatedDate && (
                                    <>
                                        <span className="text-xs text-gray-400">•</span>
                                        <span className="text-xs text-gray-500">Updated {note.updatedDate}</span>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => onTogglePin(note.id)}
                                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-yellow-600"
                            >
                                <Star size={16} />
                            </button>
                            <button
                                onClick={() => onEdit(note)}
                                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            >
                                <Edit2 size={16} />
                            </button>
                            <button
                                onClick={() => onDelete(note.id)}
                                className="rounded p-1 text-gray-400 hover:bg-red-100 hover:text-red-600"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                    {renderContent()}
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                            {note.category}
                        </span>
                        {note.tags.map((tag) => (
                            <span key={tag} className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs text-purple-700">
                                #{tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}