import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head, Link } from '@inertiajs/react';
import {
    Layers, GitBranch, Database, Route, Code2, Component,
    Puzzle, Palette, BookOpen, ArrowRight, Globe, Users,
    Shield, BarChart3, FileText, Workflow, CheckCircle2,
    Folders, GitPullRequest, ClipboardCheck, Box, Tag, Building2,
} from 'lucide-react';

const toc: TocItem[] = [
    { id: 'overview', label: 'Project Overview' },
    { id: 'interlace-global', label: 'Interlace Studies Global' },
    { id: 'features', label: 'Key Features' },
    { id: 'tech-stack', label: 'Tech Stack' },
    { id: 'quick-links', label: 'Quick Links' },
    { id: 'application-management', label: 'Application Management' },
    { id: 'social-auth', label: 'Social Authentication' },
    { id: 'feature-guides', label: 'Feature Guides' },
    { id: 'contributing', label: 'Contributing' },
];

const features = [
    {
        icon: Users,
        title: 'Client Management',
        desc: 'Full lifecycle client tracking from lead intake to onboarding — profiles, contacts, tags, and priority scoring.',
        color: 'text-blue-600',
        bg: 'bg-blue-50',
    },
    {
        icon: Workflow,
        title: 'Application Workflow Engine',
        desc: 'Configurable multi-stage pipelines with task validation, document requirements, and progress tracking.',
        color: 'text-violet-600',
        bg: 'bg-violet-50',
    },
    {
        icon: FileText,
        title: 'Document & Activity Tracking',
        desc: 'Notes, emails, appointments, and file uploads per application — all timestamped in an activity timeline.',
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
    },
    {
        icon: Shield,
        title: 'Role-Based Access Control',
        desc: 'Granular permissions by role and office branch. Control who can view, edit, or delete specific modules.',
        color: 'text-orange-600',
        bg: 'bg-orange-50',
    },
    {
        icon: BarChart3,
        title: 'Dashboard & Analytics',
        desc: 'Real-time KPIs — new clients, pipeline value, conversion rates, and branch-level performance.',
        color: 'text-pink-600',
        bg: 'bg-pink-50',
    },
    {
        icon: Globe,
        title: 'Multi-Branch Support',
        desc: 'Manage multiple office branches with branch-scoped data, filters, and user assignments.',
        color: 'text-cyan-600',
        bg: 'bg-cyan-50',
    },
];

const quickLinks = [
    { title: 'Architecture', desc: 'Tech stack, system diagram, request lifecycle.', href: '/documentation/architecture', icon: Layers, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { title: 'Project Structure', desc: 'Folder map — controllers, pages, components.', href: '/documentation/structure', icon: Folders, color: 'text-violet-600', bg: 'bg-violet-50' },
    { title: 'Data Models', desc: 'Eloquent models, columns, relationships.', href: '/documentation/data-models', icon: Database, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'API & Routes', desc: 'All HTTP routes grouped by module.', href: '/documentation/api-routes', icon: Route, color: 'text-cyan-600', bg: 'bg-cyan-50' },
    { title: 'Frontend Guide', desc: 'Pages, contexts, hooks, API patterns.', href: '/documentation/frontend', icon: Code2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Component Guide', desc: 'Shared components, date helpers, tooltips.', href: '/documentation/components', icon: Component, color: 'text-teal-600', bg: 'bg-teal-50' },
    { title: 'UI Library', desc: 'Buttons, Inputs, Badges, Dialogs.', href: '/documentation/ui-library', icon: Puzzle, color: 'text-pink-600', bg: 'bg-pink-50' },
    { title: 'Style Guide', desc: 'Color palette, typography, spacing, shadows.', href: '/documentation/style-guide', icon: Palette, color: 'text-orange-600', bg: 'bg-orange-50' },
    { title: 'Workflow System', desc: 'Stage lifecycle, validation, progress.', href: '/documentation/workflow-system', icon: BookOpen, color: 'text-amber-600', bg: 'bg-amber-50' },
    { title: 'Application Management', desc: 'Activity tracking, notes, tasks, docs.', href: '/documentation/application-management', icon: Box, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Social Auth', desc: 'Microsoft Login, Azure AD, OAuth flow.', href: '/documentation/social-auth', icon: Shield, color: 'text-[#6363AE]', bg: 'bg-[#6363AE]/5' },
    { title: 'Branch Guideline', desc: 'Git flow, naming, and deployment rules.', href: '/documentation/branch-guideline', icon: GitBranch, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { title: 'PR Guideline', desc: 'Requirements, reviews, and PR templates.', href: '/documentation/pr-guideline', icon: GitPullRequest, color: 'text-violet-600', bg: 'bg-violet-50' },
    { title: 'QA Guideline', desc: 'Process flow, checklists, and bug reporting.', href: '/documentation/qa-guideline', icon: ClipboardCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Client Management', desc: 'Client tabs — activities, applications, docs, tasks.', href: '/documentation/client-management', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Partners', desc: 'Partner profiles, products, and application stats.', href: '/documentation/partners', icon: Globe, color: 'text-cyan-600', bg: 'bg-cyan-50' },
    { title: 'Team & Permissions', desc: 'Users, roles, RBAC permission matrix.', href: '/documentation/team-permissions', icon: Shield, color: 'text-violet-600', bg: 'bg-violet-50' },
    { title: 'Company & Branch', desc: 'Office branches — identity, address, contacts.', href: '/documentation/company-branch', icon: Building2, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { title: 'Manage Tags', desc: 'Tag groups and items for client classification.', href: '/documentation/manage-tags', icon: Tag, color: 'text-orange-600', bg: 'bg-orange-50' },
];

export default function DocIndex() {
    return (
        <>
            <Head title="Introduction | Interlace CRM Documentation" />
            <DocLayout toc={toc}>
                <div className="space-y-10">

                    {/* ── Page Header ── */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Introduction</h1>
                        <p className="mt-2 text-sm leading-relaxed text-gray-500">
                            Welcome to the Interlace CRM documentation. This guide covers everything you need
                            to build, extend, and maintain the platform — from architecture decisions to
                            individual UI components, API references, and design guidelines.
                        </p>
                    </div>

                    {/* ── Project Overview ── */}
                    <section id="overview">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Project Overview</h2>
                        <p className="mb-4 text-sm text-gray-600 leading-relaxed">
                            <strong>Interlace CRM</strong> is a modern Customer Relationship Management system built
                            specifically for the education consultancy industry. It streamlines the full student
                            application lifecycle — from initial lead capture, through multi-stage application
                            processing, to final placement and onboarding.
                        </p>
                        <p className="mb-4 text-sm text-gray-600 leading-relaxed">
                            The platform is built as a <strong>monolithic SPA</strong> using Laravel on the backend and
                            React on the frontend, connected via Inertia.js for seamless full-stack reactivity without
                            the complexity of a separate API layer. This architecture gives teams the productivity of
                            a traditional server-rendered app with the interactivity of a modern single-page application.
                        </p>

                        <div className="rounded-lg border border-gray-200/80 p-4">
                            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Core Objectives</h3>
                            <ul className="space-y-2">
                                {[
                                    'Centralize client and application data across multiple office branches.',
                                    'Automate the multi-stage application workflow with configurable pipelines.',
                                    'Provide real-time dashboards for management visibility and reporting.',
                                    'Enforce data integrity through role-based access control and validation.',
                                    'Enable fast, intuitive UI/UX that consultants can use with minimal training.',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* ── Interlace Studies Global ── */}
                    <section id="interlace-global">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Interlace Studies Global</h2>
                        <p className="mb-4 text-sm text-gray-600 leading-relaxed">
                            <strong>Interlace Studies Global</strong> is an international education consultancy group
                            that connects students with world-class universities and educational institutions across
                            multiple countries. With offices in <strong>multiple regions</strong>, the organization
                            provides end-to-end student placement services including course advisory, application
                            management, visa processing, and post-arrival support.
                        </p>

                        <div className="grid gap-4 sm:grid-cols-2 mb-4">
                            <div className="rounded-lg border border-gray-200/80 p-4">
                                <h3 className="mb-2 text-sm font-semibold text-gray-700">🎓 Our Mission</h3>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    To simplify the international education journey by providing personalized guidance,
                                    transparent processes, and technology-driven solutions that help students achieve
                                    their academic goals abroad.
                                </p>
                            </div>
                            <div className="rounded-lg border border-gray-200/80 p-4">
                                <h3 className="mb-2 text-sm font-semibold text-gray-700">🌏 Global Reach</h3>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    Interlace Studies operates across multiple countries and office branches,
                                    each managing their own client portfolios, partner institutions, and application
                                    pipelines — all unified under this CRM platform.
                                </p>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Area</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { area: 'Organization', detail: 'Interlace Studies Global — International Education Consultancy' },
                                        { area: 'Industry', detail: 'Education Consultancy & Student Placement' },
                                        { area: 'Services', detail: 'Course advisory, application processing, visa support, post-arrival services' },
                                        { area: 'Clients', detail: 'Prospective international students, educational partners' },
                                        { area: 'Operations', detail: 'Multi-branch offices with region-specific workflows' },
                                        { area: 'Platform', detail: 'Interlace CRM — this custom-built system' },
                                    ].map((row, i) => (
                                        <tr key={row.area} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{row.area}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{row.detail}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-3 rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">
                                💡 <strong>Why custom CRM?</strong> Off-the-shelf solutions don't support the unique
                                multi-stage application workflows, branch-scoped data, and partner institution management
                                that education consultancies require. Interlace CRM is purpose-built for this domain.
                            </p>
                        </div>
                    </section>

                    {/* ── Key Features ── */}
                    <section id="features">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Key Features</h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {features.map((f) => (
                                <div
                                    key={f.title}
                                    className="flex items-start gap-3 rounded-lg border border-gray-200/80 bg-white p-4"
                                >
                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${f.bg}`}>
                                        <f.icon className={`h-4 w-4 ${f.color}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-sm font-semibold text-gray-800">{f.title}</h3>
                                        <p className="mt-0.5 text-xs text-gray-500 leading-relaxed">{f.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ── Tech Stack ── */}
                    <section id="tech-stack">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Tech Stack</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Layer</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Technology</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Version</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { layer: 'Backend Framework', tech: 'Laravel', ver: '12.x' },
                                        { layer: 'Frontend Framework', tech: 'React', ver: '19.x' },
                                        { layer: 'Full-Stack Bridge', tech: 'Inertia.js', ver: '2.x' },
                                        { layer: 'Language', tech: 'TypeScript + PHP', ver: '5.7 / 8.4' },
                                        { layer: 'CSS Framework', tech: 'Tailwind CSS', ver: '4.x' },
                                        { layer: 'UI Primitives', tech: 'shadcn/ui + Radix', ver: 'Latest' },
                                        { layer: 'Database', tech: 'MySQL', ver: '8.x' },
                                        { layer: 'Build Tool', tech: 'Vite', ver: '6.x' },
                                        { layer: 'Testing', tech: 'Pest / PHPUnit', ver: '3.x' },
                                    ].map((row, i) => (
                                        <tr key={row.layer} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{row.layer}</td>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{row.tech}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{row.ver}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* ── Quick Links ── */}
                    <section id="quick-links">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Quick Links</h2>
                        <p className="mb-4 text-sm text-gray-600">Jump to any section of the documentation:</p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {quickLinks.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="group flex items-start gap-3 rounded-lg border border-gray-200/80 bg-white p-3 transition-all hover:border-[#6363AE]/30 hover:shadow-sm"
                                >
                                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.bg}`}>
                                        <item.icon className={`h-3.5 w-3.5 ${item.color}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-xs font-semibold text-gray-800 group-hover:text-[#6363AE] transition-colors">
                                            {item.title}
                                        </h3>
                                        <p className="mt-0.5 text-[10px] text-gray-400 leading-relaxed">{item.desc}</p>
                                    </div>
                                    <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-gray-300 group-hover:text-[#6363AE] transition-colors" />
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* ── Feature Guides ── */}
                    <section id="feature-guides">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Feature Guides</h2>
                        <p className="mb-4 text-sm text-gray-600">In-depth documentation for each CRM module:</p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {quickLinks.slice(-5).map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="group flex items-start gap-3 rounded-lg border border-gray-200/80 bg-white p-3 transition-all hover:border-[#6363AE]/30 hover:shadow-sm"
                                >
                                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.bg}`}>
                                        <item.icon className={`h-3.5 w-3.5 ${item.color}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-xs font-semibold text-gray-800 group-hover:text-[#6363AE] transition-colors">
                                            {item.title}
                                        </h3>
                                        <p className="mt-0.5 text-[10px] text-gray-400 leading-relaxed">{item.desc}</p>
                                    </div>
                                    <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-gray-300 group-hover:text-[#6363AE] transition-colors" />
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* ── Contributing ── */}
                    <section id="contributing">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Contributing</h2>
                        <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 p-4">
                            <p className="text-xs font-medium text-amber-800 mb-2">📝 Contribution Guidelines</p>
                            <ul className="space-y-1.5 text-xs text-amber-700">
                                <li className="flex items-start gap-2">
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                                    <span>Use existing UI components from <code className="text-amber-800">components/ui/</code> before building new ones.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                                    <span>Document new reusable components in the Component Guide.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                                    <span>Follow the Style Guide for consistent colors, typography, and spacing.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                                    <span>Keep this documentation updated whenever features change.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                                    <span>Write Pest tests for all new backend features and API endpoints.</span>
                                </li>
                            </ul>
                        </div>
                    </section>
                </div>
            </DocLayout>
        </>
    );
}
