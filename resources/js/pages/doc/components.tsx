import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'notifications', label: 'Notifications' },
    { id: 'confirmation', label: 'Confirmation Modal' },
    { id: 'rich-text', label: 'Rich Text Editor' },
    { id: 'dropzone', label: 'Dropzone / File Upload' },
    { id: 'data-table', label: 'Data Table' },
    { id: 'pagination', label: 'Pagination' },
    { id: 'date-helpers', label: 'Date Helpers' },
    { id: 'app-tooltip', label: 'AppTooltip' },
    { id: 'header-content', label: 'HeaderContent' },
    { id: 'icon-assets', label: 'IconAssets' },
    { id: 'best-practices', label: 'Best Practices' },
];

export default function ComponentsDoc() {
    return (
        <>
            <Head title="Component Guide | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Component Guide</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            High-level shared components used across multiple modules. For atomic UI primitives, see the <a href="/documentation/ui-library" className="text-[#6363AE] hover:underline">UI Library</a>.
                        </p>
                    </div>

                    {/* Notifications */}
                    <section id="notifications">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Notifications</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Provided by <code className="text-[#6363AE]">NotificationContext</code>. Renders a full-width banner from any component.
                        </p>
                        <div className="mb-3 overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Type</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Color</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Usage</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { type: 'success', color: 'Green', usage: 'CRUD operations succeed' },
                                        { type: 'error', color: 'Red', usage: 'Server errors, validation failures' },
                                        { type: 'info', color: 'Blue', usage: 'Informational notices' },
                                        { type: 'warning', color: 'Amber', usage: 'Important warnings' },
                                    ].map((n, i) => (
                                        <tr key={n.type} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{n.type}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{n.color}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{n.usage}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`const { notify } = useNotification();
notify('success', 'Changes saved!');`}</pre>
                        </div>
                    </section>

                    {/* Confirmation Modal */}
                    <section id="confirmation">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Confirmation Modal</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            <code className="text-[#6363AE]">ConfirmationContext</code> provides a promise-based modal for destructive actions.
                        </p>
                        <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`const { confirm } = useConfirmation();

const handleDelete = async () => {
    const yes = await confirm(
        'Delete Client',
        'This action cannot be undone. All data will be lost.'
    );
    if (yes) {
        router.delete(\`/clients/\${id}\`);
    }
};`}</pre>
                        </div>
                    </section>

                    {/* Rich Text Editor */}
                    <section id="rich-text">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Rich Text Editor</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Used in notes and email composition. Wraps a WYSIWYG editor with toolbar controls.
                        </p>
                        <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`<RichTextEditor
    value={content}
    onChange={(html) => setContent(html)}
    placeholder="Write your note..."
/>`}</pre>
                        </div>
                        <div className="mt-3 rounded-lg border border-gray-200/80 p-3">
                            <p className="text-xs text-gray-500">
                                <strong>Features:</strong> Bold, Italic, Underline, Lists, Links, Headings, Undo/Redo
                            </p>
                        </div>
                    </section>

                    {/* Dropzone */}
                    <section id="dropzone">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Dropzone / File Upload</h2>
                        <p className="mb-3 text-sm text-gray-600">Drag-and-drop file upload component with preview.</p>
                        <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`<Dropzone
    onFilesAccepted={(files) => handleUpload(files)}
    accept={{ 'application/pdf': ['.pdf'], 'image/*': ['.png', '.jpg'] }}
    maxSize={10 * 1024 * 1024}   // 10 MB
    multiple={true}
/>`}</pre>
                        </div>
                    </section>

                    {/* Data Table */}
                    <section id="data-table">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Data Table</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Shared table component with sorting, column visibility, and actions.
                        </p>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Feature</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { f: 'Column sorting', d: 'Click header to sort ascending/descending' },
                                        { f: 'Row actions', d: 'Dropdown menu per row — edit, delete, view' },
                                        { f: 'Bulk selection', d: 'Checkbox-based multi select with bulk actions' },
                                        { f: 'Empty states', d: 'Graceful message when no data is available' },
                                        { f: 'Loading state', d: 'Skeleton/shimmer while data is fetching' },
                                    ].map((r, i) => (
                                        <tr key={r.f} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{r.f}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{r.d}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Pagination */}
                    <section id="pagination">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Pagination</h2>
                        <p className="mb-3 text-sm text-gray-600">Works with Laravel's paginator response.</p>
                        <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`<DataTablePagination
    currentPage={data.current_page}
    lastPage={data.last_page}
    perPage={data.per_page}
    total={data.total}
    onPageChange={(page) => router.get(url, { page })}
/>`}</pre>
                        </div>
                    </section>

                    {/* Date Helpers */}
                    <section id="date-helpers">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Date Helpers</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Utility function in <code className="text-[#6363AE]">lib/utils/date.ts</code> for parsing and formatting UTC dates to the user's local timezone.
                        </p>

                        <div className="mb-4 overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Function</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Input</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Output</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="bg-white">
                                        <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">formatUTCDate(dateStr)</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-600"><code>string | null | undefined</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-600">Formatted local date string</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="mb-3 rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`import { formatUTCDate } from '@/lib/utils/date';

// Parses UTC → local timezone
formatUTCDate('2026-02-24T06:52:00Z')
// → "24 Tue, Feb 2026 02:52 PM"  (if user is UTC+8)

formatUTCDate(null)       // → "No date"
formatUTCDate(undefined)  // → "No date"

// Also handles pre-formatted strings as fallback
formatUTCDate('22 Sun, Feb 2026 01:52 PM')
// → re-parses and localizes`}</pre>
                        </div>

                        <div className="rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">
                                💡 <strong>How it works:</strong> Appends <code>Z</code> to non-UTC strings, parses via <code>new Date()</code>,
                                then uses <code>toLocaleString('en-US')</code> to render in the user's local timezone.
                                Has a regex fallback for already-formatted strings.
                            </p>
                        </div>
                    </section>

                    {/* AppTooltip */}
                    <section id="app-tooltip">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">AppTooltip</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Convenience wrapper around Radix <code className="text-[#6363AE]">Tooltip</code> primitives.
                            Defined in <code className="text-[#6363AE]">components/ui/app-tooltip.tsx</code>.
                        </p>

                        <div className="mb-4 overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Prop</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Type</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Default</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { prop: 'message', type: 'string', def: '—', desc: 'Tooltip text (required)' },
                                        { prop: 'children', type: 'ReactNode', def: '—', desc: 'Trigger element' },
                                        { prop: 'side', type: '"top" | "right" | "bottom" | "left"', def: '"top"', desc: 'Placement side' },
                                        { prop: 'align', type: '"start" | "center" | "end"', def: '"center"', desc: 'Alignment relative to trigger' },
                                        { prop: 'delayDuration', type: 'number', def: '200', desc: 'Delay in ms before showing' },
                                        { prop: 'showArrow', type: 'boolean', def: 'true', desc: 'Show arrow pointer' },
                                        { prop: 'className', type: 'string', def: '—', desc: 'Extra classes for content' },
                                        { prop: 'disabled', type: 'boolean', def: 'false', desc: 'Disable tooltip entirely' },
                                    ].map((p, i) => (
                                        <tr key={p.prop} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{p.prop}</code></td>
                                            <td className="px-4 py-2"><code className="text-xs text-gray-500">{p.type}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-400">{p.def}</td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{p.desc}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mb-3 rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`import { AppTooltip } from '@/components/ui/app-tooltip';

// Basic usage
<AppTooltip message="Edit this client">
    <Button variant="ghost" size="icon">
        <PencilIcon />
    </Button>
</AppTooltip>

// Custom placement & no arrow
<AppTooltip message="Bottom aligned" side="bottom" showArrow={false}>
    <span>Hover me</span>
</AppTooltip>

// Disabled tooltip
<AppTooltip message="Won't show" disabled>
    <span>No tooltip here</span>
</AppTooltip>`}</pre>
                        </div>

                        <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                            <p className="text-xs text-amber-700">
                                ⚠️ <strong>Primitive vs Wrapper:</strong> Use <code>AppTooltip</code> (single-prop API) for standard tooltips.
                                Only use the raw <code>Tooltip + TooltipTrigger + TooltipContent</code> from <code>ui/tooltip.tsx</code>
                                when you need full control over portal/content rendering.
                            </p>
                        </div>
                    </section>

                    {/* HeaderContent */}
                    <section id="header-content">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">HeaderContent</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Shared page header component in <code className="text-[#6363AE]">components/ui/header-content.tsx</code>.
                            Renders the page title, icon, sidebar trigger, and optional <strong>branch</strong> + <strong>date</strong> filters.
                        </p>

                        <div className="mb-4 overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Prop</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Type</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { prop: 'title', type: 'string', desc: 'Page title shown next to the icon' },
                                        { prop: 'iconName', type: 'string?', desc: 'SVG icon from /assets/*.svg via IconAssets' },
                                        { prop: 'branches', type: 'Branch[]', desc: 'Office branches for the filter dropdown' },
                                        { prop: 'selectedBranch', type: 'string?', desc: 'Current branch id ("all" for all)' },
                                        { prop: 'onBranchChange', type: '(id: string) => void', desc: 'Fires on branch select' },
                                        { prop: 'selectedDate', type: 'DateFilterValue?', desc: 'Current date preset' },
                                        { prop: 'dateRange', type: 'DateRange?', desc: 'Custom date range { from, to }' },
                                        { prop: 'onDateChange', type: '(v: DateFilterValue) => void', desc: 'Fires on preset/custom select' },
                                        { prop: 'onDateRangeChange', type: '(range: DateRange) => void', desc: 'Fires when custom range confirmed' },
                                    ].map((p, i) => (
                                        <tr key={p.prop} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{p.prop}</code></td>
                                            <td className="px-4 py-2"><code className="text-xs text-gray-500">{p.type}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{p.desc}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mb-3 rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`import HeaderContent from '@/components/ui/header-content';

// Minimal — title only
<HeaderContent title="Dashboard" iconName="dashboard" />

// With branch + date filters
<HeaderContent
    title="Clients"
    iconName="clients"
    branches={branches}
    selectedBranch={branchId}
    onBranchChange={(id) => setBranchId(id)}
    selectedDate={dateFilter}
    onDateChange={(v) => setDateFilter(v)}
    dateRange={customRange}
    onDateRangeChange={(r) => setCustomRange(r)}
/>`}</pre>
                        </div>

                        <h3 className="mb-2 mt-4 text-sm font-medium text-gray-700">Date Filter Presets</h3>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Value</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Label</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { v: 'today', l: 'Today' },
                                        { v: 'yesterday', l: 'Yesterday' },
                                        { v: 'this_week', l: 'This Week' },
                                        { v: 'last_week', l: 'Last Week' },
                                        { v: 'this_month', l: 'This Month' },
                                        { v: 'last_month', l: 'Last Month' },
                                        { v: 'custom', l: 'Custom Range… (opens date picker popover)' },
                                    ].map((p, i) => (
                                        <tr key={p.v} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{p.v}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{p.l}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-3 rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">
                                💡 <strong>Layout:</strong> Left side shows <code>SidebarTrigger</code> + divider + icon + title.
                                Right side shows branch dropdown + date dropdown.
                                Selecting "Custom Range…" opens a popover with two date inputs.
                            </p>
                        </div>
                    </section>

                    {/* IconAssets */}
                    <section id="icon-assets">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">IconAssets</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            SVG icon loader in <code className="text-[#6363AE]">components/icon-assets.tsx</code>.
                            Loads icons from <code className="text-[#6363AE]">/public/assets/*.svg</code>.
                        </p>

                        <div className="mb-4 overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Export</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Props</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="bg-white">
                                        <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">IconAssets</code></td>
                                        <td className="px-4 py-2"><code className="text-xs text-gray-500">name, className?</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-600">Renders <code>&lt;img src="/assets/{'{name}'}.svg" /&gt;</code></td>
                                    </tr>
                                    <tr className="bg-gray-50/30">
                                        <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">KebabIcon</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-500">—</td>
                                        <td className="px-4 py-2 text-xs text-gray-600">Shortcut for the kebab menu icon (<code>Icon.svg</code>)</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="mb-3 rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`import { IconAssets, KebabIcon } from '@/components/icon-assets';

// Dynamic icon by name
<IconAssets name="dashboard" className="w-5 h-5" />
// → renders <img src="/assets/dashboard.svg" />

// In HeaderContent
<HeaderContent title="Clients" iconName="clients" />
// → internally uses <IconAssets name="clients" />

// Kebab (3-dot) icon shortcut
<KebabIcon />  // → <IconAssets name="Icon" className="w-5 h-5" />`}</pre>
                        </div>

                        <div className="rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">
                                💡 <strong>Adding new icons:</strong> Drop an SVG file into <code>public/assets/</code> (e.g. <code>reports.svg</code>),
                                then use <code>&lt;IconAssets name="reports" /&gt;</code>. No imports or build steps required.
                            </p>
                        </div>
                    </section>

                    {/* Best Practices */}
                    <section id="best-practices">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Best Practices</h2>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li className="flex items-start gap-2">
                                <span className="mt-0.5 text-green-500">✓</span>
                                <span>Always use <code className="text-[#6363AE]">useNotification()</code> for user feedback instead of native alerts.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="mt-0.5 text-green-500">✓</span>
                                <span>Use <code className="text-[#6363AE]">useConfirmation()</code> before destructive actions (delete, archive).</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="mt-0.5 text-green-500">✓</span>
                                <span>Prefer Inertia forms over raw Axios for CRUD operations.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="mt-0.5 text-green-500">✓</span>
                                <span>Keep page components thin — extract logic into sub-components.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="mt-0.5 text-red-400">✗</span>
                                <span>Avoid <code>window.alert()</code> or <code>window.confirm()</code>.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="mt-0.5 text-red-400">✗</span>
                                <span>Never create new UI primitives when <code className="text-[#6363AE]">components/ui/</code> already has what you need.</span>
                            </li>
                        </ul>
                    </section>
                </div>
            </DocLayout>
        </>
    );
}
