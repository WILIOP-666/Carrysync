import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from './select'

// ── Types ─────────────────────────────────────────────────────────────────────

interface PaginationProps {
    /** Current active page (1-indexed) */
    currentPage?: number
    /** Total number of pages */
    totalPages?: number
    /** Current items per page */
    itemsPerPage?: number
    /** Called when the user navigates to a new page */
    onPageChange?: (page: number) => void
    /** Called when the user changes items per page */
    onItemsPerPageChange?: (items: number) => void
    className?: string
}

// ── Helper: build page number array with ellipsis ─────────────────────────────

function buildPages(current: number, total: number): (number | 'ellipsis')[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

    const pages: (number | 'ellipsis')[] = []

    if (current <= 3) {
        pages.push(1, 2, 3, 'ellipsis')
        for (let i = total - 2; i <= total; i++) pages.push(i)
    } else if (current >= total - 2) {
        pages.push(1, 'ellipsis')
        for (let i = total - 2; i <= total; i++) pages.push(i)
    } else {
        pages.push(1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total)
    }

    return pages
}

// ── Items-per-page options for the service grid (multiples of 3) ───────────────
const SERVICE_PAGE_SIZES = [3, 6, 9]

// ── Pagination component ───────────────────────────────────────────────────────

export default function PaginationSvc({
    currentPage = 1,
    totalPages  = 1,
    itemsPerPage = 9,
    onPageChange,
    onItemsPerPageChange,
    className,
}: PaginationProps) {
    const pages = buildPages(currentPage, totalPages)

    const goTo = (page: number) => {
        if (page < 1 || page > totalPages || page === currentPage) return
        onPageChange?.(page)
    }

    const handleItemsPerPageChange = (value: string) => {
        const numValue = parseInt(value)
        if (!isNaN(numValue) && numValue > 0) {
            onItemsPerPageChange?.(numValue)
        }
    }

    const isPrevDisabled = currentPage <= 1
    const isNextDisabled = currentPage >= totalPages

    return (
        <div className={cn('relative flex items-center justify-between w-full px-6 py-3 border-t border-[#E5E7EB]', className)}>
            <div className="flex items-center gap-4">
                {/* ← Previous */}
                <button
                    onClick={() => goTo(currentPage - 1)}
                    disabled={isPrevDisabled}
                    className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D0D5DD]',
                        'text-xs font-medium text-[#344054] bg-white',
                        'hover:bg-[#F9FAFB] transition-colors duration-150 select-none',
                        'disabled:opacity-40 disabled:cursor-not-allowed',
                    )}
                    aria-label="Previous page"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                </button>

                {/* Items per page — grid-friendly sizes */}
                <div className="flex items-center gap-2 text-xs font-medium text-[#667085]">
                    <span>Show</span>
                    <Select value={String(itemsPerPage)} onValueChange={handleItemsPerPageChange}>
                        <SelectTrigger className="w-[70px] h-8 text-xs border-[#D0D5DD] font-semibold text-[#344054]">
                            <SelectValue placeholder={itemsPerPage} />
                        </SelectTrigger>
                        <SelectContent>
                            {Array.from(new Set([itemsPerPage, ...SERVICE_PAGE_SIZES]))
                                .sort((a, b) => a - b)
                                .map(val => (
                                <SelectItem key={val} value={String(val)} className="text-xs">
                                    {val}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <span>Items</span>
                </div>
            </div>

            {/* Page numbers */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-0.5">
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
                    'text-xs font-medium text-[#344054] bg-white',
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
