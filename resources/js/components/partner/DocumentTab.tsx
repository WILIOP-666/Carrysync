// components/partner/DocumentsTab.tsx
import { useEffect, useRef, useState } from "react";
import { Plus, Download, Cloud, Monitor } from "lucide-react";
import UploadDocumentModal from "@/components/partner/UploadDocumentModal";
import NPSCloudPickerModal, { type CloudDocument } from "@/components/partner/cloudpickermodal";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface PartnerDocument {
    id: number | string;
    name: string;
    size: string;
    url: string;
    type: string;
}

interface DocumentsTabProps {
    documents: PartnerDocument[];
    cloudDocuments?: CloudDocument[];  // all docs from DB for NPS Cloud picker
    partnerId: number;
}

// ── File type icon ────────────────────────────────────────────────────────────

const FILE_COLORS: Record<string, { bg: string; label: string }> = {
    pdf: { bg: "#FF5A5A", label: "PDF" },
    doc: { bg: "#4A90D9", label: "DOC" },
    docx: { bg: "#4A90D9", label: "DOC" },
    xls: { bg: "#34A853", label: "XLS" },
    xlsx: { bg: "#34A853", label: "XLS" },
    img: { bg: "#7C6FCD", label: "IMG" },
    png: { bg: "#7C6FCD", label: "IMG" },
    jpg: { bg: "#7C6FCD", label: "IMG" },
    jpeg: { bg: "#7C6FCD", label: "IMG" },
    default: { bg: "#94A3B8", label: "FILE" },
};

function FileIcon({ type }: { type: string }) {
    const { bg, label } = FILE_COLORS[type.toLowerCase()] ?? FILE_COLORS.default;
    return (
        <div className="relative flex-shrink-0">
            <svg width="36" height="44" viewBox="0 0 36 44" fill="none">
                <path d="M0 4C0 1.79086 1.79086 0 4 0H24L36 12V40C36 42.2091 34.2091 44 32 44H4C1.79086 44 0 42.2091 0 40V4Z" fill={bg} />
                <path d="M24 0L36 12H28C25.7909 12 24 10.2091 24 8V0Z" fill="rgba(0,0,0,0.15)" />
            </svg>
            <span className="absolute bottom-1.5 left-0 right-0 text-center text-[7px] font-bold tracking-wide text-white">
                {label}
            </span>
        </div>
    );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyDocuments({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-gray-200 bg-white">
            <button
                onClick={onAdd}
                className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-12 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40"
            >
                <svg width="34" height="36" viewBox="0 0 34 36" fill="none" className="mb-1">
                    <rect x="4" y="4" width="22" height="28" rx="2" fill="#CBD5E1" />
                    <rect x="1" y="1" width="22" height="28" rx="2" fill="#94A3B8" stroke="#fff" strokeWidth="1" />
                    <rect x="7" y="7" width="14" height="2" rx="1" fill="#fff" opacity="0.6" />
                    <rect x="7" y="12" width="10" height="2" rx="1" fill="#fff" opacity="0.6" />
                    <rect x="13" y="0" width="8" height="5" rx="1" fill="#64748B" />
                    <rect x="15" y="0" width="4" height="7" rx="1" fill="#475569" />
                </svg>
                <p className="text-sm font-medium text-gray-600">No Document Found</p>
                <p className="text-xs font-medium text-indigo-600 underline underline-offset-2">
                    Click to add a new Document
                </p>
            </button>
        </div>
    );
}

// ── Document card ─────────────────────────────────────────────────────────────

function DocumentCard({ doc }: { doc: PartnerDocument }) {
    const ext = doc.name.split(".").pop()?.toLowerCase() ?? doc.type;
    const truncated = doc.name.length > 22 ? doc.name.slice(0, 22) + "…" : doc.name;
    return (
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm transition hover:shadow-md">
            <FileIcon type={ext} />
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-800" title={doc.name}>{truncated}</p>
                <p className="text-xs text-gray-400">{doc.size}</p>
            </div>
            <a
                href={doc.url}
                download
                className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-indigo-600"
                title="Download"
            >
                <Download className="h-3.5 w-3.5" />
            </a>
        </div>
    );
}

// ── Add button with dropdown ──────────────────────────────────────────────────

function AddDocumentButton({
    onLocalClick,
    onCloudClick,
}: {
    onLocalClick: () => void;
    onCloudClick: () => void;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handler(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen((p) => !p)}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700 focus:outline-none"
            >
                <Plus className="h-3.5 w-3.5" />
                Add Document
            </button>

            {open && (
                <div className="absolute left-0 top-full z-20 mt-1 w-44 rounded-lg border border-gray-200 bg-white shadow-lg">
                    <button
                        onClick={() => { setOpen(false); onCloudClick(); }}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                    >
                        <Cloud className="h-4 w-4 text-gray-400" />
                        NPS Cloud
                    </button>
                    <button
                        onClick={() => { setOpen(false); onLocalClick(); }}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                    >
                        <Monitor className="h-4 w-4 text-gray-400" />
                        Local Device
                    </button>
                </div>
            )}
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function DocumentsTab({ documents, cloudDocuments = [], partnerId }: DocumentsTabProps) {
    const [uploadOpen, setUploadOpen] = useState(false);
    const [cloudOpen, setCloudOpen] = useState(false);

    const handleDownloadAll = () => {
        window.open(`/partners/${partnerId}/documents/download-all`, "_blank");
    };

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex items-center justify-between">
                <AddDocumentButton
                    onLocalClick={() => setUploadOpen(true)}
                    onCloudClick={() => setCloudOpen(true)}
                />
                {documents.length > 0 && (
                    <button
                        onClick={handleDownloadAll}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800"
                    >
                        <Download className="h-3.5 w-3.5" />
                        download all
                    </button>
                )}
            </div>

            {/* Content */}
            {documents.length === 0 ? (
                <EmptyDocuments onAdd={() => setUploadOpen(true)} />
            ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {documents.map((doc) => (
                        <DocumentCard key={doc.id} doc={doc} />
                    ))}
                </div>
            )}

            {/* Local upload modal */}
            <UploadDocumentModal
                open={uploadOpen}
                onOpenChange={setUploadOpen}
                partnerId={partnerId}
                onSaved={() => setUploadOpen(false)}
            />

            {/* NPS Cloud picker modal */}
            <NPSCloudPickerModal
                open={cloudOpen}
                onOpenChange={setCloudOpen}
                partnerId={partnerId}
                documents={cloudDocuments}
                onSaved={() => setCloudOpen(false)}
            />
        </div>
    );
}