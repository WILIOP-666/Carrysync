import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';
import {
    Globe, BarChart3, Package, GitBranch, Code2,
    Route, Database, CheckCircle2, Info, Users, Building2,
} from 'lucide-react';

const toc: TocItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'key-features', label: 'Key Features' },
    { id: 'partner-tabs', label: 'Partner Detail Tabs' },
    { id: 'screenshots', label: 'Screenshots' },
    { id: 'routes', label: 'Routes & API' },
    { id: 'data-models', label: 'Data Models' },
    { id: 'dependencies', label: 'Dependencies' },
];

const tabs = [
    {
        icon: BarChart3,
        name: 'Applications',
        color: 'text-blue-600',
        bg: 'bg-blue-50',
        border: 'border-blue-100',
        desc: 'All student applications submitted to this partner. Shows statistics (In Progress, Completed, Discontinued, Enrolled) with a yearly performance chart and a filterable applications table.',
    },
    {
        icon: Package,
        name: 'Products',
        color: 'text-violet-600',
        bg: 'bg-violet-50',
        border: 'border-violet-100',
        desc: 'Courses and programmes offered by this partner. Each product includes name, duration, intake dates, and fees. Linked to applications via the product_id foreign key.',
    },
    {
        icon: Building2,
        name: 'Other Tabs',
        color: 'text-gray-500',
        bg: 'bg-gray-100',
        border: 'border-gray-200',
        desc: 'Additional tabs (e.g., Contacts, Documents, Notes) are reserved for future implementation and currently show a "Coming Soon" placeholder.',
    },
];

const routes = [
    { m: 'GET', p: '/partners', a: 'index', d: 'Paginated partner list with filters' },
    { m: 'GET', p: '/partners/create', a: 'create', d: 'Show partner creation form' },
    { m: 'POST', p: '/partners', a: 'store', d: 'Create new partner' },
    { m: 'GET', p: '/partners/{id}/detail', a: 'show', d: 'Partner detail with tabs' },
    { m: 'GET', p: '/partners/{id}/edit', a: 'edit', d: 'Show edit form' },
    { m: 'PUT', p: '/partners/{id}', a: 'update', d: 'Update partner information' },
    { m: 'DELETE', p: '/partners/{id}', a: 'destroy', d: 'Delete partner' },
];

const models = [
    {
        name: 'Partner',
        path: 'app/Models/Partner.php',
        key: 'partner_id',
        fields: 'partner_name, partner_type_id, master_category_id, email, phone, fax, website, currency, street, city, state, zip, country, business_registration_number, url',
        relations: 'belongsToMany(Workflow) via partner_workflows, belongsTo(MasterCategory), belongsTo(PartnerType), hasMany(PartnerBranch), hasMany(Product)',
    },
    {
        name: 'PartnerType',
        path: 'app/Models/PartnerType.php',
        key: 'partner_type_id',
        fields: 'type_name, description',
        relations: 'hasMany(Partner)',
    },
    {
        name: 'PartnerBranch',
        path: 'app/Models/PartnerBranch.php',
        key: 'partner_branch_id',
        fields: 'partner_id, branch_name, address, city, country, phone, email',
        relations: 'belongsTo(Partner)',
    },
    {
        name: 'Product',
        path: 'app/Models/Product.php',
        key: 'product_id',
        fields: 'partner_id, product_name, duration, intake_month, intake_year, tuition_fee, currency',
        relations: 'belongsTo(Partner), hasMany(Application)',
    },
];

const components = [
    { name: 'PartnerFilter', path: 'components/partners/PartnerFilter.tsx', use: 'Advanced multi-select filter panel for partner list.' },
    { name: 'DeletePartnerButton', path: 'components/partners/DeletePartnerButton.tsx', use: 'Confirmation dialog before deleting a partner.' },
    { name: 'OrgHeader', path: 'components/partners/OrgHeader.tsx', use: 'Partner detail header with logo, name, workflows, contact info.' },
    { name: 'Navigation', path: 'components/partners/Navigation.tsx', use: 'Tab bar for switching between Applications, Products, etc.' },
    { name: 'StatCard', path: 'components/partners/StatCard.tsx', use: 'Summary card showing application status counts.' },
    { name: 'YearlyChart', path: 'components/partners/YearlyChart.tsx', use: 'Bar chart for yearly application volume.' },
    { name: 'ClientTable', path: 'components/partners/ClientTable.tsx', use: 'Table of applications linked to the partner.' },
    { name: 'ProductTable', path: 'components/partners/ProductTable.tsx', use: 'Table of partner products/programmes.' },
    { name: 'ComingSoon', path: 'components/ui/ComingSoon.tsx', use: 'Placeholder for tabs under development.' },
];

export default function PartnersDoc() {
    return (
        <>
            <Head title="Partners | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-12 pb-10">

                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Partners</h1>
                        <p className="mt-2 text-sm text-gray-500 max-w-2xl leading-relaxed">
                            Manage educational institutions and partner organisations — universities, colleges,
                            and training providers that Interlace Studies places students with.
                        </p>
                    </div>

                    {/* Overview */}
                    <section id="overview" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Overview</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            The <strong>Partners</strong> module stores information about all partner institutions.
                            Each partner has its own profile page showing associated workflows, branches, products (courses),
                            and a complete history of student applications submitted to them.
                        </p>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            Partners are linked to <strong>Workflows</strong> (via a many-to-many relationship), allowing
                            consultants to select the correct processing workflow when creating a client application.
                            Partners also have <strong>Products</strong> (courses/programmes) that consultants select
                            at the application level.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4 text-center">
                                <Globe className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                                <h3 className="text-xs font-bold text-blue-700 mb-1">Partner Profiles</h3>
                                <p className="text-[11px] text-blue-600 leading-relaxed">Full contact details, workflows, and branch offices per institution.</p>
                            </div>
                            <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-4 text-center">
                                <Package className="h-6 w-6 text-violet-500 mx-auto mb-2" />
                                <h3 className="text-xs font-bold text-violet-700 mb-1">Products / Courses</h3>
                                <p className="text-[11px] text-violet-600 leading-relaxed">Each partner can list multiple programmes with intake dates and fees.</p>
                            </div>
                            <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-4 text-center">
                                <BarChart3 className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
                                <h3 className="text-xs font-bold text-emerald-700 mb-1">Application Stats</h3>
                                <p className="text-[11px] text-emerald-600 leading-relaxed">Yearly charts and status-based counts for all client applications.</p>
                            </div>
                        </div>
                    </section>

                    {/* Key Features */}
                    <section id="key-features" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Key Features</h2>
                        <ul className="space-y-2">
                            {[
                                'Paginated partner list with global search and multi-filter support (type, workflow, city, country).',
                                'Sortable columns: name, email, sync date, type, city, product count, enrolled, in progress.',
                                'Bulk select with checkboxes for bulk operations.',
                                'Action dropdown per row: View Detail, Edit, Delete, Send Email, Send SMS.',
                                'Partner detail page with tabbed interface for Applications and Products.',
                                'Application statistics dashboard — In Progress, Completed, Discontinued, Enrolled.',
                                'Yearly performance bar chart for trend analysis.',
                                'Product (course) management linked to partner profile.',
                                'Many-to-many workflow assignment — a partner can support multiple workflows.',
                            ].map((item) => (
                                <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Partner Tabs */}
                    <section id="partner-tabs" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Partner Detail Tabs</h2>
                        <div className="space-y-3">
                            {tabs.map((tab) => (
                                <div key={tab.name} className={`flex items-start gap-4 rounded-xl border ${tab.border} p-4`}>
                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tab.bg}`}>
                                        <tab.icon className={`h-4 w-4 ${tab.color}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-sm font-semibold text-gray-800 mb-1">{tab.name}</h3>
                                        <p className="text-xs text-gray-500 leading-relaxed">{tab.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Screenshots */}
                    <section id="screenshots" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Screenshots</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Partner List Page</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/partner-list.png" alt="Partners List" className="w-full" />
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Partner Detail — Applications Tab</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/partner-detail.png" alt="Partner Detail" className="w-full" />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Routes */}
                    <section id="routes" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Routes & API</h2>
                        <div>
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Route className="h-3 w-3" /> Partner Routes — Controller: PartnersController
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
                                        <span className="ml-auto text-[10px] text-gray-400 font-mono">{model.path}</span>
                                    </div>
                                    <div className="p-4 space-y-2">
                                        <div className="flex gap-2 text-[11px]">
                                            <span className="font-semibold text-gray-500 shrink-0">Primary Key:</span>
                                            <code className="text-[#6363AE]">{model.key}</code>
                                        </div>
                                        <div className="flex gap-2 text-[11px]">
                                            <span className="font-semibold text-gray-500 shrink-0">Key Fields:</span>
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

                        <div className="mt-4 rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                            <p className="text-xs text-amber-700">
                                <strong>Pivot Table:</strong> <code className="text-amber-800">partner_workflows</code> links
                                <code className="text-amber-800 mx-1">partners</code> to
                                <code className="text-amber-800 mx-1">workflows</code> in a many-to-many relationship.
                                A partner can support multiple workflows (e.g., Australian University, UK University).
                            </p>
                        </div>
                    </section>

                    {/* Dependencies */}
                    <section id="dependencies" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Dependencies</h2>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

                        <div className="mt-4 p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                            <p className="text-xs text-blue-800 leading-relaxed flex gap-2">
                                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>
                                    <strong>External Libraries:</strong> The yearly chart uses a charting library (e.g., Recharts)
                                    for bar chart rendering. Ensure <code className="text-blue-900">recharts</code> is installed
                                    in <code className="text-blue-900">package.json</code> before extending the chart component.
                                </span>
                            </p>
                        </div>
                    </section>

                </div>
            </DocLayout>
        </>
    );
}
