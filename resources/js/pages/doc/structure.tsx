import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'backend', label: 'Backend (app/)' },
    { id: 'frontend', label: 'Frontend (resources/js/)' },
    { id: 'routes', label: 'Routes' },
    { id: 'database', label: 'Database' },
    { id: 'quick-reference', label: 'Quick Reference' },
];

export default function StructureDoc() {
    return (
        <>
            <Head title="Project Structure | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Project Structure</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            A complete map of the folder structure for both the Laravel backend and React frontend.
                        </p>
                    </div>

                    {/* Backend */}
                    <section id="backend">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Backend — <code className="text-[#6363AE]">app/</code></h2>
                        <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-6 text-gray-200 overflow-x-auto">
                            <pre>{`app/
├── Http/
│   ├── Controllers/
│   │   ├── Client/
│   │   │   ├── ClientController.php         # Client CRUD
│   │   │   ├── ClientApplicationController  # Application CRUD
│   │   │   ├── ClientActivityController     # Activities + Stage nav
│   │   │   ├── ClientDocumentController     # Document upload/delete
│   │   │   ├── ClientNotesController        # Notes CRUD
│   │   │   └── ClientTaskController         # Task CRUD
│   │   │
│   │   ├── PartnersController.php           # Partner management
│   │   ├── ProductController.php            # Product management
│   │   ├── WorkflowController.php           # Workflow templates
│   │   ├── TaskController.php               # Global tasks
│   │   ├── UserTeamController.php           # User/team management
│   │   ├── RolesController.php              # Role management
│   │   ├── PermissionController.php         # Permission management
│   │   └── DocumentationController.php      # This doc portal
│   │
│   ├── Middleware/                           # Auth, RBAC, Inertia
│   └── Requests/                            # Form validation
│
├── Models/                                  # Eloquent models
│   ├── Client.php, Application.php
│   ├── Workflow.php, WorkflowStages.php
│   ├── ApplicationStage.php, Activity.php
│   ├── Task.php, User.php, Partner.php
│   └── ... (16+ models)
│
├── Services/                                # Business logic
└── Providers/                               # Service providers`}</pre>
                        </div>
                    </section>

                    {/* Frontend */}
                    <section id="frontend">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Frontend — <code className="text-[#6363AE]">resources/js/</code></h2>
                        <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-6 text-gray-200 overflow-x-auto">
                            <pre>{`resources/js/
├── pages/                          # Inertia page components
│   ├── clients/                    # Client list & detail
│   ├── partners/                   # Partner pages
│   ├── Workflow/                   # Workflow create & edit
│   ├── task/                       # Task list
│   ├── team/                       # Team management
│   ├── settings/                   # Profile, password, appearance
│   ├── doc/                        # This documentation portal
│   └── dashboard.tsx               # Main dashboard
│
├── components/
│   ├── ui/                         # Atomic UI (shadcn/ui based)
│   │   ├── button.tsx, input.tsx, badge.tsx
│   │   ├── dialog.tsx, sheet.tsx, tabs.tsx
│   │   └── ... (~30 components)
│   │
│   ├── common/                     # Shared utility components
│   ├── client/                     # Client-specific components
│   ├── applicationDetailComponent/ # Application detail tabs
│   ├── nav-config.ts               # Sidebar navigation items
│   └── icon-assets.tsx             # SVG icon component
│
├── contexts/
│   ├── NotificationContext.tsx      # Global banner notifications
│   └── ConfirmationContext.tsx      # Confirmation modals
│
├── hooks/                          # Custom React hooks
│   ├── use-permission.ts
│   ├── use-mobile.tsx
│   └── use-initials.tsx
│
├── layouts/
│   ├── app-layout.tsx              # Main app shell
│   ├── settings/layout.tsx         # Settings sidebar layout
│   └── doc/layout.tsx              # Documentation layout
│
├── types/                          # TypeScript type definitions
└── lib/utils.ts                    # Utility functions`}</pre>
                        </div>
                    </section>

                    {/* Routes */}
                    <section id="routes">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Routes</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">File</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { file: 'routes/web.php', purpose: 'All application routes — clients, applications, partners, tasks, workflows, etc.' },
                                        { file: 'routes/settings.php', purpose: 'Profile, password, and appearance settings routes' },
                                        { file: 'routes/auth.php', purpose: 'Login, registration, password reset (Fortify)' },
                                    ].map((r, i) => (
                                        <tr key={r.file} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs font-medium text-[#6363AE]">{r.file}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{r.purpose}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Database */}
                    <section id="database">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Database</h2>
                        <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-6 text-gray-200 overflow-x-auto">
                            <pre>{`database/
├── migrations/      # Schema definitions (timestamped)
├── seeders/         # DatabaseSeeder.php + module seeders
└── factories/       # Model factories for testing`}</pre>
                        </div>
                    </section>

                    {/* Quick Reference */}
                    <section id="quick-reference">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Quick Reference</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Task</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Where to Look</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { task: 'Add a new page', where: 'pages/ → create TSX + add controller method + route' },
                                        { task: 'Add a sidebar link', where: 'components/nav-config.ts' },
                                        { task: 'Create a reusable UI', where: 'components/ui/ (atomic) or components/common/ (shared)' },
                                        { task: 'Add a new model', where: 'app/Models/ + migration in database/migrations/' },
                                        { task: 'Change permissions', where: 'hooks/use-permission.ts + roles table' },
                                        { task: 'Update the design system', where: 'resources/css/app.css (CSS variables)' },
                                    ].map((r, i) => (
                                        <tr key={r.task} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{r.task}</td>
                                            <td className="px-4 py-2"><code className="text-xs text-gray-600">{r.where}</code></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </DocLayout>
        </>
    );
}
