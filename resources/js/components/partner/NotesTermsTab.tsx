// components/partner/NotesTermsTab.tsx
import { useState } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddNoteModal from "@/components/partner/AddNoteModal";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Note {
    id: number | string;
    title: string;
    description: string;
    last_modified_by_initials: string;
    last_modified_at: string;
}

interface NotesTermsTabProps {
    notes: Note[];
    partnerId: number;
    onDelete?: (noteId: number | string) => void;
    onEdit?: (note: Note) => void;
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyNotes({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-gray-200 bg-white">
            <button
                onClick={onAdd}
                className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-12 py-8 text-center transition hover:border-indigo-500 hover:bg-indigo-50/40"
            >
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="mb-1 text-gray-400">
                    <rect x="6" y="4" width="20" height="24" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <path d="M10 10h12M10 15h12M10 20h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <rect x="18" y="18" width="8" height="8" rx="1" fill="white" stroke="currentColor" strokeWidth="1.2" />
                    <path d="M20 22h4M20 24h2" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                </svg>
                <p className="text-sm font-medium text-gray-600">No Notes Found</p>
                <p className="text-xs font-medium text-indigo-700 underline underline-offset-2">
                    Click to add a new Note
                </p>
            </button>
        </div>
    );
}

// ── Note card ─────────────────────────────────────────────────────────────────

function NoteCard({
    note,
    onDelete,
    onEdit,
}: {
    note: Note;
    onDelete?: (id: number | string) => void;
    onEdit?: (note: Note) => void;
}) {
    return (
        <div className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
            <div className="mb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded text-gray-400">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="4" y="3" width="16" height="18" rx="2" />
                        <path strokeLinecap="round" d="M8 8h8M8 12h8M8 16h5" />
                    </svg>
                </div>
            </div>
            <div className="mb-4 flex-1">
                <p className="mb-1 text-sm font-semibold text-gray-800 line-clamp-2">{note.title}</p>
                <p className="text-xs text-gray-500 line-clamp-3">{note.description}</p>
            </div>
            <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-200 text-[10px] font-semibold text-gray-600">
                        {note.last_modified_by_initials}
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400">Last Modified by</p>
                        <p className="text-xs font-medium text-gray-700">{note.last_modified_at}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onDelete?.(note.id)}
                        className="flex h-7 w-7 items-center justify-center rounded text-red-400 hover:bg-red-50"
                        title="Delete note"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                        onClick={() => onEdit?.(note)}
                        className="flex h-7 w-7 items-center justify-center rounded text-gray-400 hover:bg-gray-100"
                        title="Edit note"
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function NotesTermsTab({ notes, partnerId, onDelete, onEdit }: NotesTermsTabProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingNote, setEditingNote] = useState<Note | null>(null);

    const handleAdd = () => {
        setEditingNote(null);
        setModalOpen(true);
    };

    const handleEdit = (note: Note) => {
        setEditingNote(note);
        setModalOpen(true);
        onEdit?.(note);
    };

    return (
        <div className="space-y-4">
            <div>
                <Button
                    variant="default"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={handleAdd}
                >
                    <Plus className="h-3.5 w-3.5" />
                    Add New Note
                </Button>
            </div>

            {notes.length === 0 ? (
                <EmptyNotes onAdd={handleAdd} />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {notes.map((note) => (
                        <NoteCard
                            key={note.id}
                            note={note}
                            onDelete={onDelete}
                            onEdit={handleEdit}
                        />
                    ))}
                </div>
            )}

            <AddNoteModal
                open={modalOpen}
                onOpenChange={(open) => {
                    setModalOpen(open);
                    if (!open) setEditingNote(null);
                }}
                partnerId={partnerId}
                editingNote={editingNote}
            />
        </div>
    );
}