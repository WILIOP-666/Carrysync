import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';
import { 
    Activity, CheckSquare, FileText, FolderOpen, 
    ArrowRight, GitMerge, Layout, Route, Code2, 
    MessageSquare, ClipboardList, FileUp, CheckCircle2
} from 'lucide-react';

const toc: TocItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'key-features', label: 'Key Features' },
    { id: 'application-detail', label: 'Application Detail View' },
    { id: 'routes', label: 'Routes & API' },
    { id: 'components', label: 'Core Components' },
    { id: 'flow', label: 'User Flow' },
];

export default function ApplicationManagementDoc() {
    return (
        <>
            <Head title="Application Management | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-12 pb-10">
                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 font-inter">Application Management</h1>
                        <p className="mt-2 text-sm text-gray-500 max-w-2xl leading-relaxed">
                            A comprehensive guide to managing client applications, from initial entry to 
                            multi-stage lifecycle tracking and document collection.
                        </p>
                    </div>

                    {/* Overview */}
                    <section id="overview" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Overview</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            The Application module allows consultants to manage the lifecycle of student placement services. 
                            Each application follows a specific <strong>Workflow</strong> template consisting of sequential 
                            <strong>Stages</strong>. Progress is tracked through tasks, notes, and document requirements 
                            at each stage.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4">
                                <h3 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-2">Management Objective</h3>
                                <p className="text-xs text-blue-600 leading-relaxed">
                                    Centralize tracking of partner institutions, products (courses), and application 
                                    milestones to ensure high conversion rates and data accuracy.
                                </p>
                            </div>
                            <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4">
                                <h3 className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2">Integration</h3>
                                <p className="text-xs text-indigo-600 leading-relaxed">
                                    Deeply integrated with the <a href="/documentation/workflow-system" className="underline hover:text-indigo-800">Workflow System</a> 
                                    for stage-gate validation and automated progress calculation.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Key Features */}
                    <section id="key-features" className="scroll-mt-20">
                        <h2 className="mb-6 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Key Features</h2>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
                            {/* Activity Deep Dive */}
                            <div className="space-y-3 p-5 rounded-xl border border-emerald-100 bg-emerald-50/20">
                                <div className="flex items-center gap-2">
                                    <div className="bg-emerald-100 p-1.5 rounded-lg">
                                        <Activity className="h-4 w-4 text-emerald-600" />
                                    </div>
                                    <h3 className="text-sm font-bold text-gray-800">1. What is Activity?</h3>
                                </div>
                                <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
                                    <p>
                                        <strong>Activities</strong> represent the chronological log of interactions and events that occur during a specific <strong>Stage</strong> of an application. 
                                        Unlike general notes, activities are "pinned" to the stage where they happened, providing a clear audit trail of the application's history.
                                    </p>
                                    <ul className="list-disc pl-4 space-y-1">
                                        <li><strong>Stage-Scoped:</strong> Each stage has its own unique activity timeline.</li>
                                        <li><strong>Actionable:</strong> Users can log notes, emails, and appointments directly into the activity feed.</li>
                                        <li><strong>Automated:</strong> System events (like moving to the next stage) are automatically recorded as activities.</li>
                                    </ul>
                                </div>
                            </div>

                            {/* Notes Deep Dive */}
                            <div className="space-y-3 p-5 rounded-xl border border-blue-100 bg-blue-50/20">
                                <div className="flex items-center gap-2">
                                    <div className="bg-blue-100 p-1.5 rounded-lg">
                                        <MessageSquare className="h-4 w-4 text-blue-600" />
                                    </div>
                                    <h3 className="text-sm font-bold text-gray-800">2. What is Notes?</h3>
                                </div>
                                <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
                                    <p>
                                        <strong>Notes</strong> are general, unstructured information pertaining to the application as a whole. 
                                        While activities are stage-specific, Notes are <strong>global</strong> to the application workspace.
                                    </p>
                                    <ul className="list-disc pl-4 space-y-1">
                                        <li><strong>Global Visibility:</strong> Visible across all stages and tabs.</li>
                                        <li><strong>Pinning:</strong> Important notes (like "Urgent: Scholarship deadline") can be pinned to stay at the top.</li>
                                        <li><strong>Management:</strong> Support for full CRUD operations (Create, Read, Update, Delete) and time-stamping.</li>
                                    </ul>
                                </div>
                            </div>

                            {/* Document Deep Dive */}
                            <div className="space-y-3 p-5 rounded-xl border border-violet-100 bg-violet-50/20">
                                <div className="flex items-center gap-2">
                                    <div className="bg-violet-100 p-1.5 rounded-lg">
                                        <FileUp className="h-4 w-4 text-violet-600" />
                                    </div>
                                    <h3 className="text-sm font-bold text-gray-800">3. What is Document?</h3>
                                </div>
                                <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
                                    <p>
                                        The <strong>Document</strong> system manages all file uploads required for a student's application. 
                                        It serves as both a central repository and a validation mechanism.
                                    </p>
                                    <ul className="list-disc pl-4 space-y-1">
                                        <li><strong>Requirement Driven:</strong> Stages often have <code>required_documents</code> (e.g., Passport, Transcript) that must be uploaded before advancing.</li>
                                        <li><strong>Stage Association:</strong> Documents can be uploaded specifically for a stage or as general application files.</li>
                                        <li><strong>Secure Storage:</strong> All files are mapped to the database and stored securely on the server with original filename preservation.</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Application Detail View */}
                    <section id="application-detail" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Application Detail View</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-6">
                            The detail view is the workspace where consultants spend most of their time processing apps. 
                            It consists of a persistent header for stage navigation and a tabbed content area.
                        </p>
                        
                        <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                            <img src="/Assets/img/features/Application-flow.png" alt="Application Flow" />
                        </div>

                    </section>

                    {/* Routes & API */}
                    <section id="routes" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Routes & API</h2>
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <Route className="h-3 w-3" /> Core Application Routes (Prefix: client-applications)
                                </h3>
                                <div className="overflow-hidden rounded-lg border border-gray-200/80 bg-white">
                                    <table className="w-full text-[11px]">
                                        <thead>
                                            <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500">
                                                <th className="px-4 py-2 text-left font-semibold">Method</th>
                                                <th className="px-4 py-2 text-left font-semibold">Endpoint</th>
                                                <th className="px-4 py-2 text-left font-semibold">Controller Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {[
                                                { m: 'GET', p: '/', a: 'index', d: 'List all client applications' },
                                                { m: 'POST', p: '/', a: 'store', d: 'Create new application' },
                                                { m: 'GET', p: '/create', a: 'create', d: 'Show create form' },
                                                { m: 'GET', p: '/{id}/detail', a: 'show', d: 'Application main view' },
                                                { m: 'PUT', p: '/{id}', a: 'update', d: 'Update application details' },
                                                { m: 'PATCH', p: '/{id}/status', a: 'updateStatus', d: 'Quick status change' },
                                                { m: 'DELETE', p: '/{id}', a: 'destroy', d: 'Remove application' },
                                            ].map((row) => (
                                                <tr key={row.p} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-2 font-bold text-gray-400">{row.m}</td>
                                                    <td className="px-4 py-2"><code className="text-[#6363AE]">{row.p}</code></td>
                                                    <td className="px-4 py-2 text-gray-500 italic">{row.a}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                {/* Activities group */}
                                <div className="space-y-2">
                                    <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Activity & Stages</h4>
                                    <div className="rounded-lg border border-gray-100 bg-gray-50/30 p-2 space-y-1">
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-emerald-600">GET .../activities</code>
                                            <span className="text-gray-400">List logs</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-emerald-600">POST .../stages/next</code>
                                            <span className="text-gray-400">Advance</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-emerald-600">POST .../activitynotes</code>
                                            <span className="text-gray-400">Log Note</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Notes group */}
                                <div className="space-y-2">
                                    <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Global Notes</h4>
                                    <div className="rounded-lg border border-gray-100 bg-gray-50/30 p-2 space-y-1">
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-blue-600">GET .../notes</code>
                                            <span className="text-gray-400">Fetch all</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-blue-600">POST .../notes</code>
                                            <span className="text-gray-400">Save new</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-blue-600">POST .../notes/pin</code>
                                            <span className="text-gray-400">Toggle Pin</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Documents group */}
                                <div className="space-y-2">
                                    <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Documents</h4>
                                    <div className="rounded-lg border border-gray-100 bg-gray-50/30 p-2 space-y-1">
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-violet-600">POST .../activitydocuments</code>
                                            <span className="text-gray-400">Stage Upload</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-violet-600">POST .../documents/upload</code>
                                            <span className="text-gray-400">Global Upload</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-violet-600">DELETE .../documents/{'{id}'}</code>
                                            <span className="text-gray-400">Remove</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Tasks group */}
                                <div className="space-y-2">
                                    <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Tasks</h4>
                                    <div className="rounded-lg border border-gray-100 bg-gray-50/30 p-2 space-y-1">
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-amber-600">GET .../tasks</code>
                                            <span className="text-gray-400">List all</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-amber-600">POST .../tasks</code>
                                            <span className="text-gray-400">Assign new</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] p-1.5 bg-white rounded border border-gray-100">
                                            <code className="text-amber-600">PUT .../tasks/{'{id}'}</code>
                                            <span className="text-gray-400">Update</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Core Components */}
                    <section id="components" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Core Components</h2>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {[
                                { 
                                    name: 'ApplicationsTable', 
                                    path: 'clients/applicationTab/application.tsx',
                                    use: 'Listing, sorting, and advanced filtering.'
                                },
                                { 
                                    name: 'DetailHeader', 
                                    path: 'applicationComponent/detailHeader.tsx',
                                    use: 'Stage nav, progress indicator, and app summary.'
                                },
                                { 
                                    name: 'Activities', 
                                    path: 'applicationTab/activities.tsx',
                                    use: 'Vertical accordion of stage logs and actions.'
                                },
                            ].map((comp) => (
                                <div key={comp.name} className="p-3 rounded-lg border border-gray-200 bg-white">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Code2 className="h-3.5 w-3.5 text-indigo-500" />
                                        <h4 className="text-xs font-bold text-gray-800">{comp.name}</h4>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mb-2 font-mono truncate" title={comp.path}>{comp.path}</p>
                                    <p className="text-[11px] text-gray-600 leading-relaxed">{comp.use}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* User Flow */}
                    <section id="flow" className="scroll-mt-20">
                        <h2 className="mb-6 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">User Flow</h2>
                        <div className="relative space-y-8 pl-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-indigo-100">
                            {[
                                { 
                                    title: 'Create Application', 
                                    desc: 'Select a client, choose a workflow (e.g., Australian Uni), and select a partner + product.',
                                    icon: ClipboardList,
                                    color: 'bg-blue-500'
                                },
                                { 
                                    title: 'Process Stages', 
                                    desc: 'Complete tasks, log activities, and upload required documents for the active stage.',
                                    icon: Activity,
                                    color: 'bg-indigo-500'
                                },
                                { 
                                    title: 'Stage Advancement', 
                                    desc: 'Advance to the next stage. System validates document and task requirements automatically.',
                                    icon: ArrowRight,
                                    color: 'bg-violet-500'
                                },
                                { 
                                    title: 'Completion', 
                                    desc: 'Once the final "Win Stage" is reached, the application is marked as Completed.',
                                    icon: CheckCircle2,
                                    color: 'bg-emerald-500'
                                }
                            ].map((step, i) => (
                                <div key={step.title} className="relative">
                                    <div className={`absolute -left-8 top-1 flex h-6 w-6 items-center justify-center rounded-full ${step.color} text-white shadow-sm ring-4 ring-white`}>
                                        <step.icon className="h-3 w-3" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-gray-800">{step.title}</h4>
                                        <p className="text-[11px] text-gray-500 leading-relaxed mt-1">{step.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* TIP Section */}
                    <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50">
                        <p className="text-xs text-amber-800 leading-relaxed">
                            <span className="font-bold">💡 Design Tip:</span> Always check if a document is listed in 
                            <code className="text-amber-900 mx-1">required_documents</code> in the workflow settings 
                            before attempting to advance stages. Missing documents are the most common cause 
                            of blocked stage transitions.
                        </p>
                    </div>
                </div>
            </DocLayout>
        </>
    );
}
