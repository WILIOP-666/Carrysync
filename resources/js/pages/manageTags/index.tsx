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
import HeaderContent from '@/components/ui/header-content';

import { TagGroup } from '@/components/tagsComponent/types';

// --- TYPES ---
import { type BreadcrumbItem } from '@/types';
import ManageTagsHeader from '@/components/tagsComponent/manageTagsHeader';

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
        if (isAddingType) {
            setTimeout(() => {
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            }, 100);
        }
    }, [isAddingType]);

    // Handle Search Input
    const handleSearch = (query: string) => {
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
            preserveScroll: true, // Keep scroll position
            replace: true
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
            replace: true,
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
        <AppLayout breadcrumbs={[]}>
            <Head title="Manage Tags" />
            <HeaderContent title="Manage Tags" iconName="Manage Tags-bold" searchQuery={searchQuery} onSearchChange={handleSearch} />
            <div className="flex flex-col w-full min-h-full bg-white">

                <ManageTagsHeader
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
                        <div className="flex flex-col items-center justify-center py-12 text-center text-crm-grey-h4">
                            <div className="flex items-center justify-center w-12 h-12 border border-crm-stroke-light rounded-xl mb-4 bg-white shadow-sm">
                                <Search className="size-6 text-crm-grey-muted-text" strokeWidth={1.5} />
                            </div>
                            <h3 className="text-sm font-semibold text-crm-grey-h1">No Result Found</h3>
                            <p className="max-w-xs mx-auto mt-1 text-xs text-crm-grey-muted-text">
                                Please try a different keyword.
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