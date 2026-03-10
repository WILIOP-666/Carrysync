import React, { useState } from 'react';
import { Search, ChevronDown, Check, X } from 'lucide-react';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';

interface User {
    id: string | number;
    name: string;
    avatar?: string;
    username?: string;
}

interface FollowerSelectorProps {
    label?: string;
    hint?: string;
    users: User[];
    selectedFollowers: User[];
    onAddFollower: (user: User) => void;
    onRemoveFollower: (id: string | number) => void;
    placeholder?: string;
}

export const FollowerSelector: React.FC<FollowerSelectorProps> = ({
    label = "Followers",
    hint = "This is a hint text to help user.",
    users,
    selectedFollowers,
    onAddFollower,
    onRemoveFollower,
    placeholder = "Add users"
}) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(search.toLowerCase()) || 
        (user.username && user.username.toLowerCase().includes(search.toLowerCase()))
    );

    const toggleFollower = (user: User) => {
        const isSelected = selectedFollowers.some(f => f.id.toString() === user.id.toString());
        if (isSelected) {
            onRemoveFollower(user.id);
        } else {
            onAddFollower(user);
        }
    };

    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <Label className="text-xs font-medium text-crm-grey-h2">
                    {label}
                </Label>
            )}
            
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <div 
                        className={cn(
                            "flex min-h-10 w-full items-center justify-between rounded-lg border bg-crm-grey-light-input px-3 py-2 cursor-pointer transition-all",
                            open ? "border-crm-primary-normal ring-2 ring-crm-primary-normal/10" : "border-crm-stroke-hard"
                        )}
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            {selectedFollowers.length > 0 ? (
                                selectedFollowers.map((follower) => (
                                    <div
                                        key={follower.id}
                                        className="flex items-center gap-1.5 rounded-full border border-crm-stroke-light bg-white py-0.5 pr-2 pl-1 shadow-[0_1px_2px_rgba(0,0,0,0.05)] h-7"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {follower.avatar && (
                                            <img
                                                src={follower.avatar}
                                                alt={follower.name}
                                                className="h-5 w-5 rounded-full object-cover"
                                            />
                                        )}
                                        <span className="text-xs text-crm-grey-h1 font-medium">
                                            {follower.name.split(' ')[0]}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => onRemoveFollower(follower.id)}
                                            className="text-crm-grey-h4 hover:text-crm-danger-400 transition-colors"
                                        >
                                            <X className="size-3" />
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <span className="text-xs text-crm-grey-h4 font-normal">
                                    {placeholder}
                                </span>
                            )}
                        </div>
                        <ChevronDown className={cn("size-4 text-crm-grey-h5 transition-transform duration-200", open && "rotate-180")} />
                    </div>
                </PopoverTrigger>
                
                <PopoverContent className="p-0 w-(--radix-popover-trigger-width) min-w-[320px] rounded-xl border border-crm-stroke-light shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] overflow-hidden" align="start">
                    <Command shouldFilter={false} className="flex flex-col h-auto">
                        <div className="flex items-center border-b border-crm-stroke-light px-3 py-2">
                            <Search className="size-4 shrink-0 text-crm-grey-h4 opacity-50 mr-2" />
                            <input
                                className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-crm-grey-h4 disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="Type name or username"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        
                        <div className="px-4 py-2 text-[11px] font-medium text-crm-primary-normal bg-white border-b border-crm-stroke-light/50">
                            Showing {filteredUsers.length} of {users.length} results
                        </div>

                        <CommandList className="max-h-100 overflow-y-auto custom-scrollbar p-1">
                            <CommandEmpty className="py-6 text-center text-xs text-crm-grey-h4">
                                No users found.
                            </CommandEmpty>
                            <CommandGroup>
                                {filteredUsers.map((user) => {
                                    const isSelected = selectedFollowers.some(f => f.id.toString() === user.id.toString());
                                    return (
                                        <CommandItem
                                            key={user.id}
                                            onSelect={() => toggleFollower(user)}
                                            className={cn(
                                                "flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-colors",
                                                isSelected ? "bg-crm-dropdown-focused-sel" : "hover:bg-crm-grey-light-input"
                                            )}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    {user.avatar ? (
                                                        <img loading="lazy" src={user.avatar} className="size-8 rounded-full object-cover" alt={user.name} />
                                                    ) : (
                                                        <div className="size-8 rounded-full bg-crm-primary-normal/10 flex items-center justify-center text-xs font-bold text-crm-primary-normal">
                                                            {user.name.charAt(0)}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-semibold text-crm-grey-h1">{user.name}</span>
                                                    <span className="text-[10px] text-crm-grey-h4">
                                                        @{user.username || user.name.toLowerCase().replace(/\s+/g, '_')}
                                                    </span>
                                                </div>
                                            </div>
                                            {isSelected && (
                                                <Check className="size-4 text-crm-primary-normal" />
                                            )}
                                        </CommandItem>
                                    );
                                })}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

        </div>
    );
};

export default FollowerSelector;
