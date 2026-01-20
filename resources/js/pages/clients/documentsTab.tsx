import { useState } from 'react';
// Import komponen list yang baru saja dibuat
import DocumentsList from './DocumentsList';
import Documents from '@/components/client/applicationComponent/applicationDetailComponent/documentComponent/document';

export default function DocumentsTab() {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    // CONTOH STATE:
    // Set array kosong [] untuk melihat Empty State
    // Set array dengan isi [...] untuk melihat Filled State (DocumentsList)
    const [documents, setDocuments] = useState([1]); // Diset [1] agar langsung tampil tampilan list

    return (
        <div className="p-6">
            {/* Header: Search Bar & Add Button */}
            {/* Bagian ini SELALU MUNCUL baik saat kosong maupun ada data */}
            <div className="flex items-center justify-between mb-6">
                {/* Search Bar */}
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search Document"
                        className="w-64 rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <svg
                        className="absolute left-3 top-2.5 h-4 w-4 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                    </svg>
                </div>

                {/* Tombol Add Document dengan Dropdown */}
                <div className="relative mr-6">
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white transition-colors bg-indigo-600 shadow-sm hover:bg-indigo-700"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M12 5V19M5 12H19"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        ADD DOCUMENT
                    </button>

                    {/* Dropdown Menu */}
                    {isDropdownOpen && (
                        <div className="absolute right-0 z-10 mt-2 w-56 rounded-md border border-gray-100 bg-white py-1 shadow-lg">
                            <button className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                                {/* Icon Agentcis Document */}
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="text-blue-500"
                                >
                                    <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                Agentcis Document
                            </button>
                            <button className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                                {/* Icon Select from device */}
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="text-gray-500"
                                >
                                    <rect
                                        x="2"
                                        y="3"
                                        width="20"
                                        height="14"
                                        rx="2"
                                        ry="2"
                                    ></rect>
                                    <line x1="8" y1="21" x2="16" y2="21"></line>
                                    <line x1="12" y1="17" x2="12" y2="21"></line>
                                </svg>
                                Select from device
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* KONDISIONAL RENDERING */}
            {documents.length > 0 ? (
                // JIKA ADA DATA: Tampilkan DocumentsList
                <Documents />
            ) : (
                // JIKA KOSONG: Tampilkan Empty State
                <div className="flex flex-col items-center justify-center py-16">
                    <div className="mb-6 rounded-full bg-gray-50 p-8">
                        <svg
                            className="h-16 w-16 text-gray-300"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                        </svg>
                    </div>

                    <h3 className="mb-1 text-lg font-medium text-gray-500">
                        Looks like you haven't created
                    </h3>
                    <h3 className="mb-4 text-lg font-medium text-gray-500">
                        any records yet.
                    </h3>

                    <button className="font-semibold text-blue-500 hover:underline">
                        Create one.
                    </button>

                    <div className="mt-8 flex gap-4">
                        <button className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-blue-400 shadow-sm hover:bg-gray-50">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            </svg>
                        </button>
                        <button className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm hover:bg-gray-50">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                                <line x1="8" y1="21" x2="16" y2="21"></line>
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}