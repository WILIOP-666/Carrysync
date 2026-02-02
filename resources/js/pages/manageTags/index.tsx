import { useState, useRef, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import {
    Search,
} from 'lucide-react';

// --- COMPONENTS ---
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button'; // Still needed if used elsewhere, check usage. 

import CreateTagGroupForm from '@/components/tagsComponent/createTagGroupForm';
import TagGroupCard from '@/components/tagsComponent/tagGroupCard';

import { TagGroup } from '@/components/tagsComponent/types';

// --- TYPES ---
import { type BreadcrumbItem } from '@/types';
import ManageTagsHeader from '@/components/tagsComponent/manageTagsHeader';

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

    // Handle Edit Group Title
    const handleUpdateGroupTitle = (groupId: string, newTitle: string) => {
        // Optimistic Update
        setLocalGroups(localGroups.map(group =>
            group.id === groupId ? { ...group, title: newTitle } : group
        ));

        // Send to Backend
        router.put(`/tags/${groupId}`, {
            title: newTitle
        }, {
            preserveScroll: true // Keep scroll position
        });
    };

    const handleAddTypeClick = () => setIsAddingType(true);

    const handleSaveNewType = () => {
        if (!newTypeName.trim()) return;

        // Using manual URL '/tags' matching the route in web.php
        router.post('/tags', {
            title: newTypeName
        }, {
            preserveScroll: true, // IMPORTANT: Prevent scrolling to top
            onSuccess: () => {
                setNewTypeName("");     // Reset input
                setIsAddingType(false); // Close input form below
                // No need to manual state update, useEffect will handle data sync
            },
            onError: (errors) => {
                console.error("Failed to save new type:", errors);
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

                <ManageTagsHeader
                    searchQuery={searchQuery}
                    onSearchChange={handleSearch}
                    globalExpand={globalExpand}
                    setGlobalExpand={setGlobalExpand}
                    filterStatus={filterStatus}
                    setFilterStatus={setFilterStatus}
                    onAddType={handleAddTypeClick}
                />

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
                    <CreateTagGroupForm
                        isVisible={isAddingType}
                        inputRef={bottomInputRef}
                        value={newTypeName}
                        onChange={setNewTypeName}
                        onSave={handleSaveNewType}
                        onCancel={handleCancelType}
                    />
                    <div className="h-20"></div>
                </div>
            </div>
        </AppLayout>
    );
}