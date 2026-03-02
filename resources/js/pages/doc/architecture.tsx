import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'tech-stack', label: 'Tech Stack' },
    { id: 'architecture-diagram', label: 'Architecture Diagram' },
    { id: 'request-lifecycle', label: 'Request Lifecycle' },
    { id: 'local-dev', label: 'Local Development Setup' },
    { id: 'config-files', label: 'Key Configuration Files' },
];

const stack = [
    { layer: 'Backend Framework', tech: 'Laravel 12.x', icon: '🧩' },
    { layer: 'Frontend Framework', tech: 'React 19.x', icon: '⚛️' },
    { layer: 'SPA Bridge', tech: 'Inertia.js 2.x', icon: '🔗' },
    { layer: 'Language', tech: 'TypeScript / PHP 8.2', icon: '📝' },
    { layer: 'Styling', tech: 'Tailwind CSS 4.x', icon: '🎨' },
    { layer: 'Database', tech: 'MySQL', icon: '🗄️' },
    { layer: 'Build Tool', tech: 'Vite', icon: '⚡' },
    { layer: 'Testing', tech: 'Pest / PHPUnit', icon: '🧪' },
    { layer: 'Code Style', tech: 'Pint / Prettier', icon: '✨' },
];

const lifecycle = [
    { step: 1, title: 'User visits a URL', desc: 'Browser sends GET /clients to the server.' },
    { step: 2, title: 'Laravel routes the request', desc: 'routes/web.php matches the URI to ClientController@index.' },
    { step: 3, title: 'Controller builds Inertia response', desc: 'Inertia::render("clients/index", $data) is returned.' },
    { step: 4, title: 'Inertia delivers the React component', desc: 'On first visit, full HTML + JS. On subsequent, JSON only.' },
    { step: 5, title: 'React renders the page', desc: 'The React component mounts with the props from the controller.' },
    { step: 6, title: 'User submits a form', desc: 'router.post() sends data to a controller → processes → flashes → redirects.' },
];

const configFiles = [
    { file: '.env', purpose: 'Environment variables (DB credentials, app keys, mail config)' },
    { file: 'vite.config.ts', purpose: 'Vite build config, Laravel plugin, path aliases' },
    { file: 'tsconfig.json', purpose: 'TypeScript config, @/ path alias mapping' },
    { file: 'tailwind.config.js', purpose: 'Tailwind CSS configuration and theme extensions' },
    { file: 'composer.json', purpose: 'PHP dependencies and autoloading' },
    { file: 'package.json', purpose: 'JS dependencies and dev scripts' },
];

export default function ArchitectureDoc() {
    return (
        <>
            <Head title="Architecture | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Architecture Overview</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            The Interlace CRM is a <strong>Monolithic SPA</strong> — Laravel provides the backend API and Inertia.js bridges it to a React frontend, served as a single application.
                        </p>
                    </div>

                    {/* Tech Stack */}
                    <section id="tech-stack">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Tech Stack</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Layer</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Technology</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stack.map((s, i) => (
                                        <tr key={s.layer} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs text-gray-600">{s.icon} {s.layer}</td>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-800">{s.tech}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Architecture Diagram */}
                    <section id="architecture-diagram">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Architecture Diagram</h2>
                        <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-6 text-gray-200 overflow-x-auto">
                            <pre>{`┌─────────────────────────────────────────────────────────┐
│                         BROWSER                         │
│        React 19 + TypeScript + Tailwind CSS 4           │
└──────────────────────────┬──────────────────────────────┘
                           │  Inertia.js (JSON / SSR)
┌──────────────────────────▼──────────────────────────────┐
│                      LARAVEL 12                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Routes     │→ │ Controllers  │→ │   Services   │  │
│  │  (web.php)   │  │ (Inertia)    │  │   & Logic    │  │
│  └──────────────┘  └──────────────┘  └──────┬───────┘  │
│                                              │          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────▼───────┐  │
│  │  Middleware   │  │   Requests   │  │   Eloquent   │  │
│  │ (Auth, RBAC) │  │ (Validation) │  │    Models     │  │
│  └──────────────┘  └──────────────┘  └──────┬───────┘  │
└─────────────────────────────────────────────┤──────────┘
                                              │
                           ┌──────────────────▼──────────┐
                           │          MySQL DB            │
                           └─────────────────────────────┘`}</pre>
                        </div>
                    </section>

                    {/* Request Lifecycle */}
                    <section id="request-lifecycle">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Request Lifecycle</h2>
                        <div className="space-y-0">
                            {lifecycle.map((step, i) => (
                                <div key={step.step} className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6363AE] text-xs font-bold text-white">
                                            {step.step}
                                        </div>
                                        {i < lifecycle.length - 1 && <div className="h-full w-px bg-gray-200 my-1" />}
                                    </div>
                                    <div className="pb-4">
                                        <p className="text-sm font-medium text-gray-800">{step.title}</p>
                                        <p className="mt-0.5 text-xs text-gray-500">{step.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Local Dev Setup */}
                    <section id="local-dev">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Local Development Setup</h2>
                        <div className="space-y-3">
                            <div className="rounded-lg border border-gray-200/80 bg-gray-50/50 p-4">
                                <p className="text-xs font-medium text-gray-700 mb-2">1. Clone & install dependencies</p>
                                <div className="rounded bg-gray-900 p-3 font-mono text-xs text-gray-200">
                                    <pre>{`git clone <repository-url>
cd interlace-crm
composer install
npm install`}</pre>
                                </div>
                            </div>
                            <div className="rounded-lg border border-gray-200/80 bg-gray-50/50 p-4">
                                <p className="text-xs font-medium text-gray-700 mb-2">2. Environment & database</p>
                                <div className="rounded bg-gray-900 p-3 font-mono text-xs text-gray-200">
                                    <pre>{`cp .env.example .env
php artisan key:generate
php artisan migrate --seed`}</pre>
                                </div>
                            </div>
                            <div className="rounded-lg border border-gray-200/80 bg-gray-50/50 p-4">
                                <p className="text-xs font-medium text-gray-700 mb-2">3. Run the dev servers (two terminals)</p>
                                <div className="rounded bg-gray-900 p-3 font-mono text-xs text-gray-200">
                                    <pre>{`php artisan serve    # Terminal 1 → http://localhost:8000
npm run dev          # Terminal 2 → Vite HMR`}</pre>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Config Files */}
                    <section id="config-files">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Key Configuration Files</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">File</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {configFiles.map((f, i) => (
                                        <tr key={f.file} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2">
                                                <code className="text-xs font-medium text-[#6363AE]">{f.file}</code>
                                            </td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{f.purpose}</td>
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
