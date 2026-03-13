// components/partner/AddNoteModal.tsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { router } from "@inertiajs/react";
import {
    X,
    Bold,
    Italic,
    Underline,
    Strikethrough,
    List,
    AlignLeft,
    AlignCenter,
    ChevronDown,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface NoteFormData {
    title: string;
    description: string;
}

interface AddNoteModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    partnerId: number;
    editingNote?: { id: number | string; title: string; description: string } | null;
}

// ── Toolbar button ────────────────────────────────────────────────────────────

function ToolbarButton({
    onClick,
    title,
    children,
}: {
    onClick: () => void;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className="flex h-6 w-6 items-center justify-center rounded text-xs text-gray-600 hover:bg-gray-100"
        >
            {children}
        </button>
    );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function AddNoteModal({
    open,
    onOpenChange,
    partnerId,
    editingNote,
}: AddNoteModalProps) {
    const [title, setTitle] = useState(editingNote?.title ?? "");
    const [content, setContent] = useState(editingNote?.description ?? "");
    const [processing, setProcessing] = useState(false);
    const [showPlaceholders, setShowPlaceholders] = useState(false);

    useEffect(() => {
        setTitle(editingNote?.title ?? "");
        setContent(editingNote?.description ?? "");
    }, [editingNote]);

    const PLACEHOLDERS = [
        "{{partner_name}}",
        "{{contact_name}}",
        "{{date}}",
        "{{email}}",
        "{{phone}}",
    ];

    const applyFormat = (tag: string) => {
        const textarea = document.getElementById("note-content") as HTMLTextAreaElement;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selected = content.slice(start, end);
        const wrapped = `<${tag}>${selected}</${tag}>`;
        setContent(content.slice(0, start) + wrapped + content.slice(end));
    };

    const handleClose = () => {
        setTitle("");
        setContent("");
        setShowPlaceholders(false);
        onOpenChange(false);
    };

    const handleSubmit = () => {
        if (!title.trim()) return;
        setProcessing(true);

        const isEditing = !!editingNote;
        const url = isEditing
            ? `/partners/${partnerId}/notes/${editingNote!.id}`
            : `/partners/${partnerId}/notes`;

        if (isEditing) {
            router.put(url, { title, description: content }, {
                onSuccess: () => { setProcessing(false); handleClose(); },
                onError: () => setProcessing(false),
            });
        } else {
            router.post(url, { title, description: content }, {
                onSuccess: () => { setProcessing(false); handleClose(); },
                onError: () => setProcessing(false),
            });
        }
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
                    }`}
                onClick={handleClose}
            />

            {/* Drawer */}
            <div
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-sm transform flex-col rounded-lg bg-gray-100 p-3 shadow-2xl transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "translate-x-[calc(100%+16px)]"
                    }`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">

                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4">
                        <h2 className="text-sm font-semibold text-gray-800">
                            {editingNote ? "Edit Note" : "Add Notes"}
                        </h2>
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
                            aria-label="Close"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex flex-1 flex-col overflow-hidden px-5 pb-5">

                        {/* Title field */}
                        <div className="mb-4 space-y-1.5">
                            <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                                Title <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Title goes here"
                                    className="border-gray-200 bg-white pr-8 text-sm placeholder:text-gray-400"
                                    required
                                />
                                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300">
                                    <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth={1.5}>
                                        <circle cx="8" cy="8" r="6.5" />
                                        <path strokeLinecap="round" d="M8 7.5v4M8 5.5v.5" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Rich text area */}
                        <div className="flex flex-1 flex-col overflow-hidden rounded-md border border-gray-200">

                            {/* Toolbar */}
                            <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-white px-2 py-1.5">
                                <ToolbarButton onClick={() => applyFormat("b")} title="Bold">
                                    <Bold className="h-3.5 w-3.5" />
                                </ToolbarButton>
                                <ToolbarButton onClick={() => applyFormat("i")} title="Italic">
                                    <Italic className="h-3.5 w-3.5" />
                                </ToolbarButton>
                                <ToolbarButton onClick={() => applyFormat("u")} title="Underline">
                                    <Underline className="h-3.5 w-3.5" />
                                </ToolbarButton>
                                <ToolbarButton onClick={() => applyFormat("s")} title="Strikethrough">
                                    <Strikethrough className="h-3.5 w-3.5" />
                                </ToolbarButton>

                                <div className="mx-1 h-4 w-px bg-gray-200" />

                                <ToolbarButton onClick={() => applyFormat("h1")} title="Heading 1">
                                    <span className="text-[10px] font-bold">H</span>
                                </ToolbarButton>
                                <ToolbarButton onClick={() => applyFormat("h2")} title="Heading 2">
                                    <span className="text-[10px] font-bold leading-none">
                                        H<sub>2</sub>
                                    </span>
                                </ToolbarButton>
                                <ToolbarButton onClick={() => { }} title="Blockquote">
                                    <span className="text-[11px] font-bold text-gray-500">"</span>
                                </ToolbarButton>

                                <div className="mx-1 h-4 w-px bg-gray-200" />

                                <ToolbarButton onClick={() => { }} title="Bullet List">
                                    <List className="h-3.5 w-3.5" />
                                </ToolbarButton>
                                <ToolbarButton onClick={() => { }} title="Ordered List">
                                    <AlignLeft className="h-3.5 w-3.5" />
                                </ToolbarButton>
                                <ToolbarButton onClick={() => { }} title="Highlight">
                                    <span className="text-[10px] font-bold text-yellow-500">A</span>
                                </ToolbarButton>
                                <ToolbarButton onClick={() => { }} title="Align">
                                    <AlignCenter className="h-3.5 w-3.5" />
                                </ToolbarButton>

                                <div className="mx-1 h-4 w-px bg-gray-200" />

                                {/* Placeholders dropdown */}
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setShowPlaceholders((p) => !p)}
                                        className="flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-600 hover:bg-gray-100"
                                    >
                                        Placeholders
                                        <ChevronDown className="h-3 w-3" />
                                    </button>
                                    {showPlaceholders && (
                                        <div className="absolute left-0 top-full z-10 mt-1 w-44 rounded-md border border-gray-200 bg-white shadow-lg">
                                            {PLACEHOLDERS.map((p) => (
                                                <button
                                                    key={p}
                                                    type="button"
                                                    className="w-full px-3 py-1.5 text-left text-xs text-gray-700 hover:bg-gray-50"
                                                    onClick={() => {
                                                        setContent((c) => c + p);
                                                        setShowPlaceholders(false);
                                                    }}
                                                >
                                                    {p}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Content textarea */}
                            <textarea
                                id="note-content"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Please Your Text Here"
                                className="flex-1 resize-none bg-white px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none"
                            />
                        </div>

                        {/* Footer actions */}
                        <div className="mt-4 flex justify-end gap-3">
                            <Button
                                variant="ghost"
                                onClick={handleClose}
                                disabled={processing}
                                className="text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={processing || !title.trim()}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                {processing ? "Saving…" : "Submit"}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}