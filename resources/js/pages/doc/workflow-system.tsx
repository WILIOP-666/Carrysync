import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'concept', label: 'Concept Overview' },
    { id: 'example', label: 'Example Workflow' },
    { id: 'statuses', label: 'Stage Statuses' },
    { id: 'navigation', label: 'Stage Navigation' },
    { id: 'validation', label: 'Validation' },
    { id: 'progress', label: 'Progress Calculation' },
    { id: 'data-flow', label: 'Data Flow Diagram' },
    { id: 'activities', label: 'Activities Timeline' },
    { id: 'creating', label: 'Creating a Workflow' },
    { id: 'stage-props', label: 'Stage Properties' },
];

export default function WorkflowSystemDoc() {
    return (
        <>
            <Head title="Workflow System | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Workflow & Stage System</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            The core engine that drives application lifecycle — from consultation to completion.
                        </p>
                    </div>

                    {/* Concept */}
                    <section id="concept">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Concept Overview</h2>
                        <p className="mb-4 text-sm text-gray-600">
                            The Workflow + Stage system models the lifecycle of a client application as a series of defined stages. It is the <strong>core engine</strong> of the CRM.
                        </p>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {[
                                { title: 'Workflows', desc: 'Reusable templates defining stage sequences' },
                                { title: 'WorkflowStages', desc: 'Individual stage definitions within a template' },
                                { title: 'ApplicationStages', desc: 'Live tracking of a client\'s progress' },
                            ].map((item) => (
                                <div key={item.title} className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3">
                                    <p className="text-xs font-bold text-indigo-700">{item.title}</p>
                                    <p className="mt-0.5 text-xs text-indigo-600">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Example Workflow */}
                    <section id="example">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Example Workflow</h2>
                        <p className="mb-3 text-xs text-gray-400">Australian University Application</p>
                        <div className="space-y-0">
                            {[
                                { name: 'Consultation', order: 1, win: false },
                                { name: 'Documentation', order: 2, win: false },
                                { name: 'Submission', order: 3, win: false },
                                { name: 'Review', order: 4, win: false },
                                { name: 'Finalized', order: 5, win: true },
                            ].map((stage, i) => (
                                <div key={stage.name} className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${stage.win ? 'bg-green-500' : 'bg-[#6363AE]'}`}>
                                            {stage.order}
                                        </div>
                                        {i < 4 && <div className="h-5 w-px bg-gray-200" />}
                                    </div>
                                    <div className="flex items-center gap-2 pb-1">
                                        <span className="text-sm font-medium text-gray-700">{stage.name}</span>
                                        {stage.win && (
                                            <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">🏆 Win Stage</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Stage Statuses */}
                    <section id="statuses">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Stage Statuses</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Status</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Meaning</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { status: 'pending', desc: "Stage hasn't started yet", icon: '○' },
                                        { status: 'in_progress', desc: 'Current active stage', icon: '●' },
                                        { status: 'completed', desc: 'Stage is done', icon: '✓' },
                                    ].map((s, i) => (
                                        <tr key={s.status} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{s.icon} {s.status}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{s.desc}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mt-3 rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">Only <strong>one</strong> stage should be <code>in_progress</code> at any time.</p>
                        </div>
                    </section>

                    {/* Stage Navigation */}
                    <section id="navigation">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Stage Navigation</h2>
                        <p className="mb-4 text-sm text-gray-600">
                            Handled by <code className="text-[#6363AE]">ClientActivityController</code>.
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-green-200/60 bg-green-50/50 p-4">
                                <h3 className="mb-2 text-xs font-bold text-green-800">→ Move Forward</h3>
                                <p className="text-xs text-green-700"><code>POST .../stages/next</code></p>
                                <p className="mt-1 text-xs text-green-600">Current → <code>completed</code>, Next → <code>in_progress</code></p>
                            </div>
                            <div className="rounded-lg border border-orange-200/60 bg-orange-50/50 p-4">
                                <h3 className="mb-2 text-xs font-bold text-orange-800">← Move Backward</h3>
                                <p className="text-xs text-orange-700"><code>POST .../stages/previous</code></p>
                                <p className="mt-1 text-xs text-orange-600">Current → <code>pending</code>, Previous → <code>in_progress</code></p>
                            </div>
                        </div>
                    </section>

                    {/* Validation */}
                    <section id="validation">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Validation Before Stage Advance</h2>
                        <p className="mb-3 text-sm text-gray-600">Two checks before moving forward:</p>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-red-200/60 bg-red-50/50 p-4">
                                <h3 className="mb-1 text-xs font-bold text-red-800">1. Tasks</h3>
                                <p className="text-xs text-red-700">All required tasks must have <code>status = 'completed'</code>.</p>
                            </div>
                            <div className="rounded-lg border border-red-200/60 bg-red-50/50 p-4">
                                <h3 className="mb-1 text-xs font-bold text-red-800">2. Documents</h3>
                                <p className="text-xs text-red-700">All mandatory documents in <code>required_documents</code> must be uploaded.</p>
                            </div>
                        </div>
                        <p className="mt-3 text-xs text-gray-500">If either check fails, a modal is shown with blocking items.</p>
                    </section>

                    {/* Progress */}
                    <section id="progress">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Progress Calculation</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Computed in <code className="text-[#6363AE]">Application::getProgressPercentageAttribute()</code>:
                        </p>
                        <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-6 text-gray-200 overflow-x-auto">
                            <pre>{`$totalStages = WorkflowStages
    ::where('workflow_id', $this->workflow_id)
    ->where('is_active', true)
    ->count();

$completedStages = $this->applicationStages()
    ->where('status', 'completed')
    ->count();

return (int) (($completedStages / $totalStages) * 100);`}</pre>
                        </div>
                        <div className="mt-3 rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                            <p className="text-xs text-amber-700">
                                <strong>Special case:</strong> If application status is <code>'Completed'</code>, the frontend overrides to <strong>100%</strong>.
                            </p>
                        </div>
                    </section>

                    {/* Data Flow */}
                    <section id="data-flow">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Data Flow Diagram</h2>
                        <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-6 text-gray-200 overflow-x-auto">
                            <pre>{`User clicks "Next Stage"
         │
         ▼
POST /client-applications/{id}/stages/next
         │
         ▼
ClientActivityController::moveToNextStage()
         │
         ├── Check required tasks → incomplete? → Return error
         ├── Check required docs  → missing?    → Return error
         │
         ▼
DB Transaction:
  current_stage → status = 'completed', completed_at = now()
  next_stage    → status = 'in_progress'
         │
         ▼
Return success → Frontend refreshes → New stage expands`}</pre>
                        </div>
                    </section>

                    {/* Activities */}
                    <section id="activities">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Activities Timeline</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Rendered in <code className="text-[#6363AE]">activities.tsx</code> as a vertical accordion of stages.
                        </p>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Action</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { action: '📝 Note', desc: 'Add a text note to the activity log' },
                                        { action: '✉️ Email', desc: 'Log or send an email for this stage' },
                                        { action: '📅 Calendar', desc: 'Add a calendar appointment' },
                                        { action: '📎 Upload', desc: 'Upload a document to this stage' },
                                    ].map((a, i) => (
                                        <tr key={a.action} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{a.action}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{a.desc}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-2 text-xs text-gray-400">Activity actions are only visible on the <strong>current active stage</strong>.</p>
                    </section>

                    {/* Creating */}
                    <section id="creating">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Creating a Workflow</h2>
                        <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside">
                            <li>Navigate to <strong>Settings → Workflows</strong> (<code className="text-[#6363AE]">/workflows</code>)</li>
                            <li>Click <strong>"Create Workflow"</strong></li>
                            <li>Fill in workflow name and accessibility</li>
                            <li>Add stages with name, order, and win stage toggle</li>
                            <li>Optionally add required documents per stage</li>
                            <li>Click <strong>Save</strong></li>
                        </ol>
                    </section>

                    {/* Stage Properties */}
                    <section id="stage-props">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Stage Properties</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Property</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { prop: 'stages_name', desc: 'Display name' },
                                        { prop: 'stage_order', desc: 'Position in sequence' },
                                        { prop: 'is_active', desc: 'Enabled/disabled' },
                                        { prop: 'is_win_stage', desc: 'Final success stage' },
                                        { prop: 'is_required', desc: 'Cannot be skipped' },
                                        { prop: 'required_documents', desc: 'JSON array of doc types' },
                                    ].map((p, i) => (
                                        <tr key={p.prop} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{p.prop}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{p.desc}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4">
                            <p className="mb-2 text-xs font-semibold text-gray-500">Helper methods on WorkflowStages model:</p>
                            <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200">
                                <pre>{`nextStage()       // Get the next stage by order
previousStage()   // Get the previous stage by order
isFirstStage()    // Check if this is the first stage
isLastStage()     // Check if this is the last stage`}</pre>
                            </div>
                        </div>
                    </section>
                </div>
            </DocLayout>
        </>
    );
}
