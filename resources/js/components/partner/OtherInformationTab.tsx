// components/partner/OtherInformationTab.tsx
import { useState } from "react";
import { Plus, X, Maximize2, Minimize2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { router, useForm } from "@inertiajs/react";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface OtherInfo {
    id: number | string;
    title: string;
    value: string;
}

interface OtherInformationTabProps {
    items?: OtherInfo[];
    partnerId: number;
}

// ── Field wrapper ─────────────────────────────────────────────────────────────

function Field({
    label,
    required,
    error,
    children,
}: {
    label: string;
    required?: boolean;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-sm font-medium text-crm-grey-h2">
                {label}
                {required && <span className="text-crm-danger-400">*</span>}
            </label>
            {children}
            {error && <p className="text-sm text-crm-danger-400">{error}</p>}
        </div>
    );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="flex items-center justify-center py-8">
            <button
                onClick={onAdd}
                className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-200 px-16 py-10 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30"
            >
                <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                    <circle cx="11" cy="11" r="3" fill="#CBD5E1" />
                    <circle cx="18" cy="11" r="3" fill="#CBD5E1" />
                    <circle cx="25" cy="11" r="3" fill="#CBD5E1" />
                    <circle cx="11" cy="18" r="3" fill="#CBD5E1" />
                    <circle cx="18" cy="18" r="4.5" fill="#94A3B8" />
                    <circle cx="25" cy="18" r="3" fill="#CBD5E1" />
                    <circle cx="11" cy="25" r="3" fill="#CBD5E1" />
                    <circle cx="18" cy="25" r="3" fill="#CBD5E1" />
                    <circle cx="25" cy="25" r="3" fill="#CBD5E1" />
                </svg>
                <p className="text-sm font-medium text-gray-500">No Information Found</p>
                <p className="text-xs font-medium text-indigo-600 underline underline-offset-2">
                    Click to add a new information
                </p>
            </button>
        </div>
    );
}

// ── Info card ─────────────────────────────────────────────────────────────────

function InfoCard({
    item,
    onEdit,
    onDelete,
}: {
    item: OtherInfo;
    onEdit: (item: OtherInfo) => void;
    onDelete: (item: OtherInfo) => void;
}) {
    return (
        <div className="group relative flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
            {/* Action buttons — visible on hover */}
            <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                    onClick={() => onEdit(item)}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm ring-1 ring-gray-200 transition hover:bg-indigo-50 hover:text-indigo-500 hover:ring-indigo-200"
                    title="Edit"
                >
                    <Pencil className="h-3 w-3" />
                </button>
                <button
                    onClick={() => onDelete(item)}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-300 shadow-sm ring-1 ring-gray-200 transition hover:bg-red-50 hover:text-red-500 hover:ring-red-200"
                    title="Delete"
                >
                    <Trash2 className="h-3 w-3" />
                </button>
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                {item.title}
            </p>
            <p className="text-sm text-gray-800 leading-relaxed">{item.value}</p>
        </div>
    );
}

// ── Add / Edit Modal ──────────────────────────────────────────────────────────

function InfoModal({
    open,
    onOpenChange,
    partnerId,
    editing,
}: {
    open: boolean;
    onOpenChange: (v: boolean) => void;
    partnerId: number;
    editing: OtherInfo | null;
}) {
    const [expanded, setExpanded] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        title: editing?.title ?? "",
        value: editing?.value ?? "",
    });

    // Sync form when editing target changes
    useState(() => {
        setData("title", editing?.title ?? "");
        setData("value", editing?.value ?? "");
    });

    const handleClose = () => {
        reset();
        setExpanded(false);
        onOpenChange(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            post(`/partners/${partnerId}/other-information/${editing.id}`, {
                onSuccess: handleClose,
            });
        } else {
            post(`/partners/${partnerId}/other-information`, {
                onSuccess: handleClose,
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
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] transform flex-col rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl transition-all duration-300 ease-in-out ${open ? "translate-x-0" : "translate-x-[calc(100%+16px)]"
                    } ${expanded ? "w-full max-w-2xl" : "w-full max-w-md"}`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <h2 className="text-sm font-semibold text-crm-grey-h1">
                            {editing ? "Edit Information" : "Add New Information"}
                        </h2>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setExpanded(p => !p)}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                            >
                                {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                            </button>
                            <button
                                type="button"
                                onClick={handleClose}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Body */}
                    <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5">
                            <Field label="Title" required error={errors.title}>
                                <Input
                                    value={data.title}
                                    onChange={e => setData("title", e.target.value)}
                                    placeholder="e.g. ABN Number, Registration ID…"
                                    required
                                    className="border-crm-stroke-hard bg-crm-grey-light-input text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20"
                                />
                            </Field>

                            <Field label="Value" required error={errors.value}>
                                <textarea
                                    value={data.value}
                                    onChange={e => setData("value", e.target.value)}
                                    placeholder="Enter the information value…"
                                    required
                                    rows={4}
                                    className="flex w-full rounded-md border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-sm text-crm-grey-h1 placeholder:text-crm-grey-h5 focus-visible:outline-none focus-visible:border-crm-primary-normal focus-visible:ring-2 focus-visible:ring-crm-primary-normal/20 resize-none"
                                />
                            </Field>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={handleClose}
                                disabled={processing}
                                className="text-crm-primary-normal hover:bg-crm-main-fill-bg hover:text-crm-primary-normal"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" variant="default" disabled={processing}>
                                {processing ? "Saving…" : editing ? "Update" : "Save"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function OtherInformationTab({ items = [], partnerId }: OtherInformationTabProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<OtherInfo | null>(null);

    const openAdd = () => {
        setEditingItem(null);
        setModalOpen(true);
    };

    const openEdit = (item: OtherInfo) => {
        setEditingItem(item);
        setModalOpen(true);
    };

    const handleDelete = (item: OtherInfo) => {
        if (!confirm(`Delete "${item.title}"?`)) return;
        router.delete(`/partners/${partnerId}/other-information/${item.id}`, {
            preserveScroll: true,
        });
    };

    const handleModalClose = (open: boolean) => {
        if (!open) setEditingItem(null);
        setModalOpen(open);
    };

    return (
        <div className="space-y-4">
            {/* Add button */}
            <div>
                <Button
                    variant="default"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={openAdd}
                >
                    <Plus className="h-3.5 w-3.5" />
                    Add New
                </Button>
            </div>

            {/* Content */}
            {items.length === 0 ? (
                <EmptyState onAdd={openAdd} />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {items.map(item => (
                        <InfoCard
                            key={item.id}
                            item={item}
                            onEdit={openEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}

            {/* Modal */}
            <InfoModal
                open={modalOpen}
                onOpenChange={handleModalClose}
                partnerId={partnerId}
                editing={editingItem}
            />
        </div>
    );
}