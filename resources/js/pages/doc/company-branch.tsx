import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';
import {
    Building2, MapPin, Phone, Mail, Globe, Image,
    Code2, Route, Database, CheckCircle2, Info, Star,
} from 'lucide-react';

const toc: TocItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'key-features', label: 'Key Features' },
    { id: 'branch-fields', label: 'Branch Fields' },
    { id: 'screenshots', label: 'Screenshots' },
    { id: 'routes', label: 'Routes & API' },
    { id: 'data-models', label: 'Data Models' },
    { id: 'dependencies', label: 'Dependencies' },
];

const branchFields = [
    {
        section: 'Identity',
        icon: Building2,
        color: 'text-blue-600',
        bg: 'bg-blue-50',
        fields: [
            { name: 'office_name', type: 'string', desc: 'Display name for the branch.' },
            { name: 'website', type: 'string', desc: 'Branch website URL.' },
            { name: 'branch_type', type: 'enum', desc: 'head_office or branch_office.' },
            { name: 'registered_business_name', type: 'string', desc: 'Legal entity name.' },
            { name: 'registration_number', type: 'string', desc: 'Government business registration number.' },
            { name: 'profile_url', type: 'string', desc: 'Path to uploaded branch logo/avatar.' },
            { name: 'is_default', type: 'boolean', desc: 'Marks this as the primary/default branch.' },
            { name: 'is_active', type: 'boolean', desc: 'Whether the branch is currently operational.' },
        ],
    },
    {
        section: 'Address',
        icon: MapPin,
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
        fields: [
            { name: 'address_type', type: 'string', desc: 'Type of address (e.g., office, mailing).' },
            { name: 'address', type: 'string', desc: 'Street address.' },
            { name: 'city', type: 'string', desc: 'City.' },
            { name: 'state', type: 'string', desc: 'State or province.' },
            { name: 'country', type: 'string', desc: 'Country.' },
            { name: 'zipcode', type: 'string', desc: 'Postal / ZIP code.' },
        ],
    },
    {
        section: 'Contact',
        icon: Phone,
        color: 'text-violet-600',
        bg: 'bg-violet-50',
        fields: [
            { name: 'contact_type', type: 'string', desc: 'Type of phone number (mobile, office, etc.).' },
            { name: 'phone_number', type: 'string', desc: 'Contact phone number.' },
            { name: 'is_prefered_number', type: 'boolean', desc: 'Marks as preferred contact number.' },
            { name: 'email_type', type: 'string', desc: 'Type of email (work, support, etc.).' },
            { name: 'email_address', type: 'string', desc: 'Contact email address.' },
            { name: 'is_prefered_email', type: 'boolean', desc: 'Marks as preferred email address.' },
        ],
    },
];

const routes = [
    { m: 'GET', p: '/companys', a: 'index', d: 'List all branches on the Company page' },
    { m: 'POST', p: '/companys', a: 'store', d: 'Create a new office branch' },
    { m: 'PUT', p: '/companys/{id}', a: 'update', d: 'Update branch information and logo' },
    { m: 'DELETE', p: '/companys/{id}', a: 'destroy', d: 'Delete an office branch' },
];

const components = [
    { name: 'AddBranchDialog', path: 'components/company/AddBranchDialog.tsx', use: 'Dialog form to create a new office branch with all fields.' },
    { name: 'EditBranchDialog', path: 'components/company/EditBranchDialog.tsx', use: 'Dialog to edit existing branch details including logo upload.' },
    { name: 'BranchTabs', path: 'components/company/BranchTabs.tsx', use: 'Tab/card interface showing all branches with key info.' },
    { name: 'BranchForm', path: 'components/company/BranchForm.tsx', use: 'Reusable form shared between Add and Edit dialogs.' },
    { name: 'CompanyBreadcrumb', path: 'components/company/CompanyBreadcrumb.tsx', use: 'Breadcrumb navigation within the Company module.' },
];

export default function CompanyBranchDoc() {
    return (
        <>
            <Head title="Company & Branch | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-12 pb-10">

                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Company & Branch</h1>
                        <p className="mt-2 text-sm text-gray-500 max-w-2xl leading-relaxed">
                            Configure and manage the office branches that make up your Interlace Studies
                            organisation — each with its own identity, address, and contact details.
                        </p>
                    </div>

                    {/* Overview */}
                    <section id="overview" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Overview</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            The <strong>Company & Branch</strong> module manages the physical and organisational
                            structure of Interlace Studies. An organisation can have one
                            <strong> head office</strong> and multiple <strong>branch offices</strong>.
                            Each branch is a distinct entity that can be assigned to users, clients,
                            and workflows — enabling branch-scoped data separation and reporting.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4">
                                <h3 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-2">Tabs Available</h3>
                                <ul className="space-y-1.5 text-xs text-blue-600">
                                    <li className="flex items-center gap-2">
                                        <Building2 className="h-3.5 w-3.5" />
                                        <span><strong>Company</strong> — Manage all office branches</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Globe className="h-3.5 w-3.5" />
                                        <span><strong>Domain</strong> — Coming Soon</span>
                                    </li>
                                </ul>
                            </div>
                            <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-4">
                                <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-2">Branch Types</h3>
                                <div className="space-y-2 text-xs text-emerald-600">
                                    <div className="flex items-center gap-2">
                                        <Star className="h-3.5 w-3.5 fill-current" />
                                        <span><strong>head_office</strong> — Primary headquarters.</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Building2 className="h-3.5 w-3.5" />
                                        <span><strong>branch_office</strong> — Regional or satellite office.</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Key Features */}
                    <section id="key-features" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Key Features</h2>
                        <ul className="space-y-2">
                            {[
                                'Create and manage multiple office branches under one organisation.',
                                'Designate a branch as head_office or branch_office.',
                                'Set one branch as the default (is_default flag) for new user assignments.',
                                'Activate or deactivate branches (is_active flag).',
                                'Upload a branch logo/avatar stored as a public file.',
                                'Full address details: type, street, city, state, country, ZIP.',
                                'Multiple contact entries: phone type, preferred phone flag, email type, preferred email flag.',
                                'Business registration information for legal compliance.',
                                'Branch assignment flows through to users, clients, and reports.',
                            ].map((item) => (
                                <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Branch Fields */}
                    <section id="branch-fields" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Branch Fields</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-6">
                            The branch form is split into three logical sections. All fields map directly to the
                            <code className="text-gray-700 mx-1">office_branches</code> table.
                        </p>
                        <div className="space-y-6">
                            {branchFields.map((section) => (
                                <div key={section.section}>
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${section.bg}`}>
                                            <section.icon className={`h-3.5 w-3.5 ${section.color}`} />
                                        </div>
                                        <h3 className="text-sm font-semibold text-gray-700">{section.section}</h3>
                                    </div>
                                    <div className="overflow-hidden rounded-lg border border-gray-200/80 bg-white">
                                        <table className="w-full text-[11px]">
                                            <thead>
                                                <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500">
                                                    <th className="px-4 py-2 text-left font-semibold">Field</th>
                                                    <th className="px-4 py-2 text-left font-semibold">Type</th>
                                                    <th className="px-4 py-2 text-left font-semibold">Description</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {section.fields.map((f) => (
                                                    <tr key={f.name} className="hover:bg-gray-50/50 transition-colors">
                                                        <td className="px-4 py-2">
                                                            <code className="text-[#6363AE]">{f.name}</code>
                                                        </td>
                                                        <td className="px-4 py-2 text-gray-400 italic">{f.type}</td>
                                                        <td className="px-4 py-2 text-gray-500">{f.desc}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Screenshots */}
                    {/* <section id="screenshots" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Screenshots</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Company — Branch Listing</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/company-branches.png" alt="Company Branches" className="w-full" />
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Add / Edit Branch Dialog</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/branch-form.png" alt="Branch Form" className="w-full" />
                                </div>
                            </div>
                        </div>
                    </section> */}

                    {/* Routes */}
                    <section id="routes" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Routes & API</h2>
                        <div>
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Route className="h-3 w-3" /> Branch Routes — Controller: OfficeBranchController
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
                            <div className="mt-3 rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                                <p className="text-xs text-amber-700">
                                    <strong>Note:</strong> The route prefix is <code className="text-amber-800">/companys</code> (intentional spelling).
                                    Do not rename this route as it is referenced in multiple Inertia link components and form actions.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Data Models */}
                    <section id="data-models" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Data Models</h2>
                        <div className="rounded-lg border border-gray-200/80 bg-white overflow-hidden">
                            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
                                <Database className="h-3.5 w-3.5 text-[#6363AE]" />
                                <h3 className="text-xs font-bold text-gray-800">OfficeBranch</h3>
                                <span className="ml-auto text-[10px] text-gray-400 font-mono">app/Models/OfficeBranch.php</span>
                            </div>
                            <div className="p-4 space-y-2">
                                <div className="flex gap-2 text-[11px]">
                                    <span className="font-semibold text-gray-500 shrink-0">Primary Key:</span>
                                    <code className="text-[#6363AE]">office_branch_id</code>
                                </div>
                                <div className="flex gap-2 text-[11px]">
                                    <span className="font-semibold text-gray-500 shrink-0">Boolean Casts:</span>
                                    <span className="text-gray-600">is_active, is_default, is_prefered_number, is_prefered_email</span>
                                </div>
                                <div className="flex gap-2 text-[11px]">
                                    <span className="font-semibold text-gray-500 shrink-0">Relationships:</span>
                                    <span className="text-gray-600">hasMany(User), hasMany(WorkflowStage), hasMany(Client)</span>
                                </div>
                                <div className="flex gap-2 text-[11px]">
                                    <span className="font-semibold text-gray-500 shrink-0">File Upload:</span>
                                    <span className="text-gray-600">
                                        Logo uploaded to <code className="text-gray-700">public/storage/branches/</code> and
                                        path stored in <code className="text-gray-700">profile_url</code>.
                                    </span>
                                </div>
                            </div>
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
                                    <strong>File Upload:</strong> Branch logos are handled via
                                    <code className="text-blue-900 mx-1">multipart/form-data</code>. The backend uses
                                    <code className="text-blue-900 mx-1">$request-&gt;hasFile('profile')</code> to detect and store the file.
                                    The frontend must use <code className="text-blue-900">FormData</code> (not JSON) when submitting
                                    the create/edit forms.
                                </span>
                            </p>
                        </div>
                    </section>

                </div>
            </DocLayout>
        </>
    );
}
