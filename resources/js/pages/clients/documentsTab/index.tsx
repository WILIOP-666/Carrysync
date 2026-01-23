import { useState } from 'react';
import { Search, FolderPlus, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Import komponen Documents sesuai path Anda
import Documents from '@/components/client/applicationComponent/applicationDetailComponent/documentComponent/document';

export default function DocumentsTab() {
    // State dokumen (dummy)
    const [documents, setDocuments] = useState([1]);

    return (
        <div className="p-6">
            {/* Header: Search Bar & Add Button */}
            <div className="mb-6 flex items-center justify-between">
                {/* Search Bar */}
                <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                        type="search"
                        placeholder="Search Document"
                        className="pl-9"
                    />
                </div>

                {/* Tombol Add Document dengan Dropdown */}
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <Button className="mr-6 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700">
                            <DropdownIcon />
                            ADD DOCUMENT
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem className="cursor-pointer gap-3 p-3">
                            <FileText className="h-4 w-4 text-blue-500" />
                            Agentcis Document
                        </DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer gap-3 p-3">
                            <FolderPlus className="h-4 w-4 text-gray-500" />
                            Select from device
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* KONDISIONAL RENDERING */}
            {documents.length > 0 ? (
                <Documents />
            ) : (
                <div className="flex flex-col items-center justify-center py-16">
                    <div className="mb-6 rounded-full bg-gray-50 p-8">
                        <FolderPlus className="h-16 w-16 text-gray-300" />
                    </div>

                    <h3 className="mb-1 text-lg font-medium text-gray-500">
                        Looks like you haven't created
                    </h3>
                    <h3 className="mb-4 text-lg font-medium text-gray-500">
                        any records yet.
                    </h3>

                    <Button variant="link" className="text-base font-semibold text-blue-500">
                        Create one.
                    </Button>

                    <div className="mt-8 flex gap-4">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-full text-blue-400 shadow-sm"
                        >
                            <DropdownIcon className="h-5 w-5" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-full text-gray-500 shadow-sm"
                        >
                            <FolderPlus className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Icon sederhana untuk tombol +
function DropdownIcon({ className }: { className?: string }) {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <path
                d="M12 5V19M5 12H19"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
