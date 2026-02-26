import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'process', label: 'QA Process Flow' },
    { id: 'checklist', label: 'Testing Checklist' },
    { id: 'bug-report', label: 'Bug Report Format' },
    { id: 'sign-off', label: 'Sign-Off & Rejection' },
    { id: 'environments', label: 'Environments' },
];

export default function QAGuidelineDoc() {
    return (
        <>
            <Head title="QA Guideline | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">QA Guideline</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Quality Assurance happens at multiple stages. Every feature must pass both developer testing
                            and QA review before it reaches production.
                        </p>
                    </div>

                    {/* QA Process Flow */}
                    <section id="process">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">QA Process Flow</h2>
                        <div className="mb-4 rounded-lg border border-gray-200/80 p-5 bg-gray-50/50">
                            <div className="flex items-center justify-center gap-2 flex-wrap text-xs text-gray-600">
                                <span className="rounded bg-blue-100 px-2 py-1 text-blue-700 font-semibold">1. Developer Testing</span>
                                <span className="text-gray-400">→</span>
                                <span className="rounded bg-violet-100 px-2 py-1 text-violet-700 font-semibold">2. PR Review</span>
                                <span className="text-gray-400">→</span>
                                <span className="rounded bg-amber-100 px-2 py-1 text-amber-700 font-semibold">3. Deploy to Dev</span>
                                <span className="text-gray-400">→</span>
                                <span className="rounded bg-orange-100 px-2 py-1 text-orange-700 font-semibold">4. QA Testing</span>
                                <span className="text-gray-400">→</span>
                                <span className="rounded bg-green-100 px-2 py-1 text-green-700 font-semibold">5. Sign-Off</span>
                                <span className="text-gray-400">→</span>
                                <span className="rounded bg-gray-200 px-2 py-1 text-gray-700 font-semibold">🚀 Main</span>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Stage</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Owner</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { stage: '1. Developer Testing', owner: 'Developer', actions: 'Unit tests, manual testing locally, self-review the diff' },
                                        { stage: '2. PR Review', owner: 'Reviewer', actions: 'Code review, check patterns, verify logic and edge cases' },
                                        { stage: '3. Deploy to Dev', owner: 'Automated', actions: 'Merge to dev → deploys to staging environment automatically' },
                                        { stage: '4. QA Testing', owner: 'QA / Team Lead', actions: 'End-to-end testing on staging, cross-browser, regression' },
                                        { stage: '5. Sign-Off', owner: 'QA / Team Lead', actions: 'Approve or reject with bug reports' },
                                    ].map((r, i) => (
                                        <tr key={r.stage} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{r.stage}</td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{r.owner}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{r.actions}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Testing Checklist */}
                    <section id="checklist">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Testing Checklist</h2>
                        <p className="mb-3 text-sm text-gray-600">Use this checklist when performing QA on new features or fixes:</p>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Area</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">What to Test</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { area: 'Functionality', test: 'Does the feature work as described in the PR? Test all success and error paths.' },
                                        { area: 'Validation', test: 'Submit empty forms, invalid data, special characters, and edge-case values.' },
                                        { area: 'Permissions', test: 'Verify role-based access — admin vs staff vs restricted users.' },
                                        { area: 'Responsive', test: 'Check mobile, tablet, and desktop layouts. Verify modals and dropdowns.' },
                                        { area: 'Cross-Browser', test: 'Test on Chrome, Firefox, and Safari at minimum.' },
                                        { area: 'Data Integrity', test: 'Verify database records are created/updated/deleted correctly.' },
                                        { area: 'Performance', test: 'Check page load times, pagination, and large datasets.' },
                                        { area: 'Notifications', test: 'Success and error toasts appear correctly for all actions.' },
                                        { area: 'Regression', test: 'Verify existing features still work. Check related modules.' },
                                    ].map((r, i) => (
                                        <tr key={r.area} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{r.area}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{r.test}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Bug Report Format */}
                    <section id="bug-report">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Bug Report Format</h2>
                        <p className="mb-3 text-sm text-gray-600">When reporting bugs found during QA, use this format:</p>
                        <div className="mb-4 rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`## Bug Report

**Summary:** [One-line description]
**Severity:** Critical / High / Medium / Low
**Environment:** dev / staging / production
**Steps to Reproduce:**
1. Go to /clients
2. Click "Add Client"
3. Submit form with empty required fields
4. Observe: no validation error shown

**Expected:** Validation errors should appear for required fields
**Actual:** Form submits with no feedback
**Screenshots:** [Attach]
**Browser:** Chrome 125 / Windows 11`}</pre>
                        </div>

                        <h3 className="mb-2 text-sm font-medium text-gray-700">Severity Levels</h3>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Level</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Definition</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Response Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { level: 'Critical', def: 'App crashes, data loss, login broken', time: 'Immediate — blocks release', color: 'text-red-600' },
                                        { level: 'High', def: 'Major feature broken, no workaround', time: 'Same day', color: 'text-orange-600' },
                                        { level: 'Medium', def: 'Feature partially broken, workaround exists', time: 'Within 2 days', color: 'text-amber-600' },
                                        { level: 'Low', def: 'Minor visual issue, typo, nice-to-have', time: 'Next sprint', color: 'text-gray-500' },
                                    ].map((r, i) => (
                                        <tr key={r.level} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className={`px-4 py-2 text-xs font-semibold ${r.color}`}>{r.level}</td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{r.def}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{r.time}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Sign-Off & Rejection */}
                    <section id="sign-off">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Sign-Off & Rejection</h2>

                        <div className="grid gap-3 sm:grid-cols-2 mb-4">
                            <div className="rounded-lg border border-green-200/60 bg-green-50/50 p-4">
                                <p className="text-xs font-semibold text-green-700 mb-2">✅ QA Approved</p>
                                <ul className="space-y-1.5 text-xs text-green-600">
                                    <li>• All test areas pass</li>
                                    <li>• No blocking or high-severity bugs</li>
                                    <li>• PR is approved by reviewer</li>
                                    <li>• Ready to merge into <code>main</code></li>
                                </ul>
                            </div>
                            <div className="rounded-lg border border-red-200/60 bg-red-50/50 p-4">
                                <p className="text-xs font-semibold text-red-700 mb-2">❌ QA Rejected</p>
                                <ul className="space-y-1.5 text-xs text-red-600">
                                    <li>• Bug reports are logged</li>
                                    <li>• Developer fixes in the same branch</li>
                                    <li>• Re-deployed to dev for re-testing</li>
                                    <li>• Cycle repeats until approved</li>
                                </ul>
                            </div>
                        </div>

                        <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                            <p className="text-xs text-amber-700">
                                ⚠️ <strong>Important:</strong> No feature goes to production without QA sign-off.
                                Even "small" changes can have unexpected side effects across modules.
                            </p>
                        </div>
                    </section>

                    {/* Environments */}
                    <section id="environments">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Environments</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Environment</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Branch</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Purpose</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Who Tests</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { env: 'Local', branch: 'feature/*', purpose: 'Developer testing during development', who: 'Developer' },
                                        { env: 'Dev / Staging', branch: 'dev', purpose: 'Integration testing, QA verification', who: 'QA / Team Lead' },
                                        { env: 'Production', branch: 'main', purpose: 'Live application — end users', who: 'Monitoring / Alerts' },
                                    ].map((r, i) => (
                                        <tr key={r.env} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{r.env}</td>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{r.branch}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{r.purpose}</td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{r.who}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-3 rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">
                                💡 <strong>Tip:</strong> Always test on the <strong>dev/staging</strong> environment before sign-off.
                                Local testing alone may miss issues caused by environment differences (database, config, etc.).
                            </p>
                        </div>
                    </section>
                </div>
            </DocLayout>
        </>
    );
}
