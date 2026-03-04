import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';
import {
    Users, FileText, CheckSquare, Activity, Calendar,
    MessageSquare, BookOpen, GraduationCap, Code2,
    Route, Database, CheckCircle2, Layers, Info,
} from 'lucide-react';

const toc: TocItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'key-features', label: 'Key Features' },
    { id: 'client-tabs', label: 'Client Detail Tabs' },
    { id: 'screenshots', label: 'Screenshots' },
    { id: 'routes', label: 'Routes & API' },
    { id: 'data-models', label: 'Data Models' },
    { id: 'dependencies', label: 'Dependencies' },
];

const tabs = [
    {
        icon: Activity,
        name: 'Activities',
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
        border: 'border-emerald-100',
        desc: 'Chronological log of every interaction tied to the client — notes, stage movements, document uploads, emails, and appointments. Each activity is timestamped and linked to the user who performed it.',
    },
    {
        icon: Layers,
        name: 'Applications',
        color: 'text-violet-600',
        bg: 'bg-violet-50',
        border: 'border-violet-100',
        desc: 'All placement applications for this client. Each row shows workflow, partner, product, current stage, status, and progress. Clicking opens the full Application Detail workspace.',
    },
    {
        icon: BookOpen,
        name: 'Interested Services',
        color: 'text-blue-600',
        bg: 'bg-blue-50',
        border: 'border-blue-100',
        desc: 'Services the client has expressed interest in but has not yet applied for. Used by consultants for follow-up and conversion tracking.',
    },
    {
        icon: FileText,
        name: 'Documents',
        color: 'text-indigo-600',
        bg: 'bg-indigo-50',
        border: 'border-indigo-100',
        desc: 'Client-level file repository (passport, transcripts, financial docs). Separate from application-specific documents. Supports upload, download, and deletion.',
    },
    {
        icon: Calendar,
        name: 'Appointments',
        color: 'text-pink-600',
        bg: 'bg-pink-50',
        border: 'border-pink-100',
        desc: 'Scheduled meetings and consultations for this client. Includes title, date/time, assignee, and notes. Displayed in a sortable table.',
    },
    {
        icon: MessageSquare,
        name: 'Notes & Terms',
        color: 'text-amber-600',
        bg: 'bg-amber-50',
        border: 'border-amber-100',
        desc: 'General free-text notes and agreed terms at the client level. Notes can be pinned to keep critical info at the top of the list.',
    },
    {
        icon: CheckSquare,
        name: 'Tasks',
        color: 'text-orange-600',
        bg: 'bg-orange-50',
        border: 'border-orange-100',
        desc: 'To-do items assigned to team members for this client (not bound to any specific application). Includes due date, priority, assignee, and file attachments.',
    },
    {
        icon: GraduationCap,
        name: 'Education',
        color: 'text-teal-600',
        bg: 'bg-teal-50',
        border: 'border-teal-100',
        desc: 'Academic history, English language test scores (IELTS, TOEFL, PTE), and other standardised test results. Used to match the client with eligible programmes.',
    },
    {
        icon: Users,
        name: 'Profile',
        color: 'text-gray-600',
        bg: 'bg-gray-100',
        border: 'border-gray-200',
        desc: 'Core personal information: name, DOB, nationality, contact details, current visa status, assigned consultant, branch, tags, priority, and lead source.',
    },
];

const routes = [
    { m: 'GET', p: '/clients', a: 'index', d: 'Paginated client list with filters' },
    { m: 'POST', p: '/clients', a: 'store', d: 'Create new client (prospect)' },
    { m: 'GET', p: '/clients/{client}/detail', a: 'show', d: 'Client detail page' },
    { m: 'PUT', p: '/clients/{client}', a: 'update', d: 'Update client profile' },
    { m: 'DELETE', p: '/clients/{client}', a: 'destroy', d: 'Delete client' },
    { m: 'GET', p: '/clients/{client}/documents', a: 'documents', d: 'List client documents' },
    { m: 'POST', p: '/clients/{client}/documents', a: 'uploadDocument', d: 'Upload client document' },
    { m: 'DELETE', p: '/clients/{client}/documents/{id}', a: 'deleteDocument', d: 'Delete client document' },
    { m: 'POST', p: '/education/store/{client}', a: 'store', d: 'Add education record' },
    { m: 'PUT', p: '/education/update/{id}', a: 'update', d: 'Update education record' },
    { m: 'DELETE', p: '/education/destroy/{id}', a: 'destroy', d: 'Remove education record' },
    { m: 'POST', p: '/appointment', a: 'store', d: 'Create appointment' },
];

const appRoutes = [
    { m: 'GET', p: '/client-applications', a: 'index', d: 'List all applications' },
    { m: 'POST', p: '/client-applications', a: 'store', d: 'Create new application' },
    { m: 'GET', p: '/client-applications/{id}/detail', a: 'show', d: 'Application detail view' },
    { m: 'PUT', p: '/client-applications/{id}', a: 'update', d: 'Update application' },
    { m: 'DELETE', p: '/client-applications/{id}', a: 'destroy', d: 'Delete application' },
    { m: 'GET', p: '/client-applications/{id}/activities', a: 'activities', d: 'Stage activity feed' },
    { m: 'GET', p: '/client-applications/{id}/notes', a: 'notes', d: 'Application notes' },
    { m: 'POST', p: '/client-applications/{id}/notes', a: 'storeNote', d: 'Create note' },
    { m: 'POST', p: '/client-applications/{id}/notes/pin', a: 'pinNote', d: 'Toggle pin on note' },
    { m: 'GET', p: '/client-applications/{id}/documents', a: 'documents', d: 'Application documents' },
    { m: 'GET', p: '/client-applications/{id}/tasks', a: 'tasks', d: 'Application tasks' },
    { m: 'POST', p: '/client-applications/{id}/stages/next', a: 'nextStage', d: 'Advance to next stage' },
    { m: 'POST', p: '/client-applications/{id}/stages/previous', a: 'prevStage', d: 'Revert to previous stage' },
];

const models = [
    {
        name: 'Client',
        path: 'app/Models/Client.php',
        key: 'client_id',
        fields: 'name, email, phone, dob, nationality, rating, status, priority, added_from, office_branch_id, assignee_id, tags',
        relations: 'hasMany(Application), hasMany(Document), hasMany(EducationBackground), hasMany(EnglishTestScore), belongsTo(User), belongsTo(OfficeBranch)',
    },
    {
        name: 'Application',
        path: 'app/Models/Application.php',
        key: 'application_id',
        fields: 'client_id, workflow_id, partner_id, product_id, status, current_stage_id, progress',
        relations: 'belongsTo(Client), belongsTo(Workflow), belongsTo(Partner), belongsTo(Product), hasMany(Activity), hasMany(Notes), hasMany(Task)',
    },
    {
        name: 'EducationBackground',
        path: 'app/Models/EducationBackground.php',
        key: 'id',
        fields: 'client_id, institution, qualification, field_of_study, start_year, end_year, grade',
        relations: 'belongsTo(Client)',
    },
    {
        name: 'EnglishTestScore',
        path: 'app/Models/EnglishTestScore.php',
        key: 'id',
        fields: 'client_id, test_type, overall_score, listening, reading, writing, speaking, test_date',
        relations: 'belongsTo(Client)',
    },
];

const components = [
    { name: 'AddProspectModal', path: 'components/clients/AddProspectModal.tsx', use: 'Create new client form with validation.' },
    { name: 'EditProspectModal', path: 'components/clients/EditProspectModal.tsx', use: 'Edit client profile details.' },
    { name: 'TableClient', path: 'components/clients/TableClient.tsx', use: 'Sortable, filterable client list table.' },
    { name: 'Header (Client)', path: 'pages/clients/detail.tsx', use: 'Detail page header with tabs and action menu.' },
    { name: 'ApplicationsTable', path: 'pages/clients/applicationTab/application.tsx', use: 'Application listing with status and progress.' },
    { name: 'ActivityFeed', path: 'components/clients/ActivityFeed.tsx', use: 'Chronological timeline of client events.' },
    { name: 'CreateTaskForm', path: 'components/tasks/CreateTaskForm.tsx', use: 'Drawer for creating and assigning tasks.' },
    { name: 'CreateNoteForm', path: 'components/notes/CreateNoteForm.tsx', use: 'Modal for adding and pinning notes.' },
    { name: 'CreateAppointmentForm', path: 'components/appointments/CreateAppointmentForm.tsx', use: 'Appointment creation dialog.' },
    { name: 'Educate', path: 'components/clients/Educate.tsx', use: 'Education background and test scores UI.' },
    { name: 'DocumentsTab', path: 'pages/clients/documentsTab/index.tsx', use: 'File upload/download/delete interface.' },
    { name: 'StageNavigation', path: 'components/applications/StageNavigation.tsx', use: 'Progress bar and stage advance/revert buttons.' },
];

export default function ClientManagementDoc() {
    return (
        <>
            <Head title="Client Management | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-12 pb-10">

                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Client Management</h1>
                        <p className="mt-2 text-sm text-gray-500 max-w-2xl leading-relaxed">
                            The central hub for managing student prospects — from initial lead capture through
                            multi-tab detail views covering applications, education, documents, appointments, notes, and tasks.
                        </p>
                    </div>

                    {/* Overview */}
                    <section id="overview" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Overview</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            The <strong>Client Management</strong> module is the primary workspace for education consultants.
                            Each client (referred to as a <em>prospect</em>) has a dedicated detail page with nine tabs
                            covering every aspect of their relationship with Interlace Studies — from personal profile and
                            academic background to applications and scheduled appointments.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4">
                                <h3 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-2">List Page</h3>
                                <p className="text-xs text-blue-600 leading-relaxed">
                                    Paginated table with global search, tag filtering, date range, status, assignee,
                                    and branch filters. Supports bulk select and export to CSV.
                                </p>
                            </div>
                            <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-4">
                                <h3 className="text-xs font-bold text-violet-700 uppercase tracking-wider mb-2">Detail Page</h3>
                                <p className="text-xs text-violet-600 leading-relaxed">
                                    Tabbed workspace with persistent header showing client name, status badge, priority,
                                    assigned consultant, and quick-action buttons.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Key Features */}
                    <section id="key-features" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Key Features</h2>
                        <ul className="space-y-2">
                            {[
                                'Full lifecycle tracking from lead capture to final placement.',
                                'Nine dedicated tabs covering every aspect of a client relationship.',
                                'Advanced filtering — by tags, status, priority, assignee, date range, and branch.',
                                'Bulk actions: reassign, change status, export, delete.',
                                'Inline application detail view with stage navigation and activity feed.',
                                'Education profile with support for multiple test scores (IELTS, TOEFL, PTE, GRE, etc.).',
                                'Client-level document repository separate from application documents.',
                                'Appointment scheduling with assignee and time tracking.',
                                'Pinnable notes for critical client-level information.',
                            ].map((item) => (
                                <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Client Tabs */}
                    <section id="client-tabs" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Client Detail Tabs</h2>
                        <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                            Each client detail page contains the following nine tabs. Tabs are rendered as separate
                            Inertia pages, each with its own controller method and data props.
                        </p>
                        <div className="space-y-3">
                            {tabs.map((tab, i) => (
                                <div key={tab.name} className={`flex items-start gap-4 rounded-xl border ${tab.border} p-4`}>
                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tab.bg}`}>
                                        <tab.icon className={`h-4 w-4 ${tab.color}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="text-sm font-semibold text-gray-800">{tab.name}</h3>
                                            <span className="text-[10px] text-gray-400 font-mono">Tab {i + 1}</span>
                                        </div>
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
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Client List Page</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/client-list.png" alt="Client List" className="w-full" />
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Client Detail — Activities Tab</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/client-detail.png" alt="Client Detail" className="w-full" />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Routes */}
                    <section id="routes" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Routes & API</h2>

                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <Route className="h-3 w-3" /> Client Routes — Prefix: /clients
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

                            <div>
                                <h3 className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <Route className="h-3 w-3" /> Application Routes — Prefix: /client-applications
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
                                            {appRoutes.map((row) => (
                                                <tr key={row.p + row.m} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-2 font-bold text-gray-400">{row.m}</td>
                                                    <td className="px-4 py-2"><code className="text-violet-500">{row.p}</code></td>
                                                    <td className="px-4 py-2 text-gray-500 italic">{row.a}</td>
                                                    <td className="px-4 py-2 text-gray-400 hidden sm:table-cell">{row.d}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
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

                        <div className="mt-6 rounded-lg border border-gray-200/80 overflow-hidden">
                            <div className="px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
                                <h3 className="text-xs font-bold text-gray-700">Controllers</h3>
                            </div>
                            <div className="p-4">
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {[
                                        { name: 'ClientController', desc: 'CRUD for client profiles and list management.' },
                                        { name: 'ClientActivityController', desc: 'Activity log, email, note, and document events.' },
                                        { name: 'ClientApplicationController', desc: 'Application CRUD and status management.' },
                                        { name: 'ClientNotesController', desc: 'Notes CRUD and pin/unpin toggle.' },
                                        { name: 'ClientTaskController', desc: 'Task creation, updates, and attachments.' },
                                        { name: 'ClientDocumentController', desc: 'Client-level document upload and removal.' },
                                        { name: 'ClientEducationController', desc: 'Education backgrounds and test scores.' },
                                        { name: 'AppointmentController', desc: 'Appointment scheduling and management.' },
                                    ].map((ctrl) => (
                                        <div key={ctrl.name} className="flex gap-2 text-[11px]">
                                            <code className="text-[#6363AE] shrink-0">{ctrl.name}</code>
                                            <span className="text-gray-500">— {ctrl.desc}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Tip */}
                    <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                        <p className="text-xs text-blue-800 leading-relaxed flex gap-2">
                            <Info className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>
                                <strong>Note:</strong> Client-level documents (Documents tab) and application-level
                                documents (inside each Application's Documents sub-tab) are stored separately.
                                Client documents belong to the <code className="text-blue-900">Client</code> model,
                                while application documents belong to the <code className="text-blue-900">Application</code> model
                                and are linked to workflow stage requirements.
                            </span>
                        </p>
                    </div>

                </div>
            </DocLayout>
        </>
    );
}