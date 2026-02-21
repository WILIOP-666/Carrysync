import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

// ── Types ─────────────────────────────────────────────────────────────────────

interface PaginationProps {
    /** Current active page (1-indexed) */
    currentPage?: number
    /** Total number of pages */
    totalPages?: number
    /** Called when the user navigates to a new page */
    onPageChange?: (page: number) => void
    className?: string
}

// ── Helper: build page number array with ellipsis ─────────────────────────────

function buildPages(current: number, total: number): (number | 'ellipsis')[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

    // Always show: 1, 2, 3, ..., last-2, last-1, last  (when near start)
    // or dynamic window around current page
    const pages: (number | 'ellipsis')[] = []

    if (current <= 3) {
        // Near the start
        pages.push(1, 2, 3, 'ellipsis')
        for (let i = total - 2; i <= total; i++) pages.push(i)
    } else if (current >= total - 2) {
        // Near the end
        pages.push(1, 'ellipsis')
        for (let i = total - 2; i <= total; i++) pages.push(i)
    } else {
        // Middle
        pages.push(1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total)
    }

    return pages
}

// ── Pagination component ───────────────────────────────────────────────────────

export default function Pagination({
    currentPage = 1,
    totalPages  = 10,
    onPageChange,
    className,
}: PaginationProps) {
    const pages = buildPages(currentPage, totalPages)

    const goTo = (page: number) => {
        if (page < 1 || page > totalPages || page === currentPage) return
        onPageChange?.(page)
    }

    const isPrevDisabled = currentPage <= 1
    const isNextDisabled = currentPage >= totalPages

    return (
        <div className={cn('flex items-center justify-between w-full px-6 py-3 border-t border-[#E5E7EB]', className)}>
            {/* ← Previous */}
            <button
                onClick={() => goTo(currentPage - 1)}
                disabled={isPrevDisabled}
                className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D0D5DD]',
                    'text-[13px] font-medium text-[#344054] bg-white',
                    'hover:bg-[#F9FAFB] transition-colors duration-150 select-none',
                    'disabled:opacity-40 disabled:cursor-not-allowed',
                )}
                aria-label="Previous page"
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
                            className="flex h-9 w-9 items-center justify-center text-[13px] text-[#667085] select-none"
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
                                'text-[13px] font-medium transition-colors duration-150 select-none',
                                p === currentPage
                                    ? 'bg-[#F0F0FA] text-[#5555B6] font-semibold'
                                    : 'text-[#667085] hover:bg-[#F9FAFB] hover:text-[#344054]',
                            )}
                        >
                            {p}
                        </button>
                    ),
                )}
            </div>

            {/* Next → */}
            <button
                onClick={() => goTo(currentPage + 1)}
                disabled={isNextDisabled}
                className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D0D5DD]',
                    'text-[13px] font-medium text-[#344054] bg-white',
                    'hover:bg-[#F9FAFB] transition-colors duration-150 select-none',
                    'disabled:opacity-40 disabled:cursor-not-allowed',
                )}
                aria-label="Next page"
            >
                Next
                <ChevronRight className="h-4 w-4" />
            </button>
        </div>
    )
}
