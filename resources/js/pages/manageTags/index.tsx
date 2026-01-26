import { useState, useRef, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import {
    Plus,
    Search,
    Check,
    ChevronDown
} from 'lucide-react';

// --- COMPONENTS ---
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// --- NEW COMPONENTS ---
import TagGroupCard from '@/components/tagsComponent/tagGroupCard';
import { TagGroup } from '@/components/tagsComponent/types';

// --- TYPES ---
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Settings', href: '/settings' },
    { title: 'Manage Tags', href: '/tags' },
];

interface Props {
    tagGroups: TagGroup[];
}

// --- MAIN PAGE COMPONENT ---
export default function ManageTags({ tagGroups = [] }: Props) {
    const [localGroups, setLocalGroups] = useState<TagGroup[]>(tagGroups);
    const [filterStatus, setFilterStatus] = useState<'Active' | 'Inactive' | 'All'>('Active');
    const [globalExpand, setGlobalExpand] = useState('expand');
    const [isAddingType, setIsAddingType] = useState(false);
    const [newTypeName, setNewTypeName] = useState("");
    const [searchQuery, setSearchQuery] = useState(""); // <-- New Search State
    const bottomInputRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isAddingType && bottomInputRef.current) {
            bottomInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [isAddingType]);

    // Handle Search Input
    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);

        // Auto-switch to 'All' if searching to avoid hidden result confusion
        if (query.trim().length > 0 && filterStatus !== 'All') {
            setFilterStatus('All');
        }
    };

    // Handle Edit Judul Group
    const handleUpdateGroupTitle = (groupId: string, newTitle: string) => {
        // Optimistic Update (Update lokal dulu biar cepat)
        setLocalGroups(localGroups.map(group =>
            group.id === groupId ? { ...group, title: newTitle } : group
        ));

        // Kirim ke Backend
        router.put(`/tags/${groupId}`, {
            title: newTitle
        }, {
            preserveScroll: true // Jaga posisi scroll
        });
    };

    const handleAddTypeClick = () => setIsAddingType(true);

    const handleSaveNewType = () => {
        if (!newTypeName.trim()) return;

        // Menggunakan string URL manual '/tags' sesuai route di web.php
        router.post('/tags', {
            title: newTypeName
        }, {
            preserveScroll: true, // <--- TAMBAHAN PENTING: Agar layar tidak scroll ke atas
            onSuccess: () => {
                setNewTypeName("");     // Reset input
                setIsAddingType(false); // Tutup form input di bawah
                // Tidak perlu update state manual, useEffect akan handle sinkronisasi data
            },
            onError: (errors) => {
                console.error("Gagal menyimpan tipe baru:", errors);
            }
        });
    };

    const handleCancelType = () => {
        setIsAddingType(false);
        setNewTypeName("");
    };

    useEffect(() => {
        setLocalGroups(tagGroups);
    }, [tagGroups]);

    // Helper untuk menampilkan teks yang sedang dipilih
    const getDropdownLabel = () => {
        if (globalExpand === 'expand') return 'Expand All';
        if (globalExpand === 'collapse') return 'Collapse All';
        return 'Display View';
    };

    // --- SEARCH FILTERING (LIFTED TO PARENT) ---
    const filteredGroups = localGroups.filter(group => {
        if (!searchQuery.trim()) return true; // Show all if no search

        const lowerQuery = searchQuery.toLowerCase();

        // 1. Check Group Title
        const matchesGroupTitle = group.title.toLowerCase().includes(lowerQuery);

        // 2. Check Items
        const matchesItems = group.items.some(item =>
            item.name.toLowerCase().includes(lowerQuery)
        );

        // Show group if Title matches OR Any Item matches
        return matchesGroupTitle || matchesItems;
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Tags" />
            <div className="flex flex-col w-full min-h-full bg-white">

                {/* BANNER SECTION */}
                <div className="px-6 py-6 bg-[#F4F4F8] border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-[#5c5c9a]">Tag Management</h2>
                        <p className="text-sm text-gray-500 mt-1">Add Custom Tags to Track Status</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative w-64 hidden md:block">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                            <Input
                                type="search"
                                placeholder="Search"
                                className="pl-9 h-9 bg-white border-gray-200 focus:border-primary transition-all shadow-sm"
                                value={searchQuery}
                                onChange={handleSearch}
                            />
                        </div>
                        {/* Bagian Dropdown Expand/Collapse (Menggunakan DropdownMenu agar tidak Scroll Lock) */}
                        <div className="bg-white rounded-md shadow-sm">
                            {/* TAMBAHKAN modal={false} DISINI */}
                            <DropdownMenu modal={false}>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-[140px] h-9 border-gray-200 justify-between font-normal bg-white hover:bg-gray-50 text-gray-700 focus:ring-0"
                                    >
                                        {getDropdownLabel()}
                                        <ChevronDown className="ml-2 size-4 opacity-50" />
                                    </Button>
                                </DropdownMenuTrigger>

                                <DropdownMenuContent align="end" className="w-[140px]">
                                    <DropdownMenuItem
                                        onClick={() => setGlobalExpand('expand')}
                                        className="cursor-pointer justify-between"
                                    >
                                        Expand All
                                        {globalExpand === 'expand' && <Check className="size-4" />}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        onClick={() => setGlobalExpand('collapse')}
                                        className="cursor-pointer justify-between"
                                    >
                                        Collapse All
                                        {globalExpand === 'collapse' && <Check className="size-4" />}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>

                {/* ACTION BAR */}
                <div className="px-6 py-4 bg-white border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <Button onClick={handleAddTypeClick} className="bg-[#5c5c9a] hover:bg-[#4a4a8a] text-white gap-2 shadow-sm">
                        <Plus className="size-4" />
                        Add Type
                    </Button>
                    <div className="flex items-center gap-6 text-sm font-medium">
                        {['Active', 'Inactive', 'All'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status as any)}
                                className={`pb-1 border-b-2 transition-colors ${filterStatus === status
                                    ? status === 'Active' ? 'border-green-500 text-green-600 font-bold'
                                        : status === 'Inactive' ? 'border-red-500 text-red-600 font-bold'
                                            : 'border-gray-500 text-gray-900 font-bold'
                                    : 'border-transparent text-gray-400 hover:text-gray-700'
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* CONTENT AREA */}
                <div className="flex-1 bg-white p-6 space-y-6">
                    {/* GLOBAL EMPTY STATE */}
                    {filteredGroups.length === 0 && searchQuery.trim().length > 0 && (
                        <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
                            <div className="bg-gray-100 p-4 rounded-full mb-3">
                                <Search className="size-6 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">No results found</h3>
                            <p className="max-w-xs mx-auto mt-1">
                                No tags or groups match "<strong>{searchQuery}</strong>". Try checking for typos or separate words.
                            </p>
                        </div>
                    )}

                    {filteredGroups.map((group) => (
                        <TagGroupCard
                            key={group.id}
                            group={group}
                            filterStatus={filterStatus}
                            onUpdateTitle={(newTitle) => handleUpdateGroupTitle(group.id, newTitle)}
                            globalExpandState={globalExpand}
                            searchQuery={searchQuery}
                        />
                    ))}

                    {/* Form Add New Type */}
                    {isAddingType && (
                        <div ref={bottomInputRef} className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <Card className="border border-blue-200 shadow-md bg-white p-0 overflow-hidden ring-2 ring-blue-100">
                                <div className="flex items-center justify-between px-6 py-4 bg-white">
                                    <div className="flex-1 flex items-center gap-3">
                                        <div className="h-5 w-1 bg-[#5c5c9a] rounded-full"></div>
                                        <Input
                                            autoFocus
                                            placeholder="Write Title Here (e.g. Department)"
                                            className="h-9 w-full md:w-1/2 border-gray-200 bg-gray-50 focus:bg-white transition-all font-semibold text-gray-900 placeholder:font-normal"
                                            value={newTypeName}
                                            onChange={(e) => setNewTypeName(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') handleSaveNewType();
                                                if (e.key === 'Escape') handleCancelType();
                                            }}
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="ghost" size="sm" onClick={handleCancelType} className="text-gray-500 hover:text-red-600 hover:bg-red-50">Cancel</Button>
                                        <Button size="sm" onClick={handleSaveNewType} className="bg-[#5c5c9a] hover:bg-[#4a4a8a] text-white gap-1"><Check className="size-4" /> Save</Button>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}
                    <div className="h-20"></div>
                </div>
            </div>
        </AppLayout>
    );
}