import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'primary', label: 'Primary Colors' },
    { id: 'greys', label: 'Grey Scale' },
    { id: 'semantic', label: 'Semantic Colors' },
    { id: 'accents', label: 'Accent Colors' },
    { id: 'typography', label: 'Typography' },
    { id: 'spacing', label: 'Spacing' },
    { id: 'borders', label: 'Strokes & Borders' },
    { id: 'surfaces', label: 'Surface Colors' },
    { id: 'shadows', label: 'Shadows' },
    { id: 'radius', label: 'Border Radius' },
];

function Swatch({ hex, name }: { hex: string; name: string }) {
    return (
        <div className="flex items-center gap-2">
            <div className="h-6 w-6 shrink-0 rounded border border-gray-200" style={{ backgroundColor: hex }} />
            <div>
                <p className="text-xs font-medium text-gray-700">{name}</p>
                <p className="font-mono text-[10px] text-gray-400">{hex}</p>
            </div>
        </div>
    );
}

function ColorRow({ name, varName, hex, usage }: { name: string; varName: string; hex: string; usage?: string }) {
    return (
        <tr className="border-b border-gray-100 last:border-0">
            <td className="px-4 py-2"><div className="h-6 w-6 rounded border border-gray-200" style={{ backgroundColor: hex }} /></td>
            <td className="px-4 py-2 text-xs text-gray-700">{name}</td>
            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{varName}</code></td>
            <td className="px-4 py-2 font-mono text-xs text-gray-500">{hex}</td>
            {usage && <td className="px-4 py-2 text-xs text-gray-400">{usage}</td>}
        </tr>
    );
}

export default function StyleGuideDoc() {
    return (
        <>
            <Head title="Style Guide | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Style & Design Guidelines</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Color palette, typography, spacing, shadows, and design tokens defined in <code className="text-[#6363AE]">resources/css/app.css</code>.
                        </p>
                    </div>

                    {/* Primary */}
                    <section id="primary">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Primary Brand Colors</h2>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 w-12">Swatch</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Name</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Variable</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Hex</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Usage</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <ColorRow name="Primary Normal" varName="--crm-primary-normal" hex="#6363AE" usage="Buttons, links, active" />
                                    <ColorRow name="Primary Dark Hover" varName="--crm-primary-dark-hover" hex="#5555B6" usage="Hover for primary" />
                                    <ColorRow name="Blue Normal" varName="--crm-blue-normal" hex="#1570EF" usage="Info highlights" />
                                    <ColorRow name="Blue Dark Hover" varName="--crm-blue-dark-hover" hex="#0E66E2" usage="Hover for blue" />
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Greys */}
                    <section id="greys">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Grey Scale</h2>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {[
                                { name: 'H1 (Headings)', hex: '#101828' },
                                { name: 'H2 (Menu/CTAs)', hex: '#344054' },
                                { name: 'H3 (Subtext)', hex: '#475467' },
                                { name: 'H4', hex: '#606078' },
                                { name: 'H5', hex: '#999DA7' },
                                { name: 'Muted Text', hex: '#979797' },
                                { name: 'Muted Buttons', hex: '#EAEAEA' },
                                { name: 'Backdrop', hex: '#F6F6F6' },
                                { name: 'Input BG', hex: '#FBFBFB' },
                            ].map((c) => <Swatch key={c.name} {...c} />)}
                        </div>
                    </section>

                    {/* Semantic */}
                    <section id="semantic">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Semantic Colors</h2>

                        <h3 className="mb-2 text-sm font-medium text-green-700">✅ Success</h3>
                        <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                            {[
                                { name: '25', hex: '#ECFDF3' }, { name: '100', hex: '#ABEFC6' }, { name: '200', hex: '#47CD89' }, { name: '400', hex: '#17B26A' },
                                { name: '500', hex: '#079455' }, { name: '600', hex: '#067647' }, { name: '800', hex: '#074D31' }, { name: 'Status', hex: '#12B76A' },
                            ].map((c) => <Swatch key={c.name} name={`S-${c.name}`} hex={c.hex} />)}
                        </div>

                        <h3 className="mb-2 text-sm font-medium text-red-700">❌ Danger</h3>
                        <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                            {[
                                { name: 'Hover', hex: '#DE321A' }, { name: '25', hex: '#FFDAD5' }, { name: '300', hex: '#FF644F' }, { name: '400', hex: '#FF452C' },
                                { name: '500', hex: '#D43A25' }, { name: '600', hex: '#AA2E1D' },
                            ].map((c) => <Swatch key={c.name} name={`D-${c.name}`} hex={c.hex} />)}
                        </div>

                        <h3 className="mb-2 text-sm font-medium text-amber-700">⚠️ Warning</h3>
                        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                            {[
                                { name: '25', hex: '#FDE9CE' }, { name: '100', hex: '#FBC784' }, { name: '300', hex: '#F8A232' },
                                { name: '400', hex: '#F79009' }, { name: '500', hex: '#CE7808' }, { name: '700', hex: '#311D02' },
                            ].map((c) => <Swatch key={c.name} name={`W-${c.name}`} hex={c.hex} />)}
                        </div>
                    </section>

                    {/* Accents */}
                    <section id="accents">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Accent & Feature Colors</h2>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {[
                                { name: 'Orange', hex: '#FFA43A' }, { name: 'Sky', hex: '#48C1F3' }, { name: 'Green', hex: '#4AC86E' },
                                { name: 'Yellow', hex: '#E6DA3D' }, { name: 'Purple', hex: '#D875DA' }, { name: 'Morning Light', hex: '#FFEAF0' },
                                { name: 'Highlight', hex: '#FFE247' },
                            ].map((c) => <Swatch key={c.name} {...c} />)}
                        </div>
                    </section>

                    {/* Typography */}
                    <section id="typography">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Typography</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Font: <strong>Instrument Sans</strong>. Base: <code className="text-[#6363AE]">12px</code>.
                        </p>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Token</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Size</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Usage</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Preview</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { token: '4xl', size: '24.33px', usage: 'Page titles' },
                                        { token: '3xl', size: '21.62px', usage: 'Section headers' },
                                        { token: '2xl', size: '19.22px', usage: 'Sub-sections' },
                                        { token: 'xl', size: '17.09px', usage: 'Card titles' },
                                        { token: 'lg', size: '15.19px', usage: 'Emphasized body' },
                                        { token: 'md', size: '13.5px', usage: 'Label headings' },
                                        { token: 'base', size: '12px', usage: 'Body text' },
                                        { token: 'sm', size: '10.67px', usage: 'Captions' },
                                        { token: 'xs', size: '9.48px', usage: 'Badges' },
                                    ].map((t, i) => (
                                        <tr key={t.token} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">text-{t.token}</code></td>
                                            <td className="px-4 py-2 text-xs font-mono text-gray-500">{t.size}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{t.usage}</td>
                                            <td className="px-4 py-2"><span style={{ fontSize: t.size }} className="text-gray-700">Interlace</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Spacing */}
                    <section id="spacing">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Spacing System</h2>
                        <p className="mb-3 text-sm text-gray-600">
                            Base unit: <code className="text-[#6363AE]">3px</code> (compact design).
                        </p>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Token</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Value</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Visual</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { token: 'p-1', val: '3px' },
                                        { token: 'p-2', val: '6px' },
                                        { token: 'p-3', val: '9px' },
                                        { token: 'p-4', val: '12px' },
                                        { token: 'p-6', val: '18px' },
                                        { token: 'p-8', val: '24px' },
                                    ].map((s, i) => (
                                        <tr key={s.token} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{s.token}</code></td>
                                            <td className="px-4 py-2 text-xs font-mono text-gray-500">{s.val}</td>
                                            <td className="px-4 py-2">
                                                <div className="h-3 rounded bg-[#6363AE]/20" style={{ width: s.val }} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Borders */}
                    <section id="borders">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Strokes & Borders</h2>
                        <div className="space-y-2">
                            {[
                                { name: 'Stroke Hard', hex: '#D0D5DD', desc: 'Borders, dividers' },
                                { name: 'Stroke Light', hex: '#EAECF0', desc: 'Subtle borders' },
                                { name: 'Grey Stroke', hex: '#E8E8E8', desc: 'Table borders' },
                            ].map((c) => (
                                <div key={c.name} className="flex items-center gap-3 rounded-lg border border-gray-200/80 p-3">
                                    <div className="h-6 w-6 shrink-0 rounded border border-gray-200" style={{ backgroundColor: c.hex }} />
                                    <div>
                                        <p className="text-xs font-medium text-gray-700">{c.name}</p>
                                        <p className="font-mono text-[10px] text-gray-400">{c.hex} — {c.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Surfaces */}
                    <section id="surfaces">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Surface Colors</h2>
                        <div className="space-y-2">
                            {[
                                { name: 'Main Fill', hex: '#EDEDF3', desc: 'App background' },
                                { name: 'Table Hover', hex: '#F2F4F7', desc: 'Row hover' },
                                { name: 'Selected Table', hex: '#F9FAFB', desc: 'Selected row' },
                                { name: 'Dropdown Focus', hex: '#F4EBFF', desc: 'Focused option' },
                                { name: 'Placeholder', hex: '#FBFBFB', desc: 'Placeholder bg' },
                            ].map((c) => (
                                <div key={c.name} className="flex items-center gap-3 rounded-lg border border-gray-200/80 p-3">
                                    <div className="h-6 w-6 shrink-0 rounded border border-gray-200" style={{ backgroundColor: c.hex }} />
                                    <div>
                                        <p className="text-xs font-medium text-gray-700">{c.name}</p>
                                        <p className="font-mono text-[10px] text-gray-400">{c.hex} — {c.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Shadows */}
                    <section id="shadows">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Shadows</h2>
                        <div className="space-y-3">
                            {[
                                { name: 'shadow-sm', css: '0 1px 2px 0 rgb(0 0 0 / 0.03)' },
                                { name: 'shadow', css: '0 1px 3px 0 rgb(0 0 0 / 0.05)' },
                                { name: 'shadow-md', css: '0 4px 6px -1px rgb(0 0 0 / 0.07)' },
                                { name: 'shadow-lg', css: '0 10px 15px -3px rgb(0 0 0 / 0.08)' },
                            ].map((s) => (
                                <div key={s.name} className="flex items-center gap-4">
                                    <code className="w-24 shrink-0 text-xs text-[#6363AE]">{s.name}</code>
                                    <div className="h-10 flex-1 rounded-lg border border-gray-100 bg-white" style={{ boxShadow: s.css }} />
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Radius */}
                    <section id="radius">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Border Radius</h2>
                        <p className="mb-3 text-sm text-gray-600">Base: <code className="text-[#6363AE]">0.5rem</code></p>
                        <div className="overflow-hidden rounded-lg border border-gray-200/80">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/80">
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Token</th>
                                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { token: 'radius-lg', val: '0.5rem (8px)' },
                                        { token: 'radius-md', val: '0.375rem (6px)' },
                                        { token: 'radius-sm', val: '0.25rem (4px)' },
                                        { token: 'radius-xs', val: '0.125rem (2px)' },
                                    ].map((r, i) => (
                                        <tr key={r.token} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                            <td className="px-4 py-2"><code className="text-xs text-[#6363AE]">{r.token}</code></td>
                                            <td className="px-4 py-2 text-xs font-mono text-gray-500">{r.val}</td>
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
