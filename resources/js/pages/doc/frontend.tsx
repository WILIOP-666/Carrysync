import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'inertia', label: 'Inertia.js Pages' },
    { id: 'component-arch', label: 'Component Architecture' },
    { id: 'contexts', label: 'Global Contexts' },
    { id: 'hooks', label: 'Custom Hooks' },
    { id: 'api-patterns', label: 'API Call Patterns' },
    { id: 'nav-config', label: 'Navigation Config' },
    { id: 'ts-aliases', label: 'TypeScript Path Aliases' },
];

export default function FrontendDoc() {
    return (
        <>
            <Head title="Frontend Guide | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Frontend Developer Guide</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Page structure, component architecture, global contexts, hooks, and common patterns in the React frontend.
                        </p>
                    </div>

                    {/* Inertia Pages */}
                    <section id="inertia">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Inertia.js Pages</h2>
                        <p className="mb-4 text-sm text-gray-600">
                            Every page is a React component in <code className="text-[#6363AE]">resources/js/pages/</code>
                            that maps to a controller's <code>Inertia::render()</code> call.
                        </p>
                        <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-6 text-gray-200 overflow-x-auto">
                            <pre>{`// Laravel Controller
public function index() {
    return Inertia::render('clients/index', [
        'clients' => Client::with('assignee')->paginate(),
    ]);
}

// React Component — resources/js/pages/clients/index.tsx
export default function ClientIndex({ clients }: { clients: Paginated<Client> }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Clients" />
            {/* render client list */}
        </AppLayout>
    );
}`}</pre>
                        </div>
                        <div className="mt-3 rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">💡 Pages must be default exports. Props come directly from the controller.</p>
                        </div>
                    </section>

                    {/* Component Architecture */}
                    <section id="component-arch">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Component Architecture</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Location</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Type</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { loc: 'components/ui/', type: 'Atomic / Primitives', desc: 'Button, Input, Badge, Dialog — shadcn/ui based' },
                                        { loc: 'components/common/', type: 'Shared', desc: 'DataTable, EmptyState, Dropzone — app-wide reusable' },
                                        { loc: 'components/client/', type: 'Module-specific', desc: 'ClientForm, ClientCard — client module only' },
                                        { loc: 'components/applicationDetailComponent/', type: 'Module-specific', desc: 'Activity timeline, Notes tab, Document tab' },
                                        { loc: 'pages/*/components/', type: 'Page-scoped', desc: 'Used only inside a specific page route' },
                                    ].map((r, i) => (
                                        <tr key={r.loc} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{r.loc}</code></td>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{r.type}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{r.desc}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Contexts */}
                    <section id="contexts">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Global Contexts</h2>

                        <div className="space-y-4">
                            {/* Notification */}
                            <div className="rounded-lg border border-gray-200/80 p-4">
                                <h3 className="mb-2 text-sm font-semibold text-gray-800">NotificationContext</h3>
                                <p className="mb-3 text-xs text-gray-500">Global banner notifications triggered from anywhere.</p>
                                <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                                    <pre>{`import { useNotification } from '@/contexts/NotificationContext';

const { notify } = useNotification();
notify('success', 'Client created successfully!');
notify('error', 'Something went wrong');`}</pre>
                                </div>
                            </div>

                            {/* Confirmation */}
                            <div className="rounded-lg border border-gray-200/80 p-4">
                                <h3 className="mb-2 text-sm font-semibold text-gray-800">ConfirmationContext</h3>
                                <p className="mb-3 text-xs text-gray-500">Global confirmation modal — replaces <code>window.confirm()</code>.</p>
                                <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                                    <pre>{`import { useConfirmation } from '@/contexts/ConfirmationContext';

const { confirm } = useConfirmation();
const confirmed = await confirm('Are you sure?', 'Deleting is permanent.');
if (confirmed) { router.delete(...) }`}</pre>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Custom Hooks */}
                    <section id="hooks">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Custom Hooks</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Hook</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Purpose</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Usage</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { hook: 'usePermission()', purpose: 'RBAC checks', usage: 'hasPermission("clients.create")' },
                                        { hook: 'useIsMobile()', purpose: 'Responsive breakpoint', usage: 'Returns true on small screens' },
                                        { hook: 'useInitials(name)', purpose: 'Avatar initials', usage: '"John Doe" → "JD"' },
                                    ].map((h, i) => (
                                        <tr key={h.hook} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs font-medium text-[#6363AE]">{h.hook}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{h.purpose}</td>
                                            <td className="px-4 py-2"><code className="text-xs text-gray-500">{h.usage}</code></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* API Call Patterns */}
                    <section id="api-patterns">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">API Call Patterns</h2>

                        <div className="space-y-4">
                            <div className="rounded-lg border border-gray-200/80 p-4">
                                <h3 className="mb-2 text-xs font-semibold text-gray-700">Inertia Form (recommended)</h3>
                                <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                                    <pre>{`import { useForm } from '@inertiajs/react';

const { data, setData, post, processing, errors } = useForm({
    name: '', email: '', phone: '',
});

post('/clients', { preserveScroll: true });`}</pre>
                                </div>
                            </div>

                            <div className="rounded-lg border border-gray-200/80 p-4">
                                <h3 className="mb-2 text-xs font-semibold text-gray-700">Inertia Router (redirects)</h3>
                                <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                                    <pre>{`import { router } from '@inertiajs/react';

router.delete(\`/clients/\${client.client_id}\`, {
    preserveScroll: true,
    onSuccess: () => notify('success', 'Deleted'),
});`}</pre>
                                </div>
                            </div>

                            <div className="rounded-lg border border-gray-200/80 p-4">
                                <h3 className="mb-2 text-xs font-semibold text-gray-700">Axios (JSON APIs)</h3>
                                <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                                    <pre>{`import axios from 'axios';

const { data } = await axios.get(\`/client-applications/\${id}/tasks\`);`}</pre>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Navigation Config */}
                    <section id="nav-config">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Navigation Config</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            All sidebar links are defined in <code className="text-[#6363AE]">components/nav-config.ts</code>.
                        </p>
                        <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`// components/nav-config.ts
export const sidebarLinks: NavItem[] = [
    { title: 'Dashboard', href: '/dashboard',  icon: Home  },
    { title: 'Clients',   href: '/clients',    icon: Users },
    { title: 'Partners',  href: '/partners',   icon: Building },
    // ... add new sidebar items here
];`}</pre>
                        </div>
                    </section>

                    {/* TypeScript aliases */}
                    <section id="ts-aliases">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">TypeScript Path Aliases</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Alias</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Resolves to</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { alias: '@/components/*', target: 'resources/js/components/*' },
                                        { alias: '@/layouts/*', target: 'resources/js/layouts/*' },
                                        { alias: '@/pages/*', target: 'resources/js/pages/*' },
                                        { alias: '@/contexts/*', target: 'resources/js/contexts/*' },
                                        { alias: '@/hooks/*', target: 'resources/js/hooks/*' },
                                        { alias: '@/lib/*', target: 'resources/js/lib/*' },
                                        { alias: '@/types', target: 'resources/js/types/index.d.ts' },
                                    ].map((a, i) => (
                                        <tr key={a.alias} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{a.alias}</code></td>
                                            <td className="px-4 py-2"><code className="text-xs text-gray-600">{a.target}</code></td>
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
