import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'requirements', label: 'PR Requirements' },
    { id: 'title-prefixes', label: 'Title Prefixes' },
    { id: 'description', label: 'PR Description Template' },
    { id: 'review-checklist', label: 'Review Checklist' },
    { id: 'best-practices', label: 'Best Practices' },
];

export default function PRGuidelineDoc() {
    return (
        <>
            <Head title="PR Guideline | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">PR Guideline</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Every code change requires a Pull Request. PRs are the primary mechanism for code review,
                            knowledge sharing, and quality assurance.
                        </p>
                    </div>

                    {/* PR Requirements */}
                    <section id="requirements">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">PR Requirements</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Requirement</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { req: 'Target Branch', detail: 'Always target dev (never main directly)' },
                                        { req: 'Title Format', detail: '[Type] Short description — e.g. [Feature] Client bulk import' },
                                        { req: 'Description', detail: 'What changed, why, and how to test it' },
                                        { req: 'Screenshots / Video', detail: 'Required for UI changes — before & after' },
                                        { req: 'Self-Review', detail: 'Review your own diff before requesting review' },
                                        { req: 'Linked Issues', detail: 'Reference related issues or tickets if applicable' },
                                        { req: 'No Conflicts', detail: 'Rebase or merge dev into your branch before submitting' },
                                    ].map((r, i) => (
                                        <tr key={r.req} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2 text-xs font-medium text-gray-700">{r.req}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{r.detail}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Title Prefixes */}
                    <section id="title-prefixes">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Title Prefixes</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            PR titles follow the format: <code className="text-[#6363AE]">[Prefix] Short descriptive title</code>
                        </p>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Prefix</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">When to Use</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Example</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { prefix: '[Feature]', when: 'New functionality', example: '[Feature] Add visa tracking module' },
                                        { prefix: '[Fix]', when: 'Bug fixes', example: '[Fix] Date parsing returns invalid on Safari' },
                                        { prefix: '[Refactor]', when: 'Code restructuring', example: '[Refactor] Extract workflow logic to service' },
                                        { prefix: '[Style]', when: 'UI / CSS only changes', example: '[Style] Update sidebar active state color' },
                                        { prefix: '[Docs]', when: 'Documentation updates', example: '[Docs] Add tooltip component guide' },
                                        { prefix: '[Chore]', when: 'Config, deps, tooling', example: '[Chore] Upgrade Tailwind CSS to v4' },
                                        { prefix: '[Hotfix]', when: 'Production emergency', example: '[Hotfix] Fix login crash on empty session' },
                                    ].map((r, i) => (
                                        <tr key={r.prefix} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-semibold text-[#6363AE]">{r.prefix}</code></td>
                                            <td className="px-4 py-2 text-xs text-gray-600">{r.when}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500 italic">{r.example}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* PR Description Template */}
                    <section id="description">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">PR Description Template</h2>
                        <p className="mb-3 text-sm text-gray-600">Use this template when creating Pull Requests:</p>
                        <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`## What changed?
- Added /api/clients/bulk-import endpoint
- Created BulkImportService with CSV parsing
- Added validation for required fields

## Why?
Consultants need to import 500+ leads at a time from CSV exports.
Manual entry is not scalable.

## How to test?
1. Go to Clients > Import
2. Upload sample CSV (attached)
3. Verify clients appear in the list
4. Try uploading invalid CSV — expect error messages

## Screenshots
[Before & after screenshots for UI changes]

## Related Issues
Closes #142`}</pre>
                        </div>
                    </section>

                    {/* Review Checklist */}
                    <section id="review-checklist">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Review Checklist</h2>
                        <p className="mb-3 text-sm text-gray-600">Reviewers should verify the following before approving:</p>
                        <div className="rounded-lg border border-gray-200/80 p-4">
                            <ul className="space-y-2">
                                {[
                                    'Code follows existing patterns and conventions in the codebase.',
                                    'No console.log, debugger, or TODO left in production code.',
                                    'New components use existing UI primitives from components/ui/.',
                                    'Database migrations are reversible (has down() method).',
                                    'API changes are backward-compatible or versioned.',
                                    'TypeScript types are properly defined — no any types.',
                                    'Responsive design is verified on mobile and desktop.',
                                    'Error states and edge cases are handled gracefully.',
                                    'No hardcoded strings — use constants or config values.',
                                    'File sizes are reasonable — no unnecessary bundles.',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2 text-xs text-gray-600">
                                        <span className="mt-0.5 text-gray-400">☐</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* Best Practices */}
                    <section id="best-practices">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Best Practices</h2>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-green-200/60 bg-green-50/50 p-3">
                                <p className="text-xs font-semibold text-green-700 mb-1.5">✅ Do</p>
                                <ul className="space-y-1.5 text-xs text-green-600">
                                    <li>• Keep PRs small and focused (5–10 files max)</li>
                                    <li>• Write clear commit messages</li>
                                    <li>• Add inline comments for complex logic</li>
                                    <li>• Respond to review comments promptly</li>
                                    <li>• Self-review your diff before requesting</li>
                                </ul>
                            </div>
                            <div className="rounded-lg border border-red-200/60 bg-red-50/50 p-3">
                                <p className="text-xs font-semibold text-red-700 mb-1.5">❌ Don't</p>
                                <ul className="space-y-1.5 text-xs text-red-600">
                                    <li>• Don't mix unrelated changes in one PR</li>
                                    <li>• Don't merge your own PR without approval</li>
                                    <li>• Don't leave PRs open for more than 3 days</li>
                                    <li>• Don't skip the description template</li>
                                    <li>• Don't resolve conversations without addressing them</li>
                                </ul>
                            </div>
                        </div>

                        <div className="mt-4 rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">
                                💡 <strong>Tip:</strong> If your feature is large, break it into multiple PRs.
                                Smaller PRs get reviewed faster, have fewer merge conflicts, and are easier to rollback.
                            </p>
                        </div>
                    </section>
                </div>
            </DocLayout>
        </>
    );
}
