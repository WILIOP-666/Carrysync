// components/partner/UploadDocumentModal.tsx
import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import { X, Upload, Pencil, CheckCircle } from "lucide-react";
import { useRef, useState } from 'react';

// ── Types ─────────────────────────────────────────────────────────────────────

interface UploadingFile {
    id: string;
    file: File;
    progress: number; // 0-100
    status: 'uploading' | 'done' | 'error';
    ext: string;
}

interface UploadDocumentModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    partnerId: number;
    onSaved?: () => void;
}

// ── File type icon (same as DocumentsTab) ────────────────────────────────────

const FILE_COLORS: Record<string, { bg: string; label: string }> = {
    pdf: { bg: '#FF5A5A', label: 'PDF' },
    doc: { bg: '#4A90D9', label: 'DOC' },
    docx: { bg: '#4A90D9', label: 'DOC' },
    xls: { bg: '#34A853', label: 'XLS' },
    xlsx: { bg: '#34A853', label: 'XLS' },
    img: { bg: '#7C6FCD', label: 'IMG' },
    png: { bg: '#7C6FCD', label: 'IMG' },
    jpg: { bg: '#7C6FCD', label: 'IMG' },
    jpeg: { bg: '#7C6FCD', label: 'IMG' },
    default: { bg: '#94A3B8', label: 'FILE' },
};

function SmallFileIcon({ ext }: { ext: string }) {
    const { bg, label } = FILE_COLORS[ext.toLowerCase()] ?? FILE_COLORS.default;
    return (
        <div className="relative flex-shrink-0">
            <svg width="32" height="38" viewBox="0 0 36 44" fill="none">
                <path
                    d="M0 4C0 1.79 1.79 0 4 0H24L36 12V40C36 42.21 34.21 44 32 44H4C1.79 44 0 42.21 0 40V4Z"
                    fill={bg}
                />
                <path
                    d="M24 0L36 12H28C25.79 12 24 10.21 24 8V0Z"
                    fill="rgba(0,0,0,0.15)"
                />
            </svg>
            <span className="absolute right-0 bottom-1.5 left-0 text-center text-[6px] font-bold tracking-wide text-white">
                {label}
            </span>
        </div>
    );
}

// ── Spinner ───────────────────────────────────────────────────────────────────

function Spinner() {
    return (
        <svg
            className="h-5 w-5 animate-spin text-indigo-400"
            viewBox="0 0 24 24"
            fill="none"
        >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
        </svg>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function UploadDocumentModal({
    open,
    onOpenChange,
    partnerId,
    onSaved,
}: UploadDocumentModalProps) {
    const [dragging, setDragging] = useState(false);
    const [files, setFiles] = useState<UploadingFile[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleClose = () => {
        setFiles([]);
        setDragging(false);
        onOpenChange(false);
    };

    const getExt = (name: string) =>
        name.split('.').pop()?.toLowerCase() ?? 'file';

    const uploadFile = (file: File): UploadingFile => {
        const id = `${Date.now()}-${Math.random()}`;
        const ext = getExt(file.name);
        const entry: UploadingFile = {
            id,
            file,
            progress: 0,
            status: 'uploading',
            ext,
        };

        const formData = new FormData();
        formData.append('file', file);

        // ← Use Inertia router.post instead of axios
        router.post(`/partners/${partnerId}/documents`, formData, {
            forceFormData: true,
            preserveScroll: true,
            onProgress: (progress) => {
                const pct = progress?.percentage ?? 0;
                setFiles((prev) =>
                    prev.map((f) =>
                        f.id === id ? { ...f, progress: pct } : f,
                    ),
                );
            },
            onSuccess: () => {
                setFiles((prev) =>
                    prev.map((f) =>
                        f.id === id
                            ? { ...f, progress: 100, status: 'done' }
                            : f,
                    ),
                );
            },
            onError: () => {
                setFiles((prev) =>
                    prev.map((f) =>
                        f.id === id ? { ...f, status: 'error' } : f,
                    ),
                );
            },
        });

        return entry;
    };

    const addFiles = (incoming: FileList | File[]) => {
        const arr = Array.from(incoming);
        const entries = arr.map(uploadFile);
        setFiles((prev) => [...prev, ...entries]);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    };

    const removeFile = (id: string) =>
        setFiles((prev) => prev.filter((f) => f.id !== id));

    const allDone = files.length > 0 && files.every((f) => f.status === 'done');
    const hasError = files.some((f) => f.status === 'error');

    const handleSave = () => {
        onSaved?.();
        handleClose();
        // Refresh the page data to show new documents
        router.reload({ only: ['documents'] });
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${
                    open
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                }`}
                onClick={handleClose}
            />

            {/* Drawer */}
            <div
                className={`fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-sm transform flex-col rounded-lg bg-gray-100 p-3 shadow-2xl transition-transform duration-300 ease-in-out ${
                    open ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
                }`}
            >
                <div className="flex h-full flex-col rounded-lg bg-white">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-indigo-500 px-5 py-4">
                        <h2 className="text-sm font-semibold text-gray-800">
                            Upload from your device
                        </h2>
                        <button
                            onClick={handleClose}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Status banner */}
                    {allDone && (
                        <div className="mx-5 mt-4 flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 ring-1 ring-green-200">
                            <CheckCircle className="h-4 w-4 flex-shrink-0" />
                            All files uploaded successfully! Click Save to
                            close.
                        </div>
                    )}
                    {hasError && (
                        <div className="mx-5 mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
                            Some files failed to upload. Remove them and try
                            again.
                        </div>
                    )}

                    {/* Body */}
                    <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
                        {/* Drop zone */}
                        <div
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragging(true);
                            }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => inputRef.current?.click()}
                            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed py-10 transition-colors ${
                                dragging
                                    ? 'border-indigo-500 bg-indigo-50'
                                    : 'border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50/40'
                            }`}
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow">
                                <Upload className="h-5 w-5 text-indigo-500" />
                            </div>
                            <p className="text-sm">
                                <span className="font-semibold text-indigo-600">
                                    Click to upload
                                </span>
                                <span className="text-gray-500">
                                    {' '}
                                    or drag and drop
                                </span>
                            </p>
                            <p className="text-xs text-gray-400">
                                PNG, JPG or PDF (max. 10MB)
                            </p>
                        </div>

                        <input
                            ref={inputRef}
                            type="file"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                                if (e.target.files?.length)
                                    addFiles(e.target.files);
                            }}
                        />

                        {files.length === 0 && (
                            <p className="text-xs leading-relaxed text-gray-400">
                                Upload documents related to this partner.
                                Supported formats: PDF, DOC, XLS, PNG, JPG.
                            </p>
                        )}

                        {/* File list */}
                        {files.length > 0 && (
                            <div className="space-y-2">
                                {files.map((f) => (
                                    <div
                                        key={f.id}
                                        className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2.5"
                                    >
                                        <SmallFileIcon ext={f.ext} />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-medium text-gray-800">
                                                {f.file.name}
                                            </p>
                                            <p
                                                className={`text-[10px] ${f.status === 'error' ? 'text-red-500' : 'text-gray-400'}`}
                                            >
                                                {(f.file.size / 1024).toFixed(
                                                    0,
                                                )}{' '}
                                                KB
                                                {f.status === 'uploading' &&
                                                    ` – ${f.progress}% uploaded`}
                                                {f.status === 'done' &&
                                                    ' – uploaded ✓'}
                                                {f.status === 'error' &&
                                                    ' – upload failed'}
                                            </p>
                                            {f.status === 'uploading' && (
                                                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-gray-100">
                                                    <div
                                                        className="h-full rounded-full bg-indigo-500 transition-all duration-200"
                                                        style={{
                                                            width: `${f.progress}%`,
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-shrink-0">
                                            {f.status === 'uploading' && (
                                                <Spinner />
                                            )}
                                            {f.status === 'done' && (
                                                <button
                                                    onClick={() =>
                                                        removeFile(f.id)
                                                    }
                                                    className="flex h-6 w-6 items-center justify-center rounded text-gray-400 hover:bg-gray-100"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            )}
                                            {f.status === 'error' && (
                                                <button
                                                    onClick={() =>
                                                        removeFile(f.id)
                                                    }
                                                    className="flex h-6 w-6 items-center justify-center rounded text-red-400 hover:bg-red-50"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-5 py-4">
                        <Button
                            variant="ghost"
                            onClick={handleClose}
                            className="text-gray-600 hover:text-gray-800"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={!allDone}
                            className="bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            Save & Close
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
