import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'auth', label: 'Authentication' },
    { id: 'clients', label: 'Clients' },
    { id: 'applications', label: 'Client Applications' },
    { id: 'partners', label: 'Partners' },
    { id: 'products', label: 'Products' },
    { id: 'workflows', label: 'Workflows' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'users', label: 'Users & Access' },
    { id: 'other', label: 'Other Modules' },
];

const methodColors: Record<string, string> = {
    GET: 'bg-emerald-100 text-emerald-700',
    POST: 'bg-blue-100 text-blue-700',
    PUT: 'bg-amber-100 text-amber-700',
    PATCH: 'bg-orange-100 text-orange-700',
    DELETE: 'bg-red-100 text-red-700',
};

type RouteEntry = { method: string; uri: string; name: string; description: string };
type RouteGroup = { id: string; group: string; controller?: string; routes: RouteEntry[] };

const routeGroups: RouteGroup[] = [
    {
        id: 'auth', group: 'Authentication',
        routes: [
            { method: 'GET', uri: '/login', name: 'login', description: 'Show login form' },
            { method: 'POST', uri: '/login', name: '—', description: 'Authenticate user' },
            { method: 'POST', uri: '/logout', name: 'logout', description: 'Log out' },
            { method: 'GET', uri: '/forgot-password', name: 'password.request', description: 'Forgot password form' },
            { method: 'POST', uri: '/forgot-password', name: 'password.email', description: 'Send reset link' },
            { method: 'POST', uri: '/reset-password', name: 'password.store', description: 'Process reset' },
        ],
    },
    {
        id: 'clients', group: 'Clients', controller: 'ClientController',
        routes: [
            { method: 'GET', uri: '/clients', name: 'clients.index', description: 'List all clients' },
            { method: 'POST', uri: '/clients', name: 'clients.store', description: 'Create new client' },
            { method: 'GET', uri: '/clients/{client}/detail', name: 'clients.show', description: 'View client detail' },
            { method: 'PUT', uri: '/clients/{client}', name: 'clients.update', description: 'Update client' },
            { method: 'DELETE', uri: '/clients/{client}', name: 'clients.destroy', description: 'Delete client' },
        ],
    },
    {
        id: 'applications', group: 'Client Applications', controller: 'ClientApplicationController + Activity/Document/Notes/Task',
        routes: [
            { method: 'GET', uri: '/client-applications', name: 'client-applications.index', description: 'List applications' },
            { method: 'POST', uri: '/client-applications', name: 'client-applications.store', description: 'Create application' },
            { method: 'GET', uri: '/client-applications/{app}/detail', name: 'client-applications.show', description: 'View application' },
            { method: 'PUT', uri: '/client-applications/{app}', name: 'client-applications.update', description: 'Update application' },
            { method: 'PATCH', uri: '/client-applications/{app}/status', name: '...updateStatus', description: 'Update status only' },
            { method: 'DELETE', uri: '/client-applications/{app}', name: '...destroy', description: 'Delete application' },
            { method: 'POST', uri: '.../{app}/stages/next', name: 'applications.stages.next', description: 'Move to next stage' },
            { method: 'POST', uri: '.../{app}/stages/previous', name: 'applications.stages.previous', description: 'Move to previous stage' },
            { method: 'POST', uri: '.../{app}/activitynotes', name: '...activitynotes.create', description: 'Create note activity' },
            { method: 'POST', uri: '.../{app}/activitydocuments', name: '...activitydocuments.upload', description: 'Upload document activity' },
            { method: 'POST', uri: '.../{app}/emails', name: '...emails.send', description: 'Send email activity' },
            { method: 'GET', uri: '.../{app}/notes', name: '...notes.index', description: 'List notes' },
            { method: 'POST', uri: '.../{app}/notes', name: '...notes.store', description: 'Create note' },
            { method: 'GET', uri: '.../{app}/documents', name: '...documents.index', description: 'List documents' },
            { method: 'POST', uri: '.../{app}/documents/upload', name: '...documents.upload', description: 'Upload document' },
            { method: 'GET', uri: '.../{app}/tasks', name: '...tasks.index', description: 'List tasks' },
            { method: 'POST', uri: '.../{app}/tasks', name: '...tasks.store', description: 'Create task' },
            { method: 'PUT', uri: '.../{app}/tasks/{task}', name: '...tasks.update', description: 'Update task' },
            { method: 'DELETE', uri: '.../{app}/tasks/{task}', name: '...tasks.destroy', description: 'Delete task' },
        ],
    },
    {
        id: 'partners', group: 'Partners', controller: 'PartnersController',
        routes: [
            { method: 'GET', uri: '/partners', name: 'partners.index', description: 'List partners' },
            { method: 'POST', uri: '/partners', name: 'partners.store', description: 'Create partner' },
            { method: 'GET', uri: '/partners/{partner}/detail', name: 'partners.show', description: 'View partner' },
            { method: 'PUT', uri: '/partners/{partner}', name: 'partners.update', description: 'Update partner' },
            { method: 'DELETE', uri: '/partners/{partner}', name: 'partners.destroy', description: 'Delete partner' },
        ],
    },
    {
        id: 'products', group: 'Products', controller: 'ProductController',
        routes: [
            { method: 'GET', uri: '/products', name: 'products.index', description: 'List products' },
            { method: 'POST', uri: '/products', name: 'products.store', description: 'Create product' },
            { method: 'PUT', uri: '/products/{product}', name: 'products.update', description: 'Update product' },
            { method: 'DELETE', uri: '/products/{product}', name: 'products.destroy', description: 'Delete product' },
        ],
    },
    {
        id: 'workflows', group: 'Workflows', controller: 'WorkflowController',
        routes: [
            { method: 'GET', uri: '/workflows', name: 'workflows.index', description: 'List workflows' },
            { method: 'GET', uri: '/workflows/create', name: 'workflows.create', description: 'Create form' },
            { method: 'POST', uri: '/workflows', name: 'workflows.store', description: 'Create workflow' },
            { method: 'GET', uri: '/workflows/{workflow}/edit', name: 'workflows.edit', description: 'Edit form' },
            { method: 'PUT', uri: '/workflows/{workflow}', name: 'workflows.update', description: 'Update workflow' },
            { method: 'PATCH', uri: '/workflows/{workflow}/toggle-status', name: 'workflows.toggle-status', description: 'Activate/deactivate' },
        ],
    },
    {
        id: 'tasks', group: 'Tasks', controller: 'TaskController',
        routes: [
            { method: 'GET', uri: '/tasks', name: 'tasks.index', description: 'List all tasks' },
            { method: 'POST', uri: '/tasks', name: 'tasks.store', description: 'Create task' },
            { method: 'GET', uri: '/tasks/{task}/detail', name: 'tasks.show', description: 'View task' },
            { method: 'PUT', uri: '/tasks/{task}', name: 'tasks.update', description: 'Update task' },
            { method: 'DELETE', uri: '/tasks/{task}', name: 'tasks.destroy', description: 'Delete task' },
        ],
    },
    {
        id: 'users', group: 'Users & Access Control', controller: 'UserTeamController, RolesController, PermissionController',
        routes: [
            { method: 'GET', uri: '/users', name: 'users.index', description: 'List users' },
            { method: 'POST', uri: '/users', name: 'users.store', description: 'Create/invite user' },
            { method: 'PUT', uri: '/users/{user}', name: 'users.update', description: 'Update user' },
            { method: 'DELETE', uri: '/users/{user}', name: 'users.destroy', description: 'Delete user' },
            { method: 'GET', uri: '/roles', name: 'roles.index', description: 'List roles' },
            { method: 'POST', uri: '/roles', name: 'roles.store', description: 'Create role' },
            { method: 'GET', uri: '/permissions', name: 'permissions.index', description: 'List permissions' },
        ],
    },
    {
        id: 'other', group: 'Other Modules',
        routes: [
            { method: 'GET', uri: '/companys', name: 'companys.*', description: 'Branch management' },
            { method: 'GET', uri: '/tags', name: 'tags.*', description: 'Tag management' },
            { method: 'GET', uri: '/service-settings', name: 'serviceSettings.*', description: 'Service settings' },
            { method: 'GET', uri: '/manage-email', name: 'manage-email.*', description: 'Email management' },
        ],
    },
];

export default function ApiRoutesDoc() {
    return (
        <>
            <Head title="API Routes | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">API & Routes Reference</h1>
                        <p className="mt-2 text-sm text-gray-500">All HTTP routes defined in <code className="text-[#6363AE]">routes/web.php</code>, grouped by module.</p>
                    </div>

                    <div className="rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                        <p className="text-xs text-blue-700">
                            🔒 All routes require <strong>auth + verified</strong> middleware unless marked otherwise.
                        </p>
                    </div>

                    {/* Method Legend */}
                    <div className="flex flex-wrap gap-2">
                        {Object.entries(methodColors).map(([m, cls]) => (
                            <span key={m} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>{m}</span>
                        ))}
                    </div>

                    {routeGroups.map((group) => (
                        <section key={group.id} id={group.id}>
                            <h2 className="mb-1 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">{group.group}</h2>
                            {group.controller && (
                                <p className="mb-3 text-xs text-gray-400">Controller: <code>{group.controller}</code></p>
                            )}
                            <div className="overflow-hidden rounded-lg border border-gray-200/80">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-gray-50/80">
                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 w-16">Method</th>
                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">URI</th>
                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Name</th>
                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Description</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {group.routes.map((route, i) => (
                                            <tr key={`${route.method}-${route.uri}`} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                                <td className="px-3 py-1.5">
                                                    <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${methodColors[route.method] || 'bg-gray-100'}`}>{route.method}</span>
                                                </td>
                                                <td className="px-3 py-1.5"><code className="text-xs text-gray-700">{route.uri}</code></td>
                                                <td className="px-3 py-1.5"><code className="text-xs text-[#6363AE]">{route.name}</code></td>
                                                <td className="px-3 py-1.5 text-xs text-gray-500">{route.description}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    ))}
                </div>
            </DocLayout>
        </>
    );
}
