import AppLayout from '@/layouts/app-layout';
import workflows from '@/routes/workflows';
import { Head, useForm } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import WorkflowStages from '@/components/workflow/WorkflowStages';

import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Add new Workflow',
        href: workflows.create().url,
    },
];

type WorkflowStage = {
    id: number;
    workflow_name: string;
    partner_id: number | null;
    order: number;
    is_win_stage: boolean;
};

export default function Create() {
    const { data, setData, post, processing, errors } = useForm<{
        workflow_name: string;
        accessible_to: 'all_offices' | 'selected_offices';
        is_active: boolean;
        stages: WorkflowStage[];
    }>({
        workflow_name: '',
        accessible_to: 'all_offices',
        is_active: false,
        stages: [] as WorkflowStage[],
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(workflows.store().url, { preserveScroll: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add new Workflows" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="mb-4 flex items-center justify-between">
                    <h1 className="text-base font-semibold text-gray-900">
                        Add Workflow & Its Stages
                    </h1>
                </div>

                <div className="overflow-hidden rounded-md border bg-white shadow-sm">
                    <div className="px-6 pt-6 pb-4">
                        <h2 className="mb-2 text-sm font-medium text-gray-400">
                            Disclaimer
                        </h2>
                        <ul className="space-y-1 text-xs font-medium text-amber-600">
                            <li>The Stage cannot be deleted if it already has applicants in it.</li>
                            <li>The Stage cannot be deleted if it is the current stage of any in-progress application.</li>
                            <li>There can be a maximum of 20 Stages in a workflow with at least 2 active Stages.</li>
                        </ul>
                    </div>

                    <div className="border-t"></div>

                    <form onSubmit={submit} className="space-y-6 px-6 py-6">
                        <div className="w-full max-w-md space-y-1.5">
                            <Label htmlFor="workflow_name" className="text-xs font-medium text-slate-600">
                                Workflow Name *
                            </Label>

                            <Input
                                id="workflow_name"
                                value={data.workflow_name}
                                onChange={(e) => setData('workflow_name', e.target.value)}
                                placeholder="Enter a name"
                            />

                            <p className="text-xs text-gray-400">
                                * Make sure to avoid duplicate naming to prevent confusion
                            </p>
                        </div>

                        <div className="w-full max-w-md space-y-1.5">
                            <Label className="text-xs font-medium text-slate-600">
                                Workflow is accessible to *
                            </Label>

                            <Tabs
                                value={data.accessible_to}
                                onValueChange={(value) =>
                                    setData('accessible_to', value as 'all_offices' | 'selected_offices')
                                }
                            >
                                <TabsList className="bg-gray-100 p-1">
                                    <TabsTrigger
                                        value="all_offices"
                                        className="text-xs data-[state=active]:bg-white"
                                    >
                                        All Offices
                                    </TabsTrigger>

                                    <TabsTrigger
                                        value="selected_offices"
                                        className="text-xs data-[state=active]:bg-white"
                                    >
                                        Selected Offices
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>

                            {errors.accessible_to && (
                                <p className="text-xs text-red-500">{errors.accessible_to}</p>
                            )}
                        </div>
                    </form>

                    {/* Workflow Stages */}
                    <WorkflowStages
                        value={data.stages}
                        onChange={(stages) => setData('stages', stages)}
                    />

                    <div className="flex justify-end space-x-3 border-t bg-gray-50 px-6 py-4">
                        <Button variant="ghost" type="reset" disabled={processing}>
                            Cancel
                        </Button>

                        <Button type="submit" disabled={processing} form="workflow-form">
                            Save
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
