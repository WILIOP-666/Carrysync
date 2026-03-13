// components/partner/ContactsTab.tsx
import { useState } from "react";
import { Plus, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddContactModal from "@/components/partner/AddContactModal";
import { router } from "@inertiajs/react";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Contact {
    contact_id: number | string;
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
    branch?: string;
    branch_color?: string;
    contact_type: "Primary Contact" | "Secondary" | string;
}

interface ContactsTabProps {
    contacts: Contact[];
    partnerId: number;
    branchOptions?: Array<{ value: string; label: string }>;
    onEmailContact?: (contact: Contact) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getInitials(first: string, last: string) {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

const AVATAR_COLORS = [
    "#818CF8", "#60A5FA", "#34D399", "#F472B6",
    "#FB923C", "#A78BFA", "#2DD4BF", "#FACC15",
];

function avatarColor(name: string) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function branchStyle(color?: string): { bg: string; text: string } {
    if (!color) return { bg: "#FEF3C7", text: "#92400E" };
    return { bg: color + "33", text: color };
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyContacts({ onAdd }: { onAdd?: () => void }) {
    return (
        <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-gray-200 bg-white">
            <div className="flex flex-col items-center gap-2 text-center">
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
                <p className="text-sm font-medium text-gray-600">No Contacts Found</p>
                <button
                    onClick={onAdd}
                    className="text-xs font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
                >
                    Click to add a new contact
                </button>
            </div>
        </div>
    );
}

// ── Contact card ──────────────────────────────────────────────────────────────

function ContactCard({
    contact,
    onEmail,
    onDelete,
}: {
    contact: Contact;
    onEmail?: (c: Contact) => void;
    onDelete?: (c: Contact) => void;
}) {
    const initials = getInitials(contact.first_name, contact.last_name);
    const bgColor = avatarColor(initials);
    const isPrimary = contact.contact_type === "Primary Contact";
    const branch = contact.branch;
    const bStyle = branchStyle(contact.branch_color);

    return (
        <div className="group relative flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">

            {/* Delete button — only visible on hover */}
            <button
                onClick={() => onDelete?.(contact)}
                className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-300 opacity-0 shadow-sm ring-1 ring-gray-200 transition-all duration-150 hover:bg-red-50 hover:text-red-500 hover:ring-red-200 group-hover:opacity-100"
                title="Delete contact"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                </svg>
            </button>

            {/* Avatar + name + badge */}
            <div className="flex items-start gap-3">
                <div
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{ backgroundColor: bgColor }}
                >
                    {initials}
                </div>
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">
                        {contact.first_name} {contact.last_name}
                    </p>
                    <span
                        className={`mt-0.5 inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${isPrimary
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-gray-100 text-gray-500"
                            }`}
                    >
                        {contact.contact_type}
                    </span>
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gray-100" />

            {/* Contact details */}
            <div className="space-y-1.5">
                {contact.email && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Mail className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                        <span className="truncate">{contact.email}</span>
                    </div>
                )}
                {contact.phone && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Phone className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                        <span>{contact.phone}</span>
                    </div>
                )}
            </div>

            {/* Branch + email action */}
            {branch && (
                <div className="flex items-center justify-between pt-0.5">
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-gray-400">Branch:</span>
                        <span
                            className="rounded px-2 py-0.5 text-[10px] font-semibold"
                            style={{ backgroundColor: bStyle.bg, color: bStyle.text }}
                        >
                            {branch}
                        </span>
                    </div>
                    <button
                        onClick={() => onEmail?.(contact)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 text-gray-400 hover:border-indigo-300 hover:text-indigo-500"
                        title="Send email"
                    >
                        <Mail className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function ContactsTab({ contacts, partnerId, branchOptions = [], onEmailContact }: ContactsTabProps) {
    const [modalOpen, setModalOpen] = useState(false);

    const handleDeleteContact = (contact: Contact) => {
        if (!confirm(`Delete ${contact.first_name} ${contact.last_name}?`)) return;

        router.delete(`/partners/${partnerId}/contacts/${contact.contact_id}`, {  // ← was contact.id
            preserveScroll: true,
        });
    };

    return (
        <div className="space-y-4">
            {/* Add button */}
            <div>
                <Button
                    variant="default"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={() => setModalOpen(true)}
                >
                    <Plus className="h-3.5 w-3.5" />
                    Add New Contact
                </Button>
            </div>

            {/* Content */}
            {contacts.length === 0 ? (
                <EmptyContacts onAdd={() => setModalOpen(true)} />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {contacts.map((contact) => (
                        <ContactCard
                            key={contact.contact_id ?? `contact-${contact.first_name}-${contact.last_name}`}  // ← was contact.id
                            contact={contact}
                            onEmail={onEmailContact}
                            onDelete={handleDeleteContact}
                        />
                    ))}
                </div>
            )}

            {/* Add Contact Modal */}
            <AddContactModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                partnerId={partnerId}
                branchOptions={branchOptions}
            />
        </div>
    );
}