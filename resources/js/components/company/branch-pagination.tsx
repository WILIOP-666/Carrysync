import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface BranchPaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

function buildPages(current: number, total: number): (number | 'ellipsis')[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    if (current <= 3) {
        return [1, 2, 3, 'ellipsis', total - 2, total - 1, total];
    }
    if (current >= total - 2) {
        return [1, 'ellipsis', total - 2, total - 1, total];
    }
    return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total];
}

export function BranchPagination({ currentPage, totalPages, onPageChange }: BranchPaginationProps) {
    const pages = buildPages(currentPage, totalPages);

    const goTo = (page: number) => {
        if (page < 1 || page > totalPages || page === currentPage) return;
        onPageChange(page);
    };

    return (
        <div className="mb-16 flex items-center justify-between border-t px-6 py-6">
            {/* Previous */}
            <button
                onClick={() => goTo(currentPage - 1)}
                disabled={currentPage <= 1}
                className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D0D5DD]',
                    'text-xs font-medium text-[#344054] bg-white',
                    'hover:bg-[#F9FAFB] transition-colors duration-150 select-none',
                    'disabled:opacity-40 disabled:cursor-not-allowed',
                )}
            >
                <ChevronLeft className="h-4 w-4" />
                Previous
            </button>

            {/* Page numbers */}
            <div className="flex items-center gap-0.5">
                {pages.map((p, idx) =>
                    p === 'ellipsis' ? (
                        <span
                            key={`ellipsis-${idx}`}
                            className="flex h-9 w-9 items-center justify-center text-xs text-[#667085] select-none"
                        >
                            ...
                        </span>
                    ) : (
                        <button
                            key={p}
                            onClick={() => goTo(p)}
                            aria-current={p === currentPage ? 'page' : undefined}
                            className={cn(
                                'flex h-9 w-9 items-center justify-center rounded-lg',
                                'text-xs font-medium transition-colors duration-150 select-none',
                                p === currentPage
                                    ? 'bg-crm-primary-normal text-white font-semibold'
                                    : 'text-[#667085] hover:bg-[#F9FAFB] hover:text-[#344054]',
                            )}
                        >
                            {p}
                        </button>
                    ),
                )}
            </div>

            {/* Next */}
            <button
                onClick={() => goTo(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D0D5DD]',
                    'text-xs font-medium text-[#344054] bg-white',
                    'hover:bg-[#F9FAFB] transition-colors duration-150 select-none',
                    'disabled:opacity-40 disabled:cursor-not-allowed',
                )}
            >
                Next
                <ChevronRight className="h-4 w-4" />
            </button>
        </div>
    );
}
