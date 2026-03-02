import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'branches', label: 'Branch Overview' },
    { id: 'naming', label: 'Naming Convention' },
    { id: 'flow', label: 'Branch Flow' },
    { id: 'rules', label: 'Rules & Restrictions' },
];

export default function BranchGuidelineDoc() {
    return (
        <>
            <Head title="Branch Guideline | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Branch Guideline</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Git branching strategy for the Interlace CRM project. Every developer must follow these
                            rules to keep deployments safe and code organized.
                        </p>
                    </div>

                    {/* Branch Overview */}
                    <section id="branches">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Branch Overview</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Branch</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Environment</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Access</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="bg-white">
                                        <td className="px-4 py-2"><code className="rounded bg-red-50 px-1.5 py-0.5 text-xs font-semibold text-red-600">main</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-600">Production</td>
                                        <td className="px-4 py-2"><span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">🔒 Restricted</span></td>
                                        <td className="px-4 py-2 text-xs text-gray-500">Live application. Only accepts merges from <code className="text-[#6363AE]">dev</code> after QA sign-off.</td>
                                    </tr>
                                    <tr className="bg-gray-50/30">
                                        <td className="px-4 py-2"><code className="rounded bg-amber-50 px-1.5 py-0.5 text-xs font-semibold text-amber-600">dev</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-600">Staging & Testing</td>
                                        <td className="px-4 py-2"><span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">⚠️ Protected</span></td>
                                        <td className="px-4 py-2 text-xs text-gray-500">Integration branch. All feature branches merge here first for testing.</td>
                                    </tr>
                                    <tr className="bg-white">
                                        <td className="px-4 py-2"><code className="rounded bg-green-50 px-1.5 py-0.5 text-xs font-semibold text-green-600">feature/*</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-600">Local / Dev</td>
                                        <td className="px-4 py-2"><span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">✅ Open</span></td>
                                        <td className="px-4 py-2 text-xs text-gray-500">Individual feature work. Created from <code className="text-[#6363AE]">dev</code>, merged back via PR.</td>
                                    </tr>
                                    <tr className="bg-gray-50/30">
                                        <td className="px-4 py-2"><code className="rounded bg-blue-50 px-1.5 py-0.5 text-xs font-semibold text-blue-600">bugfix/*</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-600">Local / Dev</td>
                                        <td className="px-4 py-2"><span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">✅ Open</span></td>
                                        <td className="px-4 py-2 text-xs text-gray-500">Bug fixes. Created from <code className="text-[#6363AE]">dev</code>, merged back via PR.</td>
                                    </tr>
                                    <tr className="bg-white">
                                        <td className="px-4 py-2"><code className="rounded bg-violet-50 px-1.5 py-0.5 text-xs font-semibold text-violet-600">hotfix/*</code></td>
                                        <td className="px-4 py-2 text-xs text-gray-600">Local / Main</td>
                                        <td className="px-4 py-2"><span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">⚠️ Protected</span></td>
                                        <td className="px-4 py-2 text-xs text-gray-500">Critical production fixes. Created from <code className="text-[#6363AE]">main</code>, merged to both <code className="text-[#6363AE]">main</code> and <code className="text-[#6363AE]">dev</code>.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Naming Convention */}
                    <section id="naming">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Naming Convention</h2>
                        <p className="mb-3 text-sm text-gray-600">Use lowercase with hyphens. The prefix identifies the branch type:</p>
                        <div className="mb-4 rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`# Feature branch
git checkout dev
git checkout -b feature/client-bulk-import

# Bug fix branch
git checkout dev
git checkout -b bugfix/fix-date-parsing

# Hot fix (production critical)
git checkout main
git checkout -b hotfix/fix-login-crash`}</pre>
                        </div>

                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Pattern</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Example</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Base Branch</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { pattern: 'feature/<description>', example: 'feature/visa-tracking-module', base: 'dev' },
                                        { pattern: 'bugfix/<description>', example: 'bugfix/safari-date-crash', base: 'dev' },
                                        { pattern: 'hotfix/<description>', example: 'hotfix/login-session-expired', base: 'main' },
                                        { pattern: 'chore/<description>', example: 'chore/upgrade-tailwind-v4', base: 'dev' },
                                        { pattern: 'docs/<description>', example: 'docs/add-api-reference', base: 'dev' },
                                    ].map((r, i) => (
                                        <tr key={r.pattern} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{r.pattern}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-500 italic">{r.example}</td>
                                            <td className="px-4 py-2"><code className="text-xs text-gray-600">{r.base}</code></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Branch Flow */}
                    <section id="flow">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Branch Flow</h2>
                        <p className="mb-3 text-sm text-gray-600">All code follows this path to production:</p>

                        <div className="mb-4 rounded-lg border border-gray-200/80 p-5 bg-gray-50/50">
                            <div className="flex items-center justify-center gap-2 flex-wrap text-xs text-gray-600">
                                <code className="rounded bg-green-100 px-2 py-1 text-green-700 font-semibold">feature/*</code>
                                <span className="text-gray-400">→ PR →</span>
                                <code className="rounded bg-amber-100 px-2 py-1 text-amber-700 font-semibold">dev</code>
                                <span className="text-gray-400">→ QA ✓ →</span>
                                <code className="rounded bg-red-100 px-2 py-1 text-red-700 font-semibold">main</code>
                                <span className="text-gray-400">→</span>
                                <span className="rounded bg-gray-200 px-2 py-1 text-gray-700 font-semibold">🚀 Production</span>
                            </div>
                        </div>

                        <h3 className="mb-2 text-sm font-medium text-gray-700">Hotfix Flow (Emergency)</h3>
                        <div className="rounded-lg border border-gray-200/80 p-5 bg-gray-50/50">
                            <div className="flex items-center justify-center gap-2 flex-wrap text-xs text-gray-600">
                                <code className="rounded bg-violet-100 px-2 py-1 text-violet-700 font-semibold">hotfix/*</code>
                                <span className="text-gray-400">→ PR →</span>
                                <code className="rounded bg-red-100 px-2 py-1 text-red-700 font-semibold">main</code>
                                <span className="text-gray-400">+ merge back →</span>
                                <code className="rounded bg-amber-100 px-2 py-1 text-amber-700 font-semibold">dev</code>
                            </div>
                        </div>
                    </section>

                    {/* Rules & Restrictions */}
                    <section id="rules">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Rules & Restrictions</h2>

                        <div className="space-y-3">
                            <div className="rounded-lg border border-red-200/60 bg-red-50/50 p-3">
                                <p className="text-xs text-red-700">
                                    🚫 <strong>Never</strong> push directly to <code>main</code>. All changes must go through
                                    <code> dev</code> first, pass QA, and then be merged via an approved Pull Request.
                                </p>
                            </div>
                            <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                                <p className="text-xs text-amber-700">
                                    ⚠️ <strong>Never</strong> force-push to <code>dev</code> or <code>main</code>. Use
                                    <code> git merge</code> or <code>git rebase</code> locally before pushing.
                                </p>
                            </div>
                            <div className="rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                                <p className="text-xs text-blue-700">
                                    💡 <strong>Always</strong> pull the latest <code>dev</code> before creating a new branch.
                                    Run <code>git pull origin dev</code> to stay in sync.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Rule</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Applies To</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { rule: 'No direct commits — only via PR', applies: 'main, dev' },
                                        { rule: 'Requires at least 1 reviewer approval', applies: 'main, dev' },
                                        { rule: 'Must pass CI checks before merge', applies: 'All branches' },
                                        { rule: 'Delete branch after merge', applies: 'feature/*, bugfix/*, hotfix/*' },
                                        { rule: 'Hotfixes merge to both main AND dev', applies: 'hotfix/*' },
                                    ].map((r, i) => (
                                        <tr key={r.rule} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs text-gray-600">{r.rule}</td>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{r.applies}</code></td>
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
