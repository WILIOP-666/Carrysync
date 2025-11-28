import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import workflowRoutes from '@/routes/workflows';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Info } from 'lucide-react';
import React from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Workflow',
        href: workflowRoutes.index().url,
    },
];

interface Workflow {
    workflow_id: number;
    workflow_name: string;
    is_active: boolean; // Changed from isActive to match backend
}

interface IndexProps {
    workflows: Workflow[];
}

// Reusable Components
const WorkflowItem: React.FC<{ workflow: Workflow }> = ({ workflow }) => {
    const handleToggleStatus = () => {
        router.patch(
            `/workflows/${workflow.workflow_id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    // Optional: show success message
                },
            }
        );
    };

    return (
        <div className="inline-flex items-center justify-between gap-6 self-stretch border-b border-gray-200 bg-white px-6 py-4">
            <div className="flex flex-1 items-start justify-start gap-2.5">
                <div className="flex items-center justify-start gap-3">
                    <Link
                        href={workflowRoutes.edit({ workflow: workflow.workflow_id }).url}
                        className="flex items-center justify-center rounded-md bg-white shadow-sm outline outline-[0.5px] outline-gray-300 hover:bg-gray-50"
                    >
                        <div className="p-1.5">
                            <img
                                src="../Assets/img/Edit.svg"
                                alt="edit"
                                className="h-4 w-4"
                            />
                        </div>
                    </Link>

                    <div className="text-sm leading-5 font-medium text-gray-900">
                        {workflow.workflow_name}
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-start gap-2">
                <Switch 
                    checked={workflow.is_active} 
                    onCheckedChange={handleToggleStatus}
                />
                <div className="text-xs leading-4 font-normal text-slate-600">
                    {workflow.is_active ? 'Active' : 'Inactive'}
                </div>
                <Info className="h-4 w-4 text-neutral-400" />
            </div>
        </div>
    );
};

export default function Index({ workflows }: IndexProps) {
    const [filter, setFilter] = React.useState<'all' | 'active' | 'inactive'>('all');

    // Filter workflows based on selected filter
    const filteredWorkflows = React.useMemo(() => {
        if (filter === 'active') {
            return workflows.filter(w => w.is_active);
        }
        if (filter === 'inactive') {
            return workflows.filter(w => !w.is_active);
        }
        return workflows;
    }, [workflows, filter]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Workflow" />

            {/* Header Section with Breadcrumb & Search */}
            <div className="inline-flex w-[1192px] flex-col items-start justify-start gap-3 overflow-hidden rounded-tl rounded-bl bg-white px-6 py-3.5 shadow-[0px_5px_15px_0px_rgba(0,0,0,0.04)]">
                <div className="inline-flex items-center justify-between self-stretch">
                    <div className="flex flex-1 items-center justify-start gap-2">
                        <div className="flex h-6 items-center justify-center gap-2.5">
                            <div className="flex items-center justify-start gap-2">
                                <img
                                    src="../Assets/img/Settings.svg"
                                    alt="setting"
                                />
                                <div className="text-base leading-6 font-normal text-neutral-400">
                                    Settings
                                </div>
                            </div>
                            <img
                                src="../Assets/img/chevron-right.svg"
                                alt="chevron-right"
                            />
                            <div className="text-base leading-6 font-medium text-slate-700">
                                Workflows
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center justify-end gap-6">
                        <div className="inline-flex flex-col items-start justify-start gap-1.5">
                            <div className="flex flex-col items-start justify-start gap-1.5">
                                <div className="relative inline-flex items-center gap-1.5 rounded-md bg-neutral-50 px-2 py-1.5 shadow outline outline-[0.5px] outline-gray-300">
                                    <img
                                        src="../Assets/img/search-normal.svg"
                                        className="h-3 w-3"
                                    />
                                    <Input
                                        placeholder="Search"
                                        className="w-48 border-0 bg-transparent p-0 text-xs text-gray-500 focus-visible:ring-0"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div className="inline-flex items-start justify-start overflow-hidden rounded-lg shadow-[0px_-2px_5px_0px_rgba(0,0,0,0.01)] outline outline-1 outline-offset-[-1px] outline-gray-200">
                    <Tabs defaultValue="workflow" value="workflow">
                        <TabsList>
                            <TabsTrigger
                                value="workflow"
                                className="text-xs data-[state=active]:bg-white"
                            >
                                Workflow
                            </TabsTrigger>
                            <TabsTrigger
                                value="document_type"
                                className="text-xs data-[state=active]:bg-white"
                                onClick={() => {
                                    // TODO: Navigate to document type page when ready
                                    // router.visit('/document-types')
                                    alert('Document Type page coming soon!');
                                }}
                            >
                                Document Type
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            {/* Page Title */}
            <div className="inline-flex w-[1192px] items-center justify-start gap-[646px] bg-gray-100 px-6 py-4">
                <div className="inline-flex flex-col items-start justify-start gap-px">
                    <div className="text-base leading-6 font-semibold text-slate-500">
                        Workflows & Documents
                    </div>
                    <div className="text-xs leading-4 font-normal text-slate-600">
                        Manage your workflows & its related documents checklist
                        here.
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="inline-flex h-[814px] w-[1192px] flex-wrap content-start items-start justify-start gap-6 rounded-tl bg-white pb-6">
                {/* Action Bar */}
                <div className="flex h-16 w-[1192px] items-center justify-between border-b border-gray-300 px-6 py-2.5">
                    <Link href={workflowRoutes.create().url}>
                        <Button className="flex h-9 items-center justify-start gap-2 bg-slate-500 px-3.5 py-2 hover:bg-slate-600">
                            <img src="../Assets/img/plus.svg" />
                            <span className="text-xs leading-4 font-medium">
                                Add
                            </span>
                        </Button>
                    </Link>

                    <div className="flex items-center justify-center gap-4">
                        <button
                            onClick={() => setFilter('active')}
                            className={`flex items-center justify-center gap-2.5 border-b-2 py-2 transition-colors ${
                                filter === 'active'
                                    ? 'border-emerald-600'
                                    : 'border-transparent hover:border-gray-300'
                            }`}
                        >
                            <div className={`text-xs leading-4 ${
                                filter === 'active' ? 'font-medium' : 'font-normal'
                            } text-slate-700`}>
                                Active
                            </div>
                        </button>
                        <button
                            onClick={() => setFilter('inactive')}
                            className={`flex items-center justify-center gap-2.5 border-b-2 py-2 transition-colors ${
                                filter === 'inactive'
                                    ? 'border-emerald-600'
                                    : 'border-transparent hover:border-gray-300'
                            }`}
                        >
                            <div className={`text-xs leading-4 ${
                                filter === 'inactive' ? 'font-medium' : 'font-normal'
                            } text-slate-700`}>
                                Inactive
                            </div>
                        </button>
                        <button
                            onClick={() => setFilter('all')}
                            className={`flex items-center justify-center gap-2.5 border-b-2 py-2 transition-colors ${
                                filter === 'all'
                                    ? 'border-emerald-600'
                                    : 'border-transparent hover:border-gray-300'
                            }`}
                        >
                            <div className={`text-xs leading-4 ${
                                filter === 'all' ? 'font-medium' : 'font-normal'
                            } text-slate-700`}>
                                All
                            </div>
                        </button>
                    </div>
                </div>

                {/* Workflow List */}
                <div className="inline-flex flex-1 flex-col items-start justify-start gap-4 overflow-hidden px-6">
                    <div className="flex flex-col items-start justify-start self-stretch overflow-hidden rounded-lg outline outline-1 outline-offset-[-1px] outline-gray-200">
                        <div className="inline-flex items-start justify-start self-stretch">
                            <div className="inline-flex flex-1 flex-col items-start justify-start overflow-hidden border-r border-gray-200">
                                {filteredWorkflows.length > 0 ? (
                                    filteredWorkflows.map((workflow) => (
                                        <WorkflowItem
                                            key={workflow.workflow_id}
                                            workflow={workflow}
                                        />
                                    ))
                                ) : (
                                    <div className="p-4 text-sm text-gray-500">
                                        No workflows found.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}