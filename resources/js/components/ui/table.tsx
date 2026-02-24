import * as React from "react"

import { cn } from "@/lib/utils"

// ── Sort direction type ───────────────────────────────────────────────────────
export type SortDirection = 'asc' | 'desc' | null

// ── Sort icon — matches /public/Assets/short-*.svg ───────────────────────────
function SortIcon({ direction }: { direction: SortDirection }) {
  // Default   : both arrows #CECED3 (grey)
  // Ascending : bottom arrow #5555B6 (purple), top grey
  // Descending: top arrow   #5555B6 (purple), bottom grey
  const topColor    = direction === 'desc' ? '#5555B6' : '#CECED3'
  const bottomColor = direction === 'asc'  ? '#5555B6' : '#CECED3'

  return (
    <svg
      width="11"
      height="18"
      viewBox="0 0 13 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M10.1184 7.57271L8.37964 5.83396L7.31798 4.76687C6.86839 4.31729 6.13714 4.31729 5.68756 4.76687L2.88173 7.57271C2.51339 7.94104 2.77881 8.56938 3.29339 8.56938H6.33214H9.70673C10.2267 8.56938 10.4867 7.94104 10.1184 7.57271Z"
        fill={topColor}
      />
      <path
        d="M9.70665 13.4297H6.33207H3.29332C2.77332 13.4297 2.51332 14.058 2.88165 14.4264L5.68749 17.2322C6.13707 17.6818 6.86832 17.6818 7.3179 17.2322L8.38499 16.1651L10.1237 14.4264C10.4867 14.058 10.2267 13.4297 9.70665 13.4297Z"
        fill={bottomColor}
      />
    </svg>
  )
}

// ── Column menu icon (⋮) — shown on hover in each sortable header ─────────────
function ColumnMenuIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0">
    </svg>
  )
}

// ── Table ─────────────────────────────────────────────────────────────────────
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto rounded-lg custom-scrollbar">
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-xs", className)}
        {...props}
      />
    </div>
  )
}

// ── TableHeader ───────────────────────────────────────────────────────────────
function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b [&_tr]:border-[#E4E7EC] border-b-crm-stroke-light text-crm-grey-h3 font-light", className)}
      {...props}
    />
  )
}

// ── TableBody ─────────────────────────────────────────────────────────────────
function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("divide-y divide-[#E4E7EC] [&_tr:last-child]:border-0 px-4 py-2", className)}
      {...props}
    />
  )
}

// ── TableFooter ───────────────────────────────────────────────────────────────
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-[#F9FAFB] border-t border-[#E4E7EC] font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

// ── TableRow ──────────────────────────────────────────────────────────────────
function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-crm-stroke-hard bg-white transition-colors duration-150",
        "hover:bg-crm-hover-table-selection",
        "data-[state=selected]:bg-crm-hover-table-selection",
        className
      )}
      {...props}
    />
  )
}

// ── TableHead ─────────────────────────────────────────────────────────────────
interface TableHeadProps extends React.ComponentProps<"th"> {
  /** Enable sort icon + pointer cursor */
  sortable?: boolean
  /** Current sort direction for this column */
  sortDirection?: SortDirection
  /** Called when the header is clicked (only when sortable=true) */
  onSort?: () => void
  /** Hide the ⋮ column menu icon */
  hideMenu?: boolean
}

function TableHead({
  className,
  sortable = false,
  sortDirection = null,
  onSort,
  hideMenu = false,
  children,
  ...props
}: TableHeadProps) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-11 px-3 text-left align-middle whitespace-nowrap",
        "text-xs text-crm-grey-h3",
        "border-r border-b border-crm-stroke-light last:border-r-0",
        "[&:has([role=checkbox])]:pr-2 [&>[[role=checkbox]]:translate-y-[2px]",
        sortable && "cursor-pointer select-none",
        className
      )}
      onClick={sortable ? onSort : undefined}
      {...props}
    >
      {sortable ? (
        <div className="flex items-center justify-between gap-1 group">
          {/* Label + sort arrows */}
          <div className="flex items-center gap-1.5">
            <span>{children}</span>
            <SortIcon direction={sortDirection ?? null} />
          </div>
          {/* Column ⋮ menu — visible on hover */}
          {!hideMenu && (
            <span
              className="opacity-0 group-hover:opacity-100 transition-opacity ml-1"
              onClick={(e) => e.stopPropagation()}
            >
              <ColumnMenuIcon />
            </span>
          )}
        </div>
      ) : (
        children
      )}
    </th>
  )
}

// ── TableCell ─────────────────────────────────────────────────────────────────
function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-3 py-2 align-middle text-sm text-crm-grey-h1 text-nowrap",
        "border-r border-b border-crm-stroke-light last:border-r-0",
        "[&:has([role=checkbox])]:pr-2 [&>[[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  )
}

// ── TableCaption ──────────────────────────────────────────────────────────────
function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm text-center", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
