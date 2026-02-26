import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'erd', label: 'Entity Relationship Diagram' },
    { id: 'client', label: 'Client' },
    { id: 'application', label: 'Application' },
    { id: 'workflow', label: 'Workflow' },
    { id: 'workflow-stages', label: 'WorkflowStages' },
    { id: 'application-stage', label: 'ApplicationStage' },
    { id: 'activity', label: 'Activity' },
    { id: 'task', label: 'Task' },
    { id: 'user', label: 'User' },
    { id: 'supporting', label: 'Supporting Models' },
];

type Column = { col: string; type: string; desc: string };
type ModelDef = { id: string; name: string; file: string; pk: string; description: string; columns: Column[]; relations: string[] };

const typeColors: Record<string, string> = {
    'PK': 'bg-amber-100 text-amber-700',
    'string': 'bg-blue-50 text-blue-600',
    'text': 'bg-blue-50 text-blue-600',
    'integer': 'bg-purple-50 text-purple-600',
    'date': 'bg-green-50 text-green-600',
    'boolean': 'bg-pink-50 text-pink-600',
    'timestamp': 'bg-orange-50 text-orange-600',
    'JSON array': 'bg-teal-50 text-teal-600',
};

function getTypeColor(type: string): string {
    for (const key of Object.keys(typeColors)) {
        if (type.startsWith(key)) return typeColors[key];
    }
    return 'bg-gray-100 text-gray-600';
}

const models: ModelDef[] = [
    {
        id: 'client', name: 'Client', file: 'app/Models/Client.php', pk: 'client_id',
        description: 'Represents a student or prospect being managed in the CRM.',
        columns: [
            { col: 'client_id', type: 'PK', desc: 'Auto-generated primary key' },
            { col: 'internal_id', type: 'string', desc: 'Auto-generated: CLT-{uniqid}' },
            { col: 'name', type: 'string', desc: "Client's full name" },
            { col: 'email', type: 'string', desc: 'Email address' },
            { col: 'phone', type: 'string', desc: 'Contact number' },
            { col: 'dob', type: 'date', desc: 'Date of birth' },
            { col: 'status', type: 'string', desc: 'active, archived, etc.' },
            { col: 'priority', type: 'string', desc: 'Client priority level' },
            { col: 'rating', type: 'integer', desc: 'Star rating' },
            { col: 'assignee_id', type: 'FK → users', desc: 'Assigned staff member' },
            { col: 'office_branch_id', type: 'FK → office_branches', desc: 'Branch handling this client' },
            { col: 'tags', type: 'string', desc: 'Comma-separated tag values' },
            { col: 'added_from', type: 'string', desc: 'Source of the lead' },
            { col: 'notes', type: 'text', desc: 'General notes' },
        ],
        relations: ['applications() → HasMany Application', 'educations() → HasMany EducationBackground', 'englishScores() → HasMany EnglishTestScore', 'assignee() → BelongsTo User', 'branch() → BelongsTo OfficeBranch'],
    },
    {
        id: 'application', name: 'Application', file: 'app/Models/Application.php', pk: 'application_id',
        description: "A client's application for a specific product/service.",
        columns: [
            { col: 'application_id', type: 'PK', desc: 'Primary key' },
            { col: 'application_name', type: 'string', desc: 'Human-readable name' },
            { col: 'client_id', type: 'FK → clients', desc: 'The client' },
            { col: 'workflow_id', type: 'FK → workflows', desc: 'Workflow template' },
            { col: 'partner_id', type: 'FK → partners', desc: 'Institution/partner' },
            { col: 'product_id', type: 'FK → products', desc: 'Product applied for' },
            { col: 'status', type: 'string', desc: 'active, completed, discontinued' },
            { col: 'sales_forecast', type: 'integer', desc: 'Forecast revenue' },
            { col: 'started_date', type: 'date', desc: 'When started' },
        ],
        relations: ['client() → BelongsTo Client', 'workflow() → BelongsTo Workflow', 'partner() → BelongsTo Partner', 'product() → BelongsTo Product', 'applicationStages() → HasMany ApplicationStage', 'activities() → HasMany Activity', "currentStage() → HasOne ApplicationStage (status='in_progress')"],
    },
    {
        id: 'workflow', name: 'Workflow', file: 'app/Models/Workflow.php', pk: 'workflow_id',
        description: 'A reusable template defining the stages an app goes through.',
        columns: [
            { col: 'workflow_id', type: 'PK', desc: 'Primary key' },
            { col: 'workflow_name', type: 'string', desc: 'Display name' },
            { col: 'accessible_to', type: 'string', desc: 'all_offices or selected_offices' },
            { col: 'is_active', type: 'boolean', desc: 'Whether in use' },
        ],
        relations: ['stages() → HasMany WorkflowStages', 'offices() → BelongsToMany OfficeBranch', 'partners() → BelongsToMany Partner', 'applications() → HasMany Application'],
    },
    {
        id: 'workflow-stages', name: 'WorkflowStages', file: 'app/Models/WorkflowStages.php', pk: 'workflow_stage_id',
        description: 'A single stage within a Workflow template.',
        columns: [
            { col: 'workflow_stage_id', type: 'PK', desc: 'Primary key' },
            { col: 'workflow_id', type: 'FK → workflows', desc: 'Parent workflow' },
            { col: 'stages_name', type: 'string', desc: 'Stage display name' },
            { col: 'stage_order', type: 'integer', desc: 'Position in workflow' },
            { col: 'is_active', type: 'boolean', desc: 'Whether enabled' },
            { col: 'is_win_stage', type: 'boolean', desc: 'Reaching this = deal won' },
            { col: 'is_required', type: 'boolean', desc: 'Whether skippable' },
            { col: 'stage_description', type: 'string', desc: 'Optional description' },
            { col: 'required_documents', type: 'JSON array', desc: 'Required doc types' },
        ],
        relations: ['workflow() → BelongsTo Workflow', 'documents() → HasMany StagesDocument', 'applicationStages() → HasMany ApplicationStage'],
    },
    {
        id: 'application-stage', name: 'ApplicationStage', file: 'app/Models/ApplicationStage.php', pk: 'composite',
        description: 'Tracks progress of a specific application through each stage.',
        columns: [
            { col: 'application_id', type: 'FK → applications', desc: 'The application' },
            { col: 'stage_id', type: 'FK → workflow_stages', desc: 'Stage template' },
            { col: 'status', type: 'string', desc: 'pending, in_progress, completed' },
            { col: 'completed_at', type: 'timestamp', desc: 'When completed' },
        ],
        relations: [],
    },
    {
        id: 'activity', name: 'Activity', file: 'app/Models/Activity.php', pk: 'id',
        description: 'A logged action/event inside an application stage.',
        columns: [
            { col: 'id', type: 'PK', desc: 'Primary key' },
            { col: 'application_id', type: 'FK → applications', desc: 'Parent app' },
            { col: 'stage_id', type: 'FK → workflow_stages', desc: 'Stage' },
            { col: 'type', type: 'string', desc: 'note, email, document, appointment' },
            { col: 'content', type: 'text', desc: 'Content' },
            { col: 'created_by', type: 'FK → users', desc: 'Creator' },
            { col: 'created_at', type: 'timestamp', desc: 'Creation time' },
        ],
        relations: ['stage() → BelongsTo WorkflowStages', 'attachments() → HasMany ActivityAttachment'],
    },
    {
        id: 'task', name: 'Task', file: 'app/Models/Task.php', pk: 'task_id',
        description: 'A task linked to an application, assignable to team members.',
        columns: [
            { col: 'task_id', type: 'PK', desc: 'Primary key' },
            { col: 'application_id', type: 'FK → applications', desc: 'Parent app' },
            { col: 'title', type: 'string', desc: 'Task title' },
            { col: 'description', type: 'text', desc: 'Details' },
            { col: 'status', type: 'string', desc: 'todo, in_progress, completed' },
            { col: 'due_date', type: 'date', desc: 'Deadline' },
            { col: 'priority', type: 'string', desc: 'low, medium, high' },
            { col: 'assignee_id', type: 'FK → users', desc: 'Assigned user' },
        ],
        relations: [],
    },
    {
        id: 'user', name: 'User', file: 'app/Models/User.php', pk: 'id',
        description: 'CRM staff members with role-based access.',
        columns: [
            { col: 'id', type: 'PK', desc: 'Primary key' },
            { col: 'name', type: 'string', desc: 'Full name' },
            { col: 'email', type: 'string', desc: 'Unique email' },
            { col: 'role_id', type: 'FK → roles', desc: "User's role" },
            { col: 'office_branch_id', type: 'FK → office_branches', desc: 'Home branch' },
        ],
        relations: [],
    },
];

const supporting = [
    { model: 'Partner', table: 'partners', purpose: 'Institutions / Agents' },
    { model: 'PartnerBranch', table: 'partner_branches', purpose: 'Sub-branches of a partner' },
    { model: 'Product', table: 'products', purpose: 'Products/courses applied for' },
    { model: 'ProductType', table: 'product_types', purpose: 'Categories for products' },
    { model: 'OfficeBranch', table: 'office_branches', purpose: "Company's own branches" },
    { model: 'Notes', table: 'notes', purpose: 'Rich-text notes on an application' },
    { model: 'Attachment', table: 'attachments', purpose: 'Files attached to activities/tasks' },
    { model: 'ComposedEmail', table: 'composed_emails', purpose: 'Emails sent from within the system' },
    { model: 'Role', table: 'roles', purpose: 'User roles (staff, manager, etc.)' },
    { model: 'Permission', table: 'permissions', purpose: 'Granular permissions per role' },
    { model: 'TagsType', table: 'tags_types', purpose: 'Categories for tags' },
    { model: 'TagsItem', table: 'tags_items', purpose: 'Individual tag values' },
    { model: 'DiscontinueReason', table: 'discontinue_reasons', purpose: 'Reasons for closing an application' },
    { model: 'EducationBackground', table: 'education_backgrounds', purpose: "Client's academic history" },
    { model: 'EnglishTestScore', table: 'english_test_scores', purpose: 'IELTS/TOEFL scores' },
    { model: 'OtherTestScore', table: 'other_test_scores', purpose: 'SAT/GRE scores' },
];

function ModelSection({ model }: { model: ModelDef }) {
    return (
        <section id={model.id}>
            <h2 className="mb-1 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">{model.name}</h2>
            <p className="mb-1 text-xs text-gray-400"><code>{model.file}</code> · PK: <code>{model.pk}</code></p>
            <p className="mb-4 text-sm text-gray-500">{model.description}</p>

            {/* Columns */}
            <div className="mb-4 overflow-hidden rounded-lg border border-gray-200/80">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/80">
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Column</th>
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Type</th>
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        {model.columns.map((col, i) => (
                            <tr key={col.col} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                <td className="px-4 py-1.5"><code className="text-xs text-gray-700">{col.col}</code></td>
                                <td className="px-4 py-1.5">
                                    <span className={`inline-block rounded px-1.5 py-0.5 text-xs font-medium ${getTypeColor(col.type)}`}>{col.type}</span>
                                </td>
                                <td className="px-4 py-1.5 text-xs text-gray-500">{col.desc}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Relations */}
            {model.relations.length > 0 && (
                <div className="mb-2">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Relationships</p>
                    <div className="space-y-1">
                        {model.relations.map((rel) => (
                            <div key={rel} className="rounded bg-gray-50 px-3 py-1.5 font-mono text-xs text-gray-600">
                                {rel}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}

export default function DataModelsDoc() {
    return (
        <>
            <Head title="Data Models | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Data Models & Database</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            All Eloquent models, their columns, relationships, and the entity diagram.
                        </p>
                    </div>

                    <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                        <p className="text-xs text-amber-700">
                            ⚠️ <strong>PK Naming:</strong> Many models use custom primary keys like <code>client_id</code> or <code>application_id</code>. Always check the model's <code>$primaryKey</code> property.
                        </p>
                    </div>

                    {/* ERD */}
                    <section id="erd">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Entity Relationship Diagram</h2>
                        <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-5 text-gray-200 overflow-x-auto">
                            <pre>{`┌──────────────┐      ┌─────────────────┐      ┌──────────────────┐
│   clients    │──────│  applications   │──────│    workflows     │
│              │1   N │                 │N   1 │                  │
└──────────────┘      └────────┬────────┘      └───────┬──────────┘
                               │                        │
                    ┌──────────▼─────────┐   ┌──────────▼──────────┐
                    │ application_stages │   │   workflow_stages   │
                    │  (tracks progress) │   │  (stage template)   │
                    └──────────┬─────────┘   └──────────┬──────────┘
                               │                        │
                    ┌──────────▼─────────┐   ┌──────────▼──────────┐
                    │    activities      │   │  stages_documents   │
                    └────────────────────┘   └─────────────────────┘`}</pre>
                        </div>
                    </section>

                    {/* Model Sections */}
                    {models.map((model) => (
                        <ModelSection key={model.id} model={model} />
                    ))}

                    {/* Supporting Models */}
                    <section id="supporting">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Supporting Models</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Model</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Table</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {supporting.map((s, i) => (
                                        <tr key={s.model} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{s.model}</td>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{s.table}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{s.purpose}</td>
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
