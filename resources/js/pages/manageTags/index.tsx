import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronDown,
    Plus,
    X,
    HelpCircle,
    Search,
} from 'lucide-react';

// --- COMPONENTS ---
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

// --- TYPES ---
import { type BreadcrumbItem } from '@/types';

// Breadcrumbs ini akan dirender otomatis oleh AppLayout
const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Settings', href: '/settings' },
    { title: 'Manage Tags', href: '/tags' },
];

interface TagItem {
    id: number;
    name: string;
    color: string;
    is_active: boolean;
}

interface TagGroup {
    id: string;
    title: string;
    can_add_new: boolean;
    items: TagItem[];
}

interface Props {
    tagGroups: TagGroup[];
}

export default function ManageTags({ tagGroups = [] }: Props) {
    const [filterStatus, setFilterStatus] = useState<'Active' | 'Inactive' | 'All'>('Active');
    const [globalExpand, setGlobalExpand] = useState('expand');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Tags" />

            {/* Wrapper Utama: Flex Column penuh */}
            <div className="flex flex-col w-full h-full bg-white">

                {/* 1. TOP BAR MANUAL DIHAPUS (Agar tidak double breadcrumbs) */}

                {/* 2. BANNER SECTION (Light Purple Background) */}
                {/* Search & Expand sekarang ada di sini */}
                <div className="px-6 py-6 bg-[#F4F4F8] border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-[#5c5c9a]">Tag Management</h2>
                        <p className="text-sm text-gray-500 mt-1">Add Custom Tags to Track Status</p>
                    </div>

                    {/* Right Side: Search & Expand */}
                    <div className="flex items-center gap-3">
                        {/* Search Bar dipindah ke sini */}
                        <div className="relative w-64 hidden md:block">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                            <Input
                                type="search"
                                placeholder="Search"
                                className="pl-9 h-9 bg-white border-gray-200 focus:border-primary transition-all shadow-sm"
                            />
                        </div>

                        {/* Expand All Dropdown */}
                        <div className="bg-white rounded-md shadow-sm">
                            <Select value={globalExpand} onValueChange={setGlobalExpand}>
                                <SelectTrigger className="w-[120px] h-9 border-gray-200">
                                    <SelectValue placeholder="Expand All" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="expand">Expand All</SelectItem>
                                    <SelectItem value="collapse">Collapse All</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {/* 3. ACTION BAR (White Background) */}
                <div className="px-6 py-4 bg-white border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <Button className="bg-[#5c5c9a] hover:bg-[#4a4a8a] text-white gap-2 shadow-sm">
                        <Plus className="size-4" />
                        Add Type
                    </Button>

                    <div className="flex items-center gap-6 text-sm font-medium">
                        <button
                            onClick={() => setFilterStatus('Active')}
                            className={`pb-1 border-b-2 transition-colors ${filterStatus === 'Active' ? 'border-green-500 text-green-600 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            Active
                        </button>
                        <button
                            onClick={() => setFilterStatus('Inactive')}
                            className={`pb-1 border-b-2 transition-colors ${filterStatus === 'Inactive' ? 'border-gray-500 text-gray-700 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            Inactive
                        </button>
                        <button
                            onClick={() => setFilterStatus('All')}
                            className={`pb-1 border-b-2 transition-colors ${filterStatus === 'All' ? 'border-gray-500 text-gray-900 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            All
                        </button>
                    </div>
                </div>

                {/* 4. CONTENT AREA */}
                <div className="flex-1 bg-white p-6 space-y-6 overflow-y-auto">
                    {tagGroups.map((group) => (
                        <TagGroupCard
                            key={group.id}
                            group={group}
                        />
                    ))}

                    {/* Spacer bottom agar scroll tidak mentok */}
                    <div className="h-10"></div>
                </div>

            </div>
        </AppLayout>
    );
}

// --- SUB-COMPONENT: GROUP CARD ---
function TagGroupCard({ group }: { group: TagGroup }) {
    const [isExpanded, setIsExpanded] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [newItemName, setNewItemName] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Function Simpan Data (Persiapan Database)
    const handleSave = () => {
        if (!newItemName.trim()) return;

        setIsSubmitting(true);
        router.post(route('tags.store'), {
            // Data yang dikirim ke Controller
            group_id: group.id, // ID Group (priority/status/branches)
            name: newItemName,
            color: '#64748b', // Default warna (bisa dirandom nanti)
            is_active: true
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setNewItemName(""); // Reset input
                setIsSubmitting(false);
                // setIsAdding(false); // Opsional: tutup form jika mau
            },
            onError: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <Card className="overflow-hidden border border-gray-200 shadow-sm transition-all hover:shadow-md bg-white p-0 gap-0">

            {/* HEADER GROUP */}
            <div className="flex items-start justify-between px-6 py-4 bg-gray-50/80 border-b border-gray-200">
                <div className="flex flex-col space-y-1">
                    <h3 className="text-sm font-bold text-gray-900 leading-none">{group.title}</h3>

                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-700 font-medium focus:outline-none"
                    >
                        {isExpanded ? `Hide ${group.items.length} Status` : `Show ${group.items.length} Status`}
                        <span className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                            <ChevronDown className="size-3" />
                        </span>
                    </button>
                </div>

                {group.can_add_new && (
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1 text-xs text-gray-600 border-gray-300 bg-white hover:bg-white hover:text-primary shadow-sm"
                        onClick={() => {
                            if (!isExpanded) setIsExpanded(true);
                            setIsAdding(true);
                        }}
                    >
                        <Plus className="size-3.5" />
                        Add New
                    </Button>
                )}
            </div>

            {/* List Items & Content */}
            {isExpanded && (
                <CardContent className="p-0 animate-in fade-in zoom-in-95 duration-200">
                    <div className="divide-y divide-gray-100">

                        {/* 1. EMPTY STATE CHECK */}
                        {group.items.length === 0 && !isAdding && (
                            <div className="px-6 py-8 text-center">
                                <p className="text-sm text-gray-500 italic">No tags found in this group.</p>
                                <button
                                    onClick={() => setIsAdding(true)}
                                    className="text-xs text-primary hover:underline mt-1 font-medium"
                                >
                                    Create new tag
                                </button>
                            </div>
                        )}

                        {/* 2. ITEM LIST LOOP */}
                        {group.items.map((item) => (
                            <div key={item.id} className="group flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors">
                                {/* Kiri: Warna & Nama */}
                                <div className="flex items-center gap-4">
                                    <div
                                        className="size-5 rounded-full shadow-sm ring-1 ring-inset ring-black/5"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <span className="text-sm font-medium text-gray-700">{item.name}</span>
                                </div>

                                {/* Kanan: Toggle & Actions */}
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-3">
                                        <Switch
                                            checked={item.is_active}
                                            // Nanti tambahkan logic toggle di sini
                                            className="data-[state=checked]:bg-green-500 scale-90"
                                        />
                                        <span className="text-sm text-gray-500 w-12">{item.is_active ? 'Active' : 'Inactive'}</span>
                                        <HelpCircle className="size-4 text-gray-400 cursor-help opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* 3. FORM ADD NEW */}
                        {isAdding && (
                            <div className="flex items-center gap-4 px-6 py-3 bg-gray-50/50 animate-in fade-in slide-in-from-top-1 border-t border-gray-100">
                                <div className="size-5 rounded-full bg-gray-200 shadow-sm border border-gray-300" />
                                <div className="relative flex-1">
                                    <Input
                                        autoFocus
                                        disabled={isSubmitting}
                                        placeholder="Enter Status Name Here (Press Enter)"
                                        className="h-9 border-none bg-transparent shadow-none focus-visible:ring-0 px-0 text-sm placeholder:text-gray-400"
                                        value={newItemName}
                                        onChange={(e) => setNewItemName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSave();
                                            if (e.key === 'Escape') setIsAdding(false);
                                        }}
                                    />
                                </div>
                                <button
                                    onClick={() => setIsAdding(false)}
                                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                >
                                    <X className="size-4" />
                                </button>
                            </div>
                        )}
                    </div>
                </CardContent>
            )}
        </Card>
    );
}