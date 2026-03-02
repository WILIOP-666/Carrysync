import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';

const toc: TocItem[] = [
    { id: 'inputs', label: 'Inputs & Forms' },
    { id: 'buttons', label: 'Buttons & Actions' },
    { id: 'navigation', label: 'Navigation' },
    { id: 'containers', label: 'Containers & Layout' },
    { id: 'feedback', label: 'Feedback' },
    { id: 'form-helpers', label: 'Form Helpers' },
];

type UiComp = { name: string; file: string; usage: string };

const inputComps: UiComp[] = [
    { name: 'Input', file: 'ui/input.tsx', usage: '<Input placeholder="Name" />' },
    { name: 'Textarea', file: 'ui/textarea.tsx', usage: '<Textarea rows={4} />' },
    { name: 'Select', file: 'ui/select.tsx', usage: '<Select><SelectItem>...</SelectItem></Select>' },
    { name: 'Checkbox', file: 'ui/checkbox.tsx', usage: '<Checkbox checked={v} onCheckedChange={set} />' },
    { name: 'Switch', file: 'ui/switch.tsx', usage: '<Switch checked={v} onCheckedChange={set} />' },
];

const buttonComps: UiComp[] = [
    { name: 'Button', file: 'ui/button.tsx', usage: '<Button variant="default">Save</Button>' },
    { name: 'DropdownMenu', file: 'ui/dropdown-menu.tsx', usage: '<DropdownMenu><DropdownMenuTrigger>...</DropdownMenu>' },
    { name: 'Toggle', file: 'ui/toggle.tsx', usage: '<Toggle pressed={v}>Bold</Toggle>' },
];

const navComps: UiComp[] = [
    { name: 'Tabs', file: 'ui/tabs.tsx', usage: '<Tabs><TabsList><TabsTrigger>...</Tabs>' },
    { name: 'Breadcrumb', file: 'ui/breadcrumb.tsx', usage: '<Breadcrumb><BreadcrumbItem>...</Breadcrumb>' },
    { name: 'Sidebar', file: 'ui/sidebar.tsx', usage: '<Sidebar><SidebarContent>...</Sidebar>' },
    { name: 'Collapsible', file: 'ui/collapsible.tsx', usage: '<Collapsible><CollapsibleContent>...</Collapsible>' },
];

const containerComps: UiComp[] = [
    { name: 'Dialog / Modal', file: 'ui/dialog.tsx', usage: '<Dialog><DialogTrigger>...</Dialog>' },
    { name: 'Sheet', file: 'ui/sheet.tsx', usage: '<Sheet><SheetTrigger>...</Sheet>' },
    { name: 'Card', file: 'ui/card.tsx', usage: '<Card><CardHeader><CardContent>...</Card>' },
    { name: 'Separator', file: 'ui/separator.tsx', usage: '<Separator className="my-4" />' },
    { name: 'Table', file: 'ui/table.tsx', usage: '<Table><TableHeader><TableBody>...</Table>' },
];

const feedbackComps: UiComp[] = [
    { name: 'Badge', file: 'ui/badge.tsx', usage: '<Badge variant="secondary">New</Badge>' },
    { name: 'Tooltip', file: 'ui/tooltip.tsx', usage: '<Tooltip><TooltipTrigger>...</Tooltip>' },
    { name: 'Avatar', file: 'ui/avatar.tsx', usage: '<Avatar><AvatarImage /><AvatarFallback>JD</Avatar>' },
    { name: 'Skeleton', file: 'ui/skeleton.tsx', usage: '<Skeleton className="h-8 w-full" />' },
];

const formHelpers: UiComp[] = [
    { name: 'Label', file: 'ui/label.tsx', usage: '<Label htmlFor="email">Email</Label>' },
    { name: 'InputError', file: 'input-error.tsx', usage: '<InputError message={errors.name} />' },
];

function ComponentTable({ title, id, components }: { title: string; id: string; components: UiComp[] }) {
    return (
        <section id={id}>
            <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">{title}</h2>
            <div className="overflow-hidden rounded-lg border border-gray-200/80">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/80">
                            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Component</th>
                            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">File</th>
                            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Usage</th>
                        </tr>
                    </thead>
                    <tbody>
                        {components.map((c, i) => (
                            <tr key={c.name} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                                <td className="px-4 py-2 text-xs font-medium text-gray-700">{c.name}</td>
                                <td className="px-4 py-2">
                                    <code className="text-xs text-[#6363AE]">{c.file}</code>
                                </td>
                                <td className="px-4 py-2">
                                    <code className="text-xs text-gray-500 break-all">{c.usage}</code>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default function UiLibraryDoc() {
    return (
        <>
            <Head title="UI Library | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">UI Component Library</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Atomic building blocks in <code className="text-[#6363AE]">components/ui/</code>.
                            Based on <a href="https://ui.shadcn.com" target="_blank" className="text-[#6363AE] hover:underline">shadcn/ui</a>, customized for the Interlace CRM design system.
                        </p>
                    </div>

                    <div className="rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                        <p className="text-xs text-blue-700">
                            💡 All components are <strong>unstyled primitives with Tailwind</strong>. They compose together — always prefer these over building from scratch.
                        </p>
                    </div>

                    <ComponentTable title="Inputs & Forms" id="inputs" components={inputComps} />
                    <ComponentTable title="Buttons & Actions" id="buttons" components={buttonComps} />
                    <ComponentTable title="Navigation" id="navigation" components={navComps} />
                    <ComponentTable title="Containers & Layout" id="containers" components={containerComps} />
                    <ComponentTable title="Feedback" id="feedback" components={feedbackComps} />
                    <ComponentTable title="Form Helpers" id="form-helpers" components={formHelpers} />

                    {/* Button Variants */}
                    <section>
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Button Variants</h2>
                        <div className="rounded bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                            <pre>{`// All available button variants
<Button variant="default">Primary action</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Secondary</Button>
<Button variant="secondary">Muted</Button>
<Button variant="ghost">Minimal</Button>
<Button variant="link">Link style</Button>

// Sizes
<Button size="default">Default</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Icon /></Button>`}</pre>
                        </div>
                    </section>
                </div>
            </DocLayout>
        </>
    );
}
