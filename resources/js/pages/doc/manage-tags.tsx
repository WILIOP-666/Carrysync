import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';
import {
    Tag, Layers, Circle, Code2,
    Route, Database, CheckCircle2, Info, Pencil,
} from 'lucide-react';

const toc: TocItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'key-features', label: 'Key Features' },
    { id: 'tag-colors', label: 'Tag Colors' },
    { id: 'screenshots', label: 'Screenshots' },
    { id: 'routes', label: 'Routes & API' },
    { id: 'data-models', label: 'Data Models' },
    { id: 'dependencies', label: 'Dependencies' },
];

const tagColors = [
    { hex: '#101828', label: 'Charcoal', name: 'Default / Dark', textClass: 'text-white' },
    { hex: '#6363AE', label: 'Interlace Purple', name: 'Brand Accent', textClass: 'text-white' },
    { hex: '#F79009', label: 'Amber', name: 'Warning / Pending', textClass: 'text-white' },
    { hex: '#079455', label: 'Emerald', name: 'Success / Active', textClass: 'text-white' },
    { hex: '#FF452C', label: 'Red', name: 'Urgent / High Priority', textClass: 'text-white' },
];

const routes = [
    { m: 'GET', p: '/tags', a: 'index', d: 'List all tag groups with their items' },
    { m: 'POST', p: '/tags', a: 'store', d: 'Create a new tag group (type)' },
    { m: 'PUT', p: '/tags/{id}', a: 'update', d: 'Rename a tag group' },
    { m: 'DELETE', p: '/tags/{tag}', a: 'destroy', d: 'Delete a tag group and its items' },
    { m: 'POST', p: '/tags/item', a: 'storeItem', d: 'Create a new tag item within a group' },
    { m: 'PUT', p: '/tags/item/{id}', a: 'updateItem', d: 'Update tag item name, color, or status' },
    { m: 'DELETE', p: '/tags/item/{id}', a: 'destroyItem', d: 'Delete a tag item' },
];

const models = [
    {
        name: 'TagsType',
        path: 'app/Models/TagsType.php',
        table: 'tags_types',
        key: 'id',
        fields: 'tags_type_name',
        relations: 'hasMany(TagsItem)',
        desc: 'Represents a tag group (e.g., "Priority", "Source", "Status").',
    },
    {
        name: 'TagsItem',
        path: 'app/Models/TagsItem.php',
        table: 'tags_items',
        key: 'id',
        fields: 'tags_types_id, tags_item_name, item_color, status (boolean)',
        relations: 'belongsTo(TagsType)',
        desc: 'A single tag value (e.g., "High", "LinkedIn", "Needs Follow-Up") with a display colour.',
    },
];

const components = [
    { name: 'CreateTagGroupForm', path: 'components/tags/CreateTagGroupForm.tsx', use: 'Inline form for adding a new tag group with a name input.' },
    { name: 'TagGroupCard', path: 'components/tags/TagGroupCard.tsx', use: 'Collapsible card listing tag items with inline edit and delete.' },
    { name: 'ManageTagsHeader', path: 'components/tags/ManageTagsHeader.tsx', use: 'Header bar with status filter and expand/collapse all toggle.' },
    { name: 'HeaderContent', path: 'components/ui/HeaderContent.tsx', use: 'Shared page header component with search and action slot.' },
];

export default function ManageTagsDoc() {
    return (
        <>
            <Head title="Manage Tags | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-12 pb-10">

                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Manage Tags</h1>
                        <p className="mt-2 text-sm text-gray-500 max-w-2xl leading-relaxed">
                            Create and organise custom tag groups and items used to classify and filter
                            clients and records throughout the CRM.
                        </p>
                    </div>

                    {/* Overview */}
                    <section id="overview" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Overview</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            The <strong>Manage Tags</strong> module lets administrators define a taxonomy of
                            labels that can be applied to clients. Tags are organised in a two-level hierarchy:
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2 mb-4">
                            <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Layers className="h-4 w-4 text-violet-600" />
                                    <h3 className="text-xs font-bold text-violet-700 uppercase tracking-wider">Tag Group (TagsType)</h3>
                                </div>
                                <p className="text-xs text-violet-600 leading-relaxed">
                                    A category of tags. Examples: <em>"Priority"</em>, <em>"Lead Source"</em>,
                                    <em>"Visa Type"</em>. A group contains one or more tag items.
                                </p>
                            </div>
                            <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Tag className="h-4 w-4 text-blue-600" />
                                    <h3 className="text-xs font-bold text-blue-700 uppercase tracking-wider">Tag Item (TagsItem)</h3>
                                </div>
                                <p className="text-xs text-blue-600 leading-relaxed">
                                    An individual label within a group. Examples: <em>"High"</em>, <em>"LinkedIn"</em>,
                                    <em>"Student Visa"</em>. Each item has a colour and active/inactive status.
                                </p>
                            </div>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Tags created here appear in the client profile for consultants to assign.
                            They also power the tag filter on the client list page, enabling teams to quickly
                            segment their client base.
                        </p>
                    </section>

                    {/* Key Features */}
                    <section id="key-features" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Key Features</h2>
                        <ul className="space-y-2">
                            {[
                                'Two-level tag hierarchy: Tag Groups (types) contain Tag Items.',
                                'Create new tag groups inline without leaving the page.',
                                'Add tag items to any group with a name, colour picker, and active/inactive toggle.',
                                'Inline editing — click any tag item row to rename, recolour, or toggle status.',
                                'Filter by status: All, Active, or Inactive.',
                                'Global search that queries both group names and item names simultaneously.',
                                'Expand/collapse all tag groups with a single toggle button.',
                                'Delete tag groups (cascades to all items) or individual items.',
                                'Five curated brand-aligned colours for consistent visual tagging.',
                            ].map((item) => (
                                <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Tag Colors */}
                    <section id="tag-colors" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Tag Colors</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            Each tag item is assigned one of five predefined colours. These colours are stored
                            as hex values in the <code className="text-gray-700">item_color</code> column
                            and rendered as coloured badge chips across the CRM.
                        </p>
                        <div className="grid gap-3 sm:grid-cols-5">
                            {tagColors.map((c) => (
                                <div key={c.hex} className="rounded-xl border border-gray-200 overflow-hidden">
                                    <div
                                        className="h-16 flex items-center justify-center"
                                        style={{ backgroundColor: c.hex }}
                                    >
                                        <Circle className={`h-5 w-5 ${c.textClass} opacity-60`} />
                                    </div>
                                    <div className="p-2 text-center">
                                        <p className="text-[11px] font-semibold text-gray-700">{c.label}</p>
                                        <code className="text-[10px] text-gray-400">{c.hex}</code>
                                        <p className="text-[10px] text-gray-400 mt-0.5">{c.name}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 rounded-lg border border-gray-200/80 overflow-hidden">
                            <div className="px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
                                <h3 className="text-xs font-bold text-gray-700">Tag Item Rendering Example</h3>
                            </div>
                            <div className="p-4 flex flex-wrap gap-2">
                                {[
                                    { label: 'High Priority', color: '#FF452C' },
                                    { label: 'LinkedIn', color: '#6363AE' },
                                    { label: 'Active', color: '#079455' },
                                    { label: 'Pending Docs', color: '#F79009' },
                                    { label: 'Default', color: '#101828' },
                                ].map((tag) => (
                                    <span
                                        key={tag.label}
                                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-white"
                                        style={{ backgroundColor: tag.color }}
                                    >
                                        <Tag className="h-3 w-3" />
                                        {tag.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Screenshots */}
                    {/* <section id="screenshots" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Screenshots</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Manage Tags — Main Page</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/manage-tags.png" alt="Manage Tags" className="w-full" />
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Tag Item Inline Edit</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/tag-item-edit.png" alt="Tag Item Edit" className="w-full" />
                                </div>
                            </div>
                        </div>
                    </section> */}

                    {/* Routes */}
                    <section id="routes" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Routes & API</h2>
                        <div>
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Route className="h-3 w-3" /> Tag Routes — Controller: TagController
                            </h3>
                            <div className="overflow-hidden rounded-lg border border-gray-200/80 bg-white">
                                <table className="w-full text-[11px]">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500">
                                            <th className="px-4 py-2 text-left font-semibold">Method</th>
                                            <th className="px-4 py-2 text-left font-semibold">Endpoint</th>
                                            <th className="px-4 py-2 text-left font-semibold">Action</th>
                                            <th className="px-4 py-2 text-left font-semibold hidden sm:table-cell">Description</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {routes.map((row) => (
                                            <tr key={row.p + row.m} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-4 py-2 font-bold text-gray-400">{row.m}</td>
                                                <td className="px-4 py-2"><code className="text-[#6363AE]">{row.p}</code></td>
                                                <td className="px-4 py-2 text-gray-500 italic">{row.a}</td>
                                                <td className="px-4 py-2 text-gray-400 hidden sm:table-cell">{row.d}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                    {/* Data Models */}
                    <section id="data-models" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Data Models</h2>
                        <div className="space-y-4">
                            {models.map((model) => (
                                <div key={model.name} className="rounded-lg border border-gray-200/80 bg-white overflow-hidden">
                                    <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
                                        <Database className="h-3.5 w-3.5 text-[#6363AE]" />
                                        <h3 className="text-xs font-bold text-gray-800">{model.name}</h3>
                                        <span className="ml-2 text-[10px] text-gray-400 italic">table: {model.table}</span>
                                        <span className="ml-auto text-[10px] text-gray-400 font-mono">{model.path}</span>
                                    </div>
                                    <div className="p-4 space-y-2">
                                        <p className="text-xs text-gray-500 italic mb-2">{model.desc}</p>
                                        <div className="flex gap-2 text-[11px]">
                                            <span className="font-semibold text-gray-500 shrink-0">Primary Key:</span>
                                            <code className="text-[#6363AE]">{model.key}</code>
                                        </div>
                                        <div className="flex gap-2 text-[11px]">
                                            <span className="font-semibold text-gray-500 shrink-0">Fillable Fields:</span>
                                            <span className="text-gray-600">{model.fields}</span>
                                        </div>
                                        <div className="flex gap-2 text-[11px]">
                                            <span className="font-semibold text-gray-500 shrink-0">Relationships:</span>
                                            <span className="text-gray-600">{model.relations}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">
                                <strong>Status Cast:</strong> The <code className="text-blue-900">status</code> field on
                                <code className="text-blue-900 ml-1">TagsItem</code> is cast to a boolean
                                (<code className="text-blue-900">true</code> = active, <code className="text-blue-900">false</code> = inactive).
                                This allows inactive tags to remain in the database for historical reference without
                                appearing in the client-facing tag selector.
                            </p>
                        </div>
                    </section>

                    {/* Dependencies */}
                    <section id="dependencies" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Dependencies</h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {components.map((comp) => (
                                <div key={comp.name} className="p-3 rounded-lg border border-gray-200 bg-white">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Code2 className="h-3.5 w-3.5 text-indigo-500" />
                                        <h4 className="text-xs font-bold text-gray-800">{comp.name}</h4>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mb-1.5 font-mono truncate" title={comp.path}>{comp.path}</p>
                                    <p className="text-[11px] text-gray-600 leading-relaxed">{comp.use}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 rounded-lg border border-gray-200/80 overflow-hidden">
                            <div className="px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
                                <h3 className="text-xs font-bold text-gray-700">Used-By Modules</h3>
                            </div>
                            <div className="p-4">
                                <p className="text-xs text-gray-500 leading-relaxed mb-3">
                                    Tags created here are consumed by the following modules:
                                </p>
                                <div className="space-y-2">
                                    {[
                                        { module: 'Client Management', usage: 'Multi-select tag picker on client profile. Tags display as coloured badges on the client list table and detail header.' },
                                        { module: 'Client List Filters', usage: 'Tag filter dropdown on the client index page for quick segmentation.' },
                                        { module: 'Client Export', usage: 'Tags are included in CSV exports as a comma-separated column.' },
                                    ].map((item) => (
                                        <div key={item.module} className="flex gap-3 text-[11px]">
                                            <Pencil className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#6363AE]" />
                                            <div>
                                                <strong className="text-gray-700">{item.module}:</strong>
                                                <span className="text-gray-500 ml-1">{item.usage}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 p-4 rounded-xl border border-amber-200 bg-amber-50/50">
                            <p className="text-xs text-amber-800 leading-relaxed flex gap-2">
                                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>
                                    <strong>Best Practice:</strong> Keep tag group names short and descriptive
                                    (e.g., "Priority", "Source", "Visa Type"). Avoid creating overlapping groups.
                                    Only <strong>active</strong> tag items appear in the client tag picker —
                                    deactivate items instead of deleting them to preserve historical data integrity.
                                </span>
                            </p>
                        </div>
                    </section>

                </div>
            </DocLayout>
        </>
    );
}
