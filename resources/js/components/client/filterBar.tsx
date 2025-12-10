import { Search, SlidersHorizontal, LayoutGrid, Calendar } from "lucide-react";

interface FilterBarProps {
  onSearch?: (value: string) => void;
}

export default function FilterBar({ onSearch }: FilterBarProps) {
  return (
    <div className="border-b border-app-border px-6 py-4 bg-app-bg">
      <div className="flex items-center gap-4 flex-wrap">
        {/* Search Input */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-app-border bg-app-bg h-9">
          <Search className="w-5 h-5 text-app-text-muted flex-shrink-0" />
          <input
            type="text"
            placeholder="Search Particular"
            onChange={(e) => onSearch?.(e.target.value)}
            className="text-xs text-app-text placeholder-app-text-muted bg-transparent outline-none flex-1 min-w-0"
          />
        </div>

        {/* Saved Filters Button */}
        <button className="flex items-center gap-2 px-3 py-2 h-9 rounded-lg border border-app-border bg-app-bg text-app-text-muted text-xs font-medium hover:bg-app-bg-light transition-colors">
          <SlidersHorizontal className="w-5 h-5 flex-shrink-0" />
          <span>Saved Filters</span>
        </button>

        {/* Application Filter */}
        <button className="flex items-center gap-2 px-3 py-2 h-9 rounded-lg border border-app-border bg-app-bg hover:bg-app-bg-light transition-colors">
          <LayoutGrid className="w-5 h-5 text-app-text-muted flex-shrink-0" />
          <span className="text-xs">
            <span className="text-app-text-muted">Application</span>
            <span className="text-app-text font-medium">: ALL</span>
          </span>
          <svg className="w-5 h-5 text-app-text-muted flex-shrink-0" viewBox="0 0 20 20" fill="none">
            <path
              d="M4.99902 7.5L9.99902 12.5L14.999 7.5"
              stroke="currentColor"
              strokeWidth="1.67"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Date Filter */}
        <button className="flex items-center gap-2 px-3 py-2 h-9 rounded-lg border border-app-border bg-app-bg hover:bg-app-bg-light transition-colors">
          <Calendar className="w-5 h-5 text-app-text-muted flex-shrink-0" />
          <span className="text-xs text-app-text font-medium">Date</span>
          <svg className="w-5 h-5 text-app-text-muted flex-shrink-0" viewBox="0 0 20 20" fill="none">
            <path
              d="M4.99902 7.5L9.99902 12.5L14.999 7.5"
              stroke="currentColor"
              strokeWidth="1.67"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
