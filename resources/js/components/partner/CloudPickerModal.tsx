// components/partner/NPSCloudPickerModal.tsx
import { useState } from "react";
import { X, Search, FileText, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { router } from "@inertiajs/react";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface CloudDocument {
  id: number | string;
  name: string;
  type: string;   // e.g. "pdf", "doc", "img"
  size: string;   // e.g. "2mb"
}

interface CloudPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partnerId: number;
  documents: CloudDocument[];   // all docs from DB
  onSaved?: () => void;
}

// ── File type icon ────────────────────────────────────────────────────────────

const FILE_COLORS: Record<string, { bg: string; label: string }> = {
  pdf:  { bg: "#FF5A5A", label: "PDF" },
  doc:  { bg: "#4A90D9", label: "DOC" },
  docx: { bg: "#4A90D9", label: "DOC" },
  xls:  { bg: "#34A853", label: "XLS" },
  xlsx: { bg: "#34A853", label: "XLS" },
  img:  { bg: "#7C6FCD", label: "IMG" },
  png:  { bg: "#7C6FCD", label: "IMG" },
  jpg:  { bg: "#7C6FCD", label: "IMG" },
  jpeg: { bg: "#7C6FCD", label: "IMG" },
  default: { bg: "#94A3B8", label: "FILE" },
};

function SmallFileIcon({ ext }: { ext: string }) {
  const { bg, label } = FILE_COLORS[ext.toLowerCase()] ?? FILE_COLORS.default;
  return (
    <div className="relative flex-shrink-0">
      <svg width="32" height="38" viewBox="0 0 36 44" fill="none">
        <path d="M0 4C0 1.79 1.79 0 4 0H24L36 12V40C36 42.21 34.21 44 32 44H4C1.79 44 0 42.21 0 40V4Z" fill={bg} />
        <path d="M24 0L36 12H28C25.79 12 24 10.21 24 8V0Z" fill="rgba(0,0,0,0.15)" />
      </svg>
      <span className="absolute bottom-1.5 left-0 right-0 text-center text-[6px] font-bold tracking-wide text-white">
        {label}
      </span>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function CloudPickerModal({
  open,
  onOpenChange,
  partnerId,
  documents,
  onSaved,
}: CloudPickerModalProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<number | string>>(new Set());
  const [saving, setSaving] = useState(false);

  const filtered = documents.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (id: number | string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleClose = () => {
    setSearch("");
    setSelected(new Set());
    onOpenChange(false);
  };

  const handleSave = () => {
    if (selected.size === 0) return;
    setSaving(true);
    router.post(
      `/partners/${partnerId}/documents/attach`,
      { document_ids: Array.from(selected) },
      {
        onSuccess: () => { setSaving(false); onSaved?.(); handleClose(); },
        onError: () => setSaving(false),
      }
    );
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={handleClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-sm transform flex-col rounded-lg bg-gray-100 p-3 shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-[calc(100%+16px)]"
        }`}
      >
        <div className="flex h-full flex-col rounded-lg bg-white">

          {/* Header */}
          <div className="flex items-center justify-between border-b border-indigo-500 px-5 py-4">
            <h2 className="text-sm font-semibold text-gray-800">NPS Cloud Documents</h2>
            <button
              onClick={handleClose}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Search */}
          <div className="border-b border-gray-100 px-5 py-3">
            <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
              <Search className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents…"
                className="w-full bg-transparent text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none"
              />
              {search && (
                <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600">
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {/* Document list */}
          <div className="flex-1 overflow-y-auto px-5 py-3">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 text-center">
                <FileText className="h-8 w-8 text-gray-300" />
                <p className="text-sm text-gray-400">No documents found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((doc) => {
                  const isSelected = selected.has(doc.id);
                  const ext = doc.name.split(".").pop()?.toLowerCase() ?? doc.type;
                  return (
                    <button
                      key={doc.id}
                      onClick={() => toggleSelect(doc.id)}
                      className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition ${
                        isSelected
                          ? "border-indigo-300 bg-indigo-50"
                          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <SmallFileIcon ext={ext} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-gray-800">{doc.name}</p>
                        <p className="text-[10px] text-gray-400">{doc.size}</p>
                      </div>
                      <div
                        className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition ${
                          isSelected
                            ? "border-indigo-600 bg-indigo-600"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4">
            <span className="text-xs text-gray-400">
              {selected.size > 0 ? `${selected.size} selected` : "None selected"}
            </span>
            <div className="flex items-center gap-3">
              <Button variant="ghost" onClick={handleClose} className="text-gray-600 hover:text-gray-800">
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={selected.size === 0 || saving}
                className="bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Attach"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}