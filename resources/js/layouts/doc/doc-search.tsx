import { docSearchIndex, type DocSearchEntry } from '@/layouts/doc/search-index';
import { Link } from '@inertiajs/react';
import { Search, ArrowRight, FileText, X, Command } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type SearchResult = DocSearchEntry & { score: number; matchedTerms: string[] };

function highlightMatch(text: string, terms: string[]): React.ReactNode {
    if (!terms.length) return text;

    // Build a regex that matches any of the search terms
    const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) => {
        const isMatch = terms.some((t) => part.toLowerCase() === t.toLowerCase());
        return isMatch ? (
            <mark key={i} className="rounded bg-yellow-200/80 px-0.5 text-yellow-900">{part}</mark>
        ) : (
            <span key={i}>{part}</span>
        );
    });
}

function search(query: string): SearchResult[] {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];

    const terms = trimmed.split(/\s+/).filter(Boolean);

    const scored: SearchResult[] = docSearchIndex.map((entry) => {
        let score = 0;
        const matchedTerms: string[] = [];
        const titleLower = entry.title.toLowerCase();
        const sectionLower = (entry.section || '').toLowerCase();
        const keywordsLower = entry.keywords.toLowerCase();
        const categoryLower = entry.category.toLowerCase();

        for (const term of terms) {
            // Exact title match = high score
            if (titleLower === trimmed) { score += 100; matchedTerms.push(term); }
            // Title contains term
            else if (titleLower.includes(term)) { score += 30; matchedTerms.push(term); }
            // Section contains term
            if (sectionLower.includes(term)) { score += 15; matchedTerms.push(term); }
            // Category contains term
            if (categoryLower.includes(term)) { score += 5; matchedTerms.push(term); }
            // Keywords contain term
            if (keywordsLower.includes(term)) { score += 10; matchedTerms.push(term); }
        }

        // Bonus for matching multiple terms
        const uniqMatches = [...new Set(matchedTerms)];
        if (uniqMatches.length > 1) score += uniqMatches.length * 5;

        // Bonus for page-level entries (no section) — they are broader
        if (!entry.section && score > 0) score += 3;

        return { ...entry, score, matchedTerms: uniqMatches };
    });

    return scored
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 15);
}

// Category colors
const categoryColors: Record<string, string> = {
    Overview: 'bg-indigo-100 text-indigo-700',
    Backend: 'bg-blue-100 text-blue-700',
    Frontend: 'bg-emerald-100 text-emerald-700',
    Design: 'bg-orange-100 text-orange-700',
    'Core Features': 'bg-purple-100 text-purple-700',
};

export default function DocSearch() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    const results = useMemo(() => search(query), [query]);
    const terms = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query]);

    // Keyboard shortcut: Ctrl+K or Cmd+K
    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setOpen((prev) => !prev);
            }
            if (e.key === 'Escape') {
                setOpen(false);
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Focus input when opened
    useEffect(() => {
        if (open) {
            setQuery('');
            setActiveIndex(0);
            requestAnimationFrame(() => inputRef.current?.focus());
        }
    }, [open]);

    // Scroll active item into view
    useEffect(() => {
        if (!listRef.current) return;
        const active = listRef.current.querySelector(`[data-index="${activeIndex}"]`);
        active?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => Math.min(prev + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) => Math.max(prev - 1, 0));
            } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault();
                setOpen(false);
                // Navigate via Inertia
                const link = document.querySelector(`[data-search-link="${activeIndex}"]`) as HTMLAnchorElement;
                link?.click();
            }
        },
        [results, activeIndex],
    );

    if (!open) {
        return (
            <button
                onClick={() => setOpen(true)}
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white/80 px-3 py-1.5 text-xs text-gray-400 shadow-sm transition-all hover:border-gray-300 hover:shadow-md hover:text-gray-600 backdrop-blur"
            >
                <Search className="h-3.5 w-3.5" />
                <span>Search docs…</span>
                <kbd className="ml-4 hidden items-center gap-0.5 rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono text-[10px] text-gray-400 sm:inline-flex">
                    <Command className="h-2.5 w-2.5" />K
                </kbd>
            </button>
        );
    }

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-50 h-screen w-screen bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
                onClick={() => setOpen(false)}/>

            {/* Dialog */}
            <div className="fixed inset-x-0 top-[15%] z-50 mx-auto w-full max-w-xl px-4 animate-in slide-in-from-top-4 fade-in duration-200">
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">
                    {/* Search input */}
                    <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
                        <Search className="h-4 w-4 shrink-0 text-gray-400" />
                        <input
                            ref={inputRef}
                            value={query}
                            onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
                            onKeyDown={handleKeyDown}
                            placeholder="Search documentation…"
                            className="flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                        />
                        <button
                            onClick={() => setOpen(false)}
                            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Results */}
                    <div ref={listRef} className="max-h-80 overflow-y-auto py-2">
                        {query.trim() === '' && (
                            <div className="px-4 py-8 text-center">
                                <p className="text-sm text-gray-400">Type to search across all documentation pages</p>
                                <p className="mt-1 text-xs text-gray-300">Searches titles, sections, and keywords</p>
                            </div>
                        )}

                        {query.trim() !== '' && results.length === 0 && (
                            <div className="px-4 py-8 text-center">
                                <p className="text-sm text-gray-400">No results found for "{query}"</p>
                                <p className="mt-1 text-xs text-gray-300">Try different keywords</p>
                            </div>
                        )}

                        {results.map((result, i) => (
                            <Link
                                key={`${result.href}-${i}`}
                                href={result.href}
                                data-index={i}
                                data-search-link={i}
                                onClick={() => setOpen(false)}
                                className={`group flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                                    i === activeIndex
                                        ? 'bg-[#6363AE]/10 text-[#6363AE]'
                                        : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <FileText className={`h-4 w-4 shrink-0 ${i === activeIndex ? 'text-[#6363AE]' : 'text-gray-300'}`} />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium truncate">
                                            {highlightMatch(result.title, terms)}
                                        </span>
                                        <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${categoryColors[result.category] || 'bg-gray-100 text-gray-600'}`}>
                                            {result.category}
                                        </span>
                                    </div>
                                    {result.section && (
                                        <p className="mt-0.5 text-xs text-gray-400 truncate">
                                            → {highlightMatch(result.section, terms)}
                                        </p>
                                    )}
                                    {/* Show matching keywords */}
                                    <p className="mt-0.5 text-[10px] text-gray-300 truncate">
                                        {highlightMatch(
                                            result.keywords.split(' ').slice(0, 8).join(' '),
                                            terms,
                                        )}
                                    </p>
                                </div>
                                <ArrowRight className={`h-3.5 w-3.5 shrink-0 opacity-0 transition-all ${i === activeIndex ? 'opacity-100 text-[#6363AE]' : 'group-hover:opacity-60'}`} />
                            </Link>
                        ))}
                    </div>

                    {/* Footer hint */}
                    <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2 text-[10px] text-gray-300">
                        <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1"><kbd className="rounded border border-gray-200 bg-gray-50 px-1 py-0.5">↑↓</kbd> Navigate</span>
                            <span className="flex items-center gap-1"><kbd className="rounded border border-gray-200 bg-gray-50 px-1 py-0.5">↵</kbd> Open</span>
                            <span className="flex items-center gap-1"><kbd className="rounded border border-gray-200 bg-gray-50 px-1 py-0.5">Esc</kbd> Close</span>
                        </div>
                        <span>{results.length} result{results.length !== 1 ? 's' : ''}</span>
                    </div>
                </div>
            </div>
        </>
    );
}
