import React, { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import axios from 'axios';

interface AutocompleteClient {
    id: string;
    internal_id: string;
    name: string;
    email: string;
    phone: string;
    avatar: string | null;
    branch_name: string;
}

interface ClientSearchAutocompleteProps {
    value: string;
    onChange: (value: string) => void;
    onSearch: (value: string) => void;
    placeholder?: string;
    className?: string;
}

// Custom hook for debouncing
function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}

export default function ClientSearchAutocomplete({
    value,
    onChange,
    onSearch,
    placeholder = "Search Particular",
    className = ""
}: ClientSearchAutocompleteProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [suggestions, setSuggestions] = useState<AutocompleteClient[]>([]);
    const [recentSearches, setRecentSearches] = useState<AutocompleteClient[]>([]);
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const debouncedSearchTerm = useDebounce(value, 300);

    // Initialize recent searches from local storage
    useEffect(() => {
        try {
            const stored = localStorage.getItem('recent_client_searches');
            if (stored) {
                setRecentSearches(JSON.parse(stored));
            }
        } catch (e) {
            console.error("Failed to parse recent searches", e);
        }
    }, []);

    // Handle clicking outside to close
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // Fetch suggestions
    useEffect(() => {
        if (!debouncedSearchTerm.trim()) {
            setSuggestions([]);
            return;
        }

        const fetchSuggestions = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`/clients/search-particular?keyword=${encodeURIComponent(debouncedSearchTerm)}`);
                setSuggestions(response.data);
            } catch (error) {
                console.error("Failed to fetch autocomplete suggestions", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSuggestions();
    }, [debouncedSearchTerm]);

    const handleSelectClient = (client: AutocompleteClient) => {
        // Save to recent searches
        const updatedRecent = [client, ...recentSearches.filter(c => c.id !== client.id)].slice(0, 5);
        setRecentSearches(updatedRecent);
        localStorage.setItem('recent_client_searches', JSON.stringify(updatedRecent));
        
        setIsOpen(false);
        // Navigate to client detail
        router.visit(`/clients/${client.id}/detail`);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            setIsOpen(false);
            onSearch(value);
        }
    };

    // Helper to highlight matched text
    const highlightMatch = (text: string, query: string) => {
        if (!query.trim()) return <span>{text}</span>;
        
        const regex = new RegExp(`(${query})`, 'gi');
        const parts = text.split(regex);
        
        return (
            <span>
                {parts.map((part, i) => 
                    regex.test(part) ? (
                        <span key={i} className="bg-yellow-200 text-gray-900">{part}</span>
                    ) : (
                        <span key={i}>{part}</span>
                    )
                )}
            </span>
        );
    };

    const showRecent = !value.trim() && recentSearches.length > 0;
    const showSuggestions = value.trim().length > 0;
    
    // Check if dropdown should render content
    const hasContent = showRecent || showSuggestions;

    return (
        <div ref={wrapperRef} className="relative flex-shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
            <Input
                ref={inputRef}
                placeholder={placeholder}
                className={className}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setIsOpen(true)}
                onKeyDown={handleKeyDown}
            />

            {isOpen && hasContent && (
                <div className="absolute left-0 top-full mt-2 w-[500px] bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden flex flex-col max-h-[400px]">
                    <div className="overflow-y-auto flex-1 p-2">
                        {/* Recent Searches */}
                        {showRecent && (
                            <div className="mb-2">
                                <h3 className="text-xs font-medium text-gray-400 px-3 py-2">Recent searches</h3>
                                <div className="space-y-1">
                                    {recentSearches.map((client) => (
                                        <ClientListItem 
                                            key={`recent-${client.id}`} 
                                            client={client} 
                                            query=""
                                            onClick={() => handleSelectClient(client)} 
                                            highlightMatch={highlightMatch}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Suggestions */}
                        {showSuggestions && (
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 px-3 py-2">Suggestions</h3>
                                {loading ? (
                                    <div className="px-5 py-6 text-center text-sm text-gray-500">
                                        Searching...
                                    </div>
                                ) : suggestions.length > 0 ? (
                                    <div className="space-y-1">
                                        {suggestions.map((client) => (
                                            <ClientListItem 
                                                key={`suggestion-${client.id}`} 
                                                client={client} 
                                                query={value}
                                                onClick={() => handleSelectClient(client)}
                                                highlightMatch={highlightMatch}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="px-5 py-6 text-center text-sm text-gray-500">
                                        No matches found.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* See all results */}
                    <div 
                        className="px-5 py-3 border-t border-gray-100 bg-gray-50 text-sm font-medium text-[#4B84F1] hover:text-[#3B74E1] cursor-pointer transition-colors"
                        onClick={() => {
                            setIsOpen(false);
                            onSearch(value);
                        }}
                    >
                        See all results
                    </div>
                </div>
            )}
        </div>
    );
}

// Child component for list items
function ClientListItem({ 
    client, 
    query, 
    onClick, 
    highlightMatch 
}: { 
    client: AutocompleteClient, 
    query: string, 
    onClick: () => void,
    highlightMatch: (text: string, query: string) => React.ReactNode
}) {
    return (
        <div 
            className="flex items-start gap-3 p-3 hover:bg-gray-50 cursor-pointer rounded-lg transition-colors group"
            onClick={onClick}
        >
            {/* Avatar */}
            <div className="w-10 h-10 rounded-full border border-gray-200 flex-shrink-0 overflow-hidden bg-gray-100 flex items-center justify-center">
                {client.avatar ? (
                    <img src={client.avatar} alt={client.name} className="w-full h-full object-cover" />
                ) : (
                    <span className="text-[#6363AE] text-sm font-semibold uppercase">
                        {client.name.charAt(0) || '?'}
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 flex flex-col gap-1">
                {/* Top Row: Name & ID + Client Badge */}
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm font-medium text-gray-900 truncate">
                            {highlightMatch(client.name, query)}
                        </span>
                        <span className="text-xs text-gray-500 whitespace-nowrap">
                            #{client.internal_id || client.id}
                        </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-[#F0F0FF] text-[#5555B6] text-[10px] font-medium flex-shrink-0">
                        Client
                    </span>
                </div>

                {/* Bottom Row: Contact info + Branch Name */}
                <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-gray-500 truncate">
                        {client.email} {client.phone && <span className="mx-1">•</span>} {client.phone}
                    </div>
                    <div className="text-xs text-gray-500 truncate max-w-[150px] text-right">
                        {client.branch_name}
                    </div>
                </div>
            </div>
        </div>
    );
}
