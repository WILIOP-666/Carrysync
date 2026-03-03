import {
    closestCenter,
    DndContext,
    DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle2,
    Copy,
    Eye,
    FileText,
    GripVertical,
    Pencil,
    Plus,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import React, { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';

import workflows from '@/routes/workflows';
import { type BreadcrumbItem } from '@/types';

type DocumentChecklist = {
    stages_document_id?: string | number | null;
    document_type_id: string | number | null;
    document_type: string;
    description: string;
    allow_client: boolean;
    mandatory: boolean;
    file?: File | null;
    url?: string | null;
};

type WorkflowStage = {
    workflow_stage_id: string | number;
    stages_name: string;
    is_active: boolean;
    is_win_stage: boolean;
    order: number;
    can_delete: boolean;
    documents?: DocumentChecklist[];
};

type Office = {
    office_branch_id: number;
    office_name: string;
};

type WorkflowData = {
    workflow_id: number;
    workflow_name: string;
    accessible_to: 'all_offices' | 'selected_offices';
    selected_offices: number[];
    stages: WorkflowStage[];
};

type Props = {
    workflow: WorkflowData;
    offices?: Office[];
    documentTypes?: {
        document_type_id: number;
        document_name: string;
    }[];
};

// Sortable Stage Item Component
function SortableStageItem({
    stage,
    index,
    updateStage,
    removeStage,
    onAddDocument,
    onEditDocument,
    removeDocumentFromStage,
}: {
    stage: WorkflowStage;
    index: number;
    updateStage: (
        id: string | number,
        field: keyof WorkflowStage,
        value: any,
    ) => void;
    removeStage: (id: string | number) => void;
    onAddDocument: (stageId: string | number) => void;
    onEditDocument: (stageId: string | number, doc: DocumentChecklist) => void;
    removeDocumentFromStage: (
        stageId: string | number,
        docId: string | number | null,
    ) => void;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: stage.workflow_stage_id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="overflow-hidden rounded-lg border border-gray-200 bg-white"
        >
            {/* Stage Header */}
            <div className="flex items-center gap-3 bg-gray-50 p-4">
                <div
                    {...attributes}
                    {...listeners}
                    className="cursor-grab text-gray-400 active:cursor-grabbing"
                >
                    <GripVertical size={20} />
                </div>

                <div className="flex-1">
                    <Input
                        type="text"
                        value={stage.stages_name}
                        onChange={(e) =>
                            updateStage(
                                stage.workflow_stage_id,
                                'stages_name',
                                e.target.value,
                            )
                        }
                        placeholder="Write Stage name here"
                        className="h-auto border-0 px-0 py-0 text-sm shadow-none focus-visible:ring-0"
                    />
                </div>

                {/* Action Icons */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        className="rounded p-2 text-gray-400 hover:bg-gray-200"
                    >
                        <Copy size={16} />
                    </button>
                    <button
                        type="button"
                        className="rounded p-2 text-gray-400 hover:bg-gray-200"
                    >
                        <Calendar size={16} />
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            stage.can_delete &&
                            removeStage(stage.workflow_stage_id)
                        }
                        className="rounded p-2 text-gray-400 hover:bg-gray-200 disabled:opacity-50"
                        disabled={!stage.can_delete}
                    >
                        <Trash2 size={16} />
                    </button>
                </div>

                {/* Win Stage Button */}
                <button
                    type="button"
                    onClick={() =>
                        updateStage(
                            stage.workflow_stage_id,
                            'is_win_stage',
                            !stage.is_win_stage,
                        )
                    }
                    className="rounded p-2 transition-colors hover:bg-gray-200"
                >
                    <img
                        src={
                            stage.is_win_stage
                                ? '../../Assets/img/trophy-green.svg'
                                : '../../Assets/img/trophy.svg'
                        }
                        alt="Trophy"
                        className="h-5 w-5"
                    />
                </button>
            </div>

            {/* Documents List */}
            {stage.documents && stage.documents.length > 0 && (
                <div className="space-y-2 px-4 py-3">
                    {stage.documents.map((doc, docIndex) => (
                        <div
                            key={doc.stages_document_id ?? `doc-${docIndex}`}
                            className="group flex items-center gap-3"
                        >
                            <CheckCircle2
                                size={18}
                                className="text-indigo-600"
                            />
                            <span className="flex-1 text-sm text-gray-700">
                                {doc.document_type || 'Untitled Document'}
                            </span>
                            <button
                                type="button"
                                onClick={() =>
                                    removeDocumentFromStage(
                                        stage.workflow_stage_id,
                                        doc.stages_document_id ?? null,
                                    )
                                }
                                className="p-1 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-500"
                            >
                                <Trash2 size={16} />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    onEditDocument(stage.workflow_stage_id, doc)
                                }
                                className="p-1 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-blue-500"
                            >
                                <Pencil size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Add Document Button */}
            <div className="border-t px-4 py-3">
                <button
                    type="button"
                    onClick={() => onAddDocument(stage.workflow_stage_id)}
                    className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                    <Plus size={16} />
                    Add New Document Checklist
                </button>
            </div>
        </div>
    );
}

export default function Edit({
    workflow,
    offices = [],
    documentTypes = [],
}: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Edit Workflow',
            href: workflows.edit(workflow.workflow_id).url,
        },
    ];

    const { data, setData, processing, errors } = useForm<{
        workflow_name: string;
        accessible_to: 'all_offices' | 'selected_offices';
        selected_offices: number[];
        stages: WorkflowStage[];
    }>({
        workflow_name: workflow.workflow_name,
        accessible_to: workflow.accessible_to,
        selected_offices: workflow.selected_offices,
        stages: workflow.stages,
    });

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);
    const [currentStageId, setCurrentStageId] = useState<
        string | number | null
    >(null);
    const [editingDocument, setEditingDocument] =
        useState<DocumentChecklist | null>(null);
    const [documentForm, setDocumentForm] = useState({
        stages_document_id: null as number | null,
        document_type_id: null as number | null,
        document_type: '',
        description: '',
        allow_client: false,
        mandatory: false,
        file: null as File | null,
    });
    const [customDocumentType, setCustomDocumentType] = useState('');
    const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);

    // Stage Management
    const addStage = () => {
        const newStage: WorkflowStage = {
            workflow_stage_id: `new-${Date.now()}`,
            stages_name: '',
            is_active: true,
            is_win_stage: false,
            order: data.stages.length,
            can_delete: true,
            documents: [],
        };
        setData('stages', [...data.stages, newStage]);
    };

    const removeStage = (workflow_stage_id: string | number) => {
        setData(
            'stages',
            data.stages.filter(
                (stage) => stage.workflow_stage_id !== workflow_stage_id,
            ),
        );
    };

    const updateStage = (
        workflow_stage_id: string | number,
        field: keyof WorkflowStage,
        value: any,
    ) => {
        setData(
            'stages',
            data.stages.map((stage) =>
                stage.workflow_stage_id === workflow_stage_id
                    ? { ...stage, [field]: value }
                    : stage,
            ),
        );
    };

    // Drag and Drop Handler
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = data.stages.findIndex(
                (stage) => stage.workflow_stage_id === active.id,
            );
            const newIndex = data.stages.findIndex(
                (stage) => stage.workflow_stage_id === over.id,
            );

            const reorderedStages = arrayMove(
                data.stages,
                oldIndex,
                newIndex,
            ).map((stage, index) => ({
                ...stage,
                order: index,
            }));

            setData('stages', reorderedStages);
        }
    };

    // Document Checklist Management
    const openAddDocumentModal = (stageId: string | number) => {
        setCurrentStageId(stageId);
        setEditingDocument(null);
        setDocumentForm({
            stages_document_id: null,
            document_type_id: null,
            document_type: '',
            description: '',
            allow_client: false,
            mandatory: false,
            file: null,
        });
        setCustomDocumentType('');
        // Clean up any existing preview URL
        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl);
            setFilePreviewUrl(null);
        }
        setIsDocumentModalOpen(true);
    };

    const openEditDocumentModal = (
        stageId: string | number,
        doc: DocumentChecklist,
    ) => {
        setCurrentStageId(stageId);
        setEditingDocument(doc);
        setDocumentForm({
            stages_document_id: doc.stages_document_id as number | null,
            document_type_id: doc.document_type_id as number | null,
            document_type: doc.document_type,
            description: doc.description,
            allow_client: doc.allow_client,
            mandatory: doc.mandatory,
            file: null,
        });
        
        // Clean up any existing preview URL
        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl);
        }
        
        // Create preview URL for existing file if present
        if (doc.file instanceof File) {
            const previewUrl = URL.createObjectURL(doc.file);
            setFilePreviewUrl(previewUrl);
        } else {
            setFilePreviewUrl(null);
        }
        
        setIsDocumentModalOpen(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        
        // Clean up previous preview URL to prevent memory leaks
        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl);
        }
        
        // Create new preview URL if file exists
        if (file) {
            const previewUrl = URL.createObjectURL(file);
            setFilePreviewUrl(previewUrl);
        } else {
            setFilePreviewUrl(null);
        }
        
        setDocumentForm({ ...documentForm, file });
    };

    const handleSaveDocument = () => {
        if (!currentStageId) return;

        const finalDocType =
            documentForm.document_type === 'custom'
                ? customDocumentType
                : documentForm.document_type;

        if (!finalDocType.trim()) return;

        // Determine the document_type_id
        const finalDocTypeId =
            documentForm.document_type === 'custom'
                ? null
                : documentForm.document_type_id;

        if (editingDocument) {
            // Update existing document — also carry the new File if one was chosen
            setData(
                'stages',
                data.stages.map((stage) =>
                    stage.workflow_stage_id === currentStageId
                        ? {
                              ...stage,
                              documents: (stage.documents || []).map((doc) =>
                                  doc.stages_document_id ===
                                  editingDocument.stages_document_id
                                      ? {
                                            ...doc,
                                            document_type_id: finalDocTypeId,
                                            document_type: finalDocType,
                                            description:
                                                documentForm.description,
                                            allow_client:
                                                documentForm.allow_client,
                                            mandatory: documentForm.mandatory,
                                            // Carry the new file if one was chosen
                                            file: documentForm.file ?? doc.file,
                                        }
                                      : doc,
                              ),
                          }
                        : stage,
                ),
            );
        } else {
            // Add new document — keep the File reference so it can be sent on submit
            const newDoc: DocumentChecklist = {
                stages_document_id: null,
                document_type_id: finalDocTypeId,
                document_type: finalDocType,
                description: documentForm.description,
                allow_client: documentForm.allow_client,
                mandatory: documentForm.mandatory,
                file: documentForm.file ?? null,
                url: null,
            };

            setData(
                'stages',
                data.stages.map((stage) =>
                    stage.workflow_stage_id === currentStageId
                        ? {
                              ...stage,
                              documents: [...(stage.documents || []), newDoc],
                          }
                        : stage,
                ),
            );
        }

        setIsDocumentModalOpen(false);
    };

    const handleDeleteDocument = () => {
        if (!currentStageId || !editingDocument) return;

        setData(
            'stages',
            data.stages.map((stage) =>
                stage.workflow_stage_id === currentStageId
                    ? {
                          ...stage,
                          documents: (stage.documents || []).filter(
                              (doc) =>
                                  doc.stages_document_id !==
                                  editingDocument.stages_document_id,
                          ),
                      }
                    : stage,
            ),
        );

        setIsDocumentModalOpen(false);
    };

    // Office Selection
    const toggleOffice = (officeId: number) => {
        const selected = data.selected_offices.includes(officeId)
            ? data.selected_offices.filter((id) => id !== officeId)
            : [...data.selected_offices, officeId];
        setData('selected_offices', selected);
    };

    const removeDocumentFromStage = (
        stageId: string | number,
        docId: string | number | null,
    ) => {
        setData(
            'stages',
            data.stages.map((stage) =>
                stage.workflow_stage_id === stageId
                    ? {
                          ...stage,
                          documents: (stage.documents || []).filter(
                              (doc) => doc.stages_document_id !== docId,
                          ),
                      }
                    : stage,
            ),
        );
    };

    const handleSubmit = (e: React.MouseEvent | React.FormEvent) => {
        e.preventDefault();
        console.log('[handleSubmit] Submitting workflow with FormData...', data.stages);

        // Laravel does not support files via PUT/PATCH natively, so we POST
        // with _method=PUT (method-spoofing) to satisfy the resource route.
        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('workflow_name', data.workflow_name);
        formData.append('accessible_to', data.accessible_to);

        data.selected_offices.forEach((id, i) => {
            formData.append(`selected_offices[${i}]`, String(id));
        });

        data.stages.forEach((stage, stageIndex) => {
            // Use null for new stages so Laravel creates them
            const stageId =
                typeof stage.workflow_stage_id === 'string' &&
                stage.workflow_stage_id.startsWith('new-')
                    ? ''
                    : String(stage.workflow_stage_id);

            if (stageId) {
                formData.append(`stages[${stageIndex}][workflow_stage_id]`, stageId);
            }
            formData.append(`stages[${stageIndex}][stages_name]`, stage.stages_name);
            formData.append(`stages[${stageIndex}][order]`, String(stageIndex));
            formData.append(`stages[${stageIndex}][is_active]`, stage.is_active ? '1' : '0');
            formData.append(`stages[${stageIndex}][is_win_stage]`, stage.is_win_stage ? '1' : '0');

            (stage.documents || []).forEach((doc, docIndex) => {
                if (doc.stages_document_id) {
                    formData.append(
                        `stages[${stageIndex}][documents][${docIndex}][stages_document_id]`,
                        String(doc.stages_document_id),
                    );
                }
                formData.append(
                    `stages[${stageIndex}][documents][${docIndex}][document_type]`,
                    doc.document_type,
                );
                if (doc.document_type_id !== null && doc.document_type_id !== undefined) {
                    formData.append(
                        `stages[${stageIndex}][documents][${docIndex}][document_type_id]`,
                        String(doc.document_type_id),
                    );
                }
                formData.append(
                    `stages[${stageIndex}][documents][${docIndex}][description]`,
                    doc.description || '',
                );
                formData.append(
                    `stages[${stageIndex}][documents][${docIndex}][allow_client]`,
                    doc.allow_client ? '1' : '0',
                );
                formData.append(
                    `stages[${stageIndex}][documents][${docIndex}][mandatory]`,
                    doc.mandatory ? '1' : '0',
                );

                // Attach the File object if one was chosen
                if (doc.file instanceof File) {
                    formData.append(
                        `stages[${stageIndex}][documents][${docIndex}][file]`,
                        doc.file,
                    );
                }
            });
        });

        console.log('[handleSubmit] Sending FormData:', Object.fromEntries(formData.entries()));

        router.post(workflows.update(workflow.workflow_id).url, formData, {
            preserveScroll: true,
            forceFormData: true,
            onStart: () => {
                console.log('Submission started...');
            },
            onSuccess: () => {
                alert('Workflow updated successfully!');
            },
            onError: (errors) => {
                console.error('Submission errors:', errors);
                alert('Error updating workflow: ' + JSON.stringify(errors));
            },
            onFinish: () => {
                console.log('Submission finished.');
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Workflow" />

            <form onSubmit={handleSubmit} className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">

                <div className="mb-4 flex items-center justify-between">
                    <h1 className="text-base font-semibold text-gray-900">
                        Edit Workflow & Its Stages
                    </h1>
                </div>

                <div className="overflow-hidden rounded-md border bg-white shadow-sm">
                    <div className="px-6 pt-6 pb-4">
                        <h2 className="mb-2 text-sm font-medium text-gray-400">
                            Disclaimer
                        </h2>
                        <ul className="space-y-1 text-xs font-medium text-amber-600">
                            <li>
                                The Stage cannot be deleted if it already has
                                applicants in it.
                            </li>
                            <li>
                                The Stage cannot be deleted if it is the current
                                stage of any in-progress application.
                            </li>
                        </ul>
                    </div>

                    <div className="border-t"></div>

                    <div className="space-y-6 px-6 py-6">
                        {/* Workflow Name */}
                        <div className="w-full max-w-md space-y-1.5">
                            <Label
                                htmlFor="workflow_name"
                                className="text-xs font-medium text-slate-600"
                            >
                                Workflow Name *
                            </Label>
                            <Input
                                id="workflow_name"
                                value={data.workflow_name}
                                onChange={(e) =>
                                    setData('workflow_name', e.target.value)
                                }
                                placeholder="Enter a name"
                            />
                            {errors.workflow_name && (
                                <p className="text-xs text-red-500">
                                    {errors.workflow_name}
                                </p>
                            )}
                            <p className="text-xs text-gray-400">
                                * Make sure to avoid duplicate naming to prevent
                                confusion
                            </p>
                        </div>

                        {/* Accessible To */}
                        <div className="w-full max-w-md space-y-1.5">
                            <Label className="text-xs font-medium text-slate-600">
                                Workflow is accessible to *
                            </Label>
                            <Tabs
                                value={data.accessible_to}
                                onValueChange={(value) =>
                                    setData(
                                        'accessible_to',
                                        value as
                                            | 'all_offices'
                                            | 'selected_offices',
                                    )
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
                                <p className="text-xs text-red-500">
                                    {errors.accessible_to}
                                </p>
                            )}
                        </div>

                        {/* Selected Office */}
                        {data.accessible_to === 'selected_offices' && (
                            <div className="w-full max-w-md space-y-2">
                                <Label className="text-xs font-medium text-slate-600">
                                    Select Offices
                                </Label>

                                <div className="relative flex min-h-[42px] items-center rounded-md border border-input bg-background">
                                    <div className="flex min-h-[42px] flex-1 flex-wrap items-center gap-1.5 p-2">
                                        {data.selected_offices.map((id) => {
                                            const office = offices?.find(
                                                (o) =>
                                                    o?.office_branch_id === id,
                                            );
                                            return (
                                                <span
                                                    key={id}
                                                    className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-sm font-medium text-gray-700"
                                                >
                                                    {office?.office_name ||
                                                        'Unknown'}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            toggleOffice(id)
                                                        }
                                                        className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-700"
                                                    >
                                                        <X
                                                            size={10}
                                                            strokeWidth={3}
                                                        />
                                                    </button>
                                                </span>
                                            );
                                        })}

                                        <Select
                                            value=""
                                            onValueChange={(value) =>
                                                toggleOffice(Number(value))
                                            }
                                        >
                                            <SelectTrigger className="h-auto w-auto flex-1 border-0 p-0 shadow-none focus:ring-0">
                                                <SelectValue>
                                                    <span className="text-sm text-gray-400">
                                                        {data.selected_offices
                                                            .length > 0
                                                            ? 'Select more...'
                                                            : 'Select offices'}
                                                    </span>
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {offices &&
                                                offices.length > 0 ? (
                                                    offices
                                                        .filter(
                                                            (office) =>
                                                                office &&
                                                                !data.selected_offices.includes(
                                                                    office.office_branch_id,
                                                                ),
                                                        )
                                                        .map((office) => (
                                                            <SelectItem
                                                                key={
                                                                    office.office_branch_id
                                                                }
                                                                value={String(
                                                                    office.office_branch_id,
                                                                )}
                                                            >
                                                                {
                                                                    office.office_name
                                                                }
                                                            </SelectItem>
                                                        ))
                                                ) : (
                                                    <div className="px-2 py-1.5 text-xs text-gray-500">
                                                        No offices available
                                                    </div>
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {errors.selected_offices && (
                                    <p className="text-xs text-red-500">
                                        {errors.selected_offices}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="border-t"></div>

                    {/* Workflow Stages Section */}
                    <div className="space-y-4 px-6 py-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-sm font-medium text-gray-900">
                                    Workflow Stages
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    Manage your workflow stages. You can add,
                                    edit, or remove stages.
                                </p>
                            </div>
                            <Button
                                type="button"
                                onClick={addStage}
                                variant="outline"
                                size="sm"
                                className="gap-2"
                            >
                                <Plus size={16} />
                                Add Stage
                            </Button>
                        </div>

                        <div className="space-y-3">
                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleDragEnd}
                            >
                                <SortableContext
                                    items={data.stages.map(
                                        (s) => s.workflow_stage_id,
                                    )}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {data.stages.map((stage, index) => (
                                        <SortableStageItem
                                            key={stage.workflow_stage_id}
                                            stage={stage}
                                            index={index}
                                            updateStage={updateStage}
                                            removeStage={removeStage}
                                            onAddDocument={openAddDocumentModal}
                                            onEditDocument={
                                                openEditDocumentModal
                                            }
                                            removeDocumentFromStage={
                                                removeDocumentFromStage
                                            }
                                        />
                                    ))}
                                </SortableContext>
                            </DndContext>
                        </div>
                    </div>
                </div>

                <div className="border-t"></div>

                    {/* Footer Actions */}
                    <div className="flex justify-end space-x-3 border-t bg-gray-50 px-6 py-4">
                        <Button
                            variant="ghost"
                            type="button"
                            disabled={processing}
                            onClick={() => router.visit(workflows.index().url)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                        >
                            {processing ? 'Updating...' : 'Update'}
                        </Button>
                    </div>
                </form>


                {/* Document Modal */}
                <Dialog
                    open={isDocumentModalOpen}
                    onOpenChange={setIsDocumentModalOpen}
                >
                    <DialogContent
                        className="fixed top-0 right-0 m-0 flex h-full max-h-screen translate-x-0 translate-y-0 flex-col rounded-none border-l p-0 data-[state=open]:slide-in-from-right sm:max-w-[500px]"
                        style={{
                            left: 'auto',
                            right: 0,
                            width: '500px',
                            height: '100vh',
                            zIndex: 50,
                        }}
                    >
                        <DialogHeader>
                            <DialogTitle className="p-6 pb-4 text-base font-medium">
                                Checklist Properties
                            </DialogTitle>
                            <button
                                onClick={() => setIsDocumentModalOpen(false)}
                                className="absolute top-6 right-6 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </DialogHeader>

                        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
                            {/* Document Type */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="document_type"
                                    className="text-xs font-medium text-slate-600"
                                >
                                    Document Type*
                                </Label>
                                <Select
                                    value={documentForm.document_type}
                                    onValueChange={(value) => {
                                        if (value === 'custom') {
                                            setDocumentForm({
                                                ...documentForm,
                                                document_type_id: null,
                                                document_type: 'custom',
                                            });
                                            setCustomDocumentType('');
                                        } else {
                                            const selectedDocType =
                                                documentTypes?.find(
                                                    (dt) =>
                                                        String(
                                                            dt.document_name,
                                                        ) === value,
                                                );

                                            setDocumentForm({
                                                ...documentForm,
                                                document_type_id:
                                                    selectedDocType?.document_type_id ||
                                                    null,
                                                document_type: value,
                                            });
                                            setCustomDocumentType('');
                                        }
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Document Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {documentTypes?.map((dt) => (
                                            <SelectItem
                                                key={dt.document_type_id}
                                                value={String(dt.document_name)}
                                            >
                                                {dt.document_name}
                                            </SelectItem>
                                        ))}
                                        <SelectItem value="custom">
                                            + Add New Type
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                {documentForm.document_type === 'custom' && (
                                    <Input
                                        value={customDocumentType}
                                        onChange={(e) =>
                                            setCustomDocumentType(
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Enter new document type"
                                        className="mt-2"
                                    />
                                )}
                            </div>

                            {/* File Upload Field */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="file"
                                    className="text-xs font-medium text-slate-600"
                                >
                                    Upload Document (Optional)
                                </Label>

                                {/* Show existing file preview if editing and no new file selected */}
                                {editingDocument &&
                                    editingDocument.url &&
                                    !documentForm.file && (() => {
                                        const url = editingDocument.url;
                                        // Properly encode the URL path, handling special characters
                                        const encodedUrl = url.split('/').map(segment => encodeURIComponent(segment)).join('/');
                                        const fullUrl = `/storage/${encodedUrl}`;
                                        const fileName = url.split('/').pop() || 'file';
                                        const extension = fileName.split('.').pop()?.toLowerCase() || '';
                                        const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension);
                                        const isPdf = extension === 'pdf';
                                        
                                        return (
                                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                                                <div className="mb-2 flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <CheckCircle2
                                                            size={16}
                                                            className="text-green-600"
                                                        />
                                                        <span className="text-xs font-medium text-gray-700">
                                                            Current Document
                                                        </span>
                                                    </div>
                                                    <a
                                                        href={fullUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-1 rounded bg-blue-50 px-2 py-1 text-xs text-blue-600 transition-colors hover:bg-blue-100"
                                                    >
                                                        <Eye size={12} />
                                                        View Full
                                                    </a>
                                                </div>
                                                
                                                {/* Image Preview */}
                                                {isImage && (
                                                    <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
                                                        <img
                                                            src={fullUrl}
                                                            alt={fileName}
                                                            className="h-40 w-full object-contain"
                                                        />
                                                    </div>
                                                )}
                                                
                                                {/* PDF Preview */}
                                                {isPdf && (
                                                    <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
                                                        <iframe
                                                            src={`${fullUrl}#toolbar=0&navpanes=0`}
                                                            title={fileName}
                                                            className="h-48 w-full"
                                                        />
                                                    </div>
                                                )}
                                                
                                                {/* Other Document Types (DOC, DOCX) */}
                                                {!isImage && !isPdf && (
                                                    <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-white p-4">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50">
                                                            <FileText size={24} className="text-blue-600" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="truncate text-sm font-medium text-gray-800">
                                                                {fileName}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                {extension === 'docx' ? 'Word Document' : 
                                                                 extension === 'doc' ? 'Word Document (Legacy)' : 
                                                                 'Document'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })()}

                                <div className="relative">
                                    <input
                                        type="file"
                                        id="file-upload"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-gray-300 p-4 transition-colors hover:border-blue-500"
                                    >
                                        <Upload
                                            size={20}
                                            className="text-gray-400"
                                        />
                                        <span className="text-sm text-gray-600">
                                            {documentForm.file
                                                ? documentForm.file.name
                                                : editingDocument &&
                                                    editingDocument.url
                                                  ? 'Click to replace document'
                                                  : 'Click to upload document'}
                                        </span>
                                    </label>
                                </div>
                                
                                {/* Document Preview Section */}
                                {documentForm.file && filePreviewUrl && (() => {
                                    const file = documentForm.file;
                                    if (!file) return null;
                                    
                                    const fileType = file.type;
                                    const fileName = file.name;
                                    const fileSize = (file.size / 1024).toFixed(2);
                                    const isImage = fileType.startsWith('image/');
                                    const isPdf = fileType === 'application/pdf';
                                    
                                    return (
                                        <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                                            <div className="mb-2 flex items-center justify-between">
                                                <span className="text-xs font-medium text-gray-700">
                                                    Document Preview
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-gray-500">
                                                        {fileSize} KB
                                                    </span>
                                                    {(isImage || isPdf) && (
                                                        <a
                                                            href={filePreviewUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-1 rounded bg-blue-50 px-2 py-1 text-xs text-blue-600 transition-colors hover:bg-blue-100"
                                                        >
                                                            <Eye size={12} />
                                                            View Full
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            {/* Image Preview */}
                                            {isImage && (
                                                <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
                                                    <img
                                                        src={filePreviewUrl}
                                                        alt={fileName}
                                                        className="h-40 w-full object-contain"
                                                    />
                                                </div>
                                            )}
                                            
                                            {/* PDF Preview */}
                                            {isPdf && (
                                                <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
                                                    <iframe
                                                        src={`${filePreviewUrl}#toolbar=0&navpanes=0`}
                                                        title={fileName}
                                                        className="h-48 w-full"
                                                    />
                                                </div>
                                            )}
                                            
                                            {/* Other Document Types (DOC, DOCX) */}
                                            {!isImage && !isPdf && (
                                                <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-white p-4">
                                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50">
                                                        <FileText size={24} className="text-blue-600" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="truncate text-sm font-medium text-gray-800">
                                                            {fileName}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {fileName.endsWith('.docx') ? 'Word Document' : 
                                                             fileName.endsWith('.doc') ? 'Word Document (Legacy)' : 
                                                             'Document'} • {fileSize} KB
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}
                                
                                {documentForm.file && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (filePreviewUrl) {
                                                URL.revokeObjectURL(filePreviewUrl);
                                                setFilePreviewUrl(null);
                                            }
                                            setDocumentForm({
                                                ...documentForm,
                                                file: null,
                                            });
                                        }}
                                        className="text-xs text-red-600 hover:text-red-700"
                                    >
                                        Remove new file
                                    </button>
                                )}
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label
                                    htmlFor="description"
                                    className="text-xs font-medium text-slate-600"
                                >
                                    Description*
                                </Label>
                                <Textarea
                                    id="description"
                                    value={documentForm.description}
                                    onChange={(e) =>
                                        setDocumentForm({
                                            ...documentForm,
                                            description: e.target.value,
                                        })
                                    }
                                    placeholder="Enter a description"
                                    rows={3}
                                    className="resize-none"
                                />
                                <p className="text-xs text-gray-400">
                                    This is a hint text to help user.
                                </p>
                            </div>

                            {/* Allow Client */}
                            <div className="flex items-start justify-between gap-4 py-2">
                                <Label
                                    htmlFor="allow_client"
                                    className="flex-1 text-sm leading-relaxed text-gray-700"
                                >
                                    Allow clients to upload documents from
                                    client portal
                                </Label>
                                <Switch
                                    id="allow_client"
                                    checked={documentForm.allow_client}
                                    onCheckedChange={(checked) =>
                                        setDocumentForm({
                                            ...documentForm,
                                            allow_client: checked,
                                        })
                                    }
                                    style={{
                                        backgroundColor:
                                            documentForm.allow_client
                                                ? '#22c55e'
                                                : undefined,
                                    }}
                                />
                            </div>

                            {/* Is Mandatory */}
                            <div className="flex items-start justify-between gap-4 py-2">
                                <Label
                                    htmlFor="mandatory"
                                    className="flex-1 text-sm leading-relaxed text-gray-700"
                                >
                                    Make this as mandatory in order to proceed
                                    next stage
                                </Label>
                                <Switch
                                    id="mandatory"
                                    checked={documentForm.mandatory}
                                    onCheckedChange={(checked) =>
                                        setDocumentForm({
                                            ...documentForm,
                                            mandatory: checked,
                                        })
                                    }
                                    style={{
                                        backgroundColor: documentForm.mandatory
                                            ? '#22c55e'
                                            : undefined,
                                    }}
                                />
                            </div>
                        </div>

                        {/* Document Checklist */}
                        <DialogFooter className="mt-auto border-t p-6 sm:flex sm:flex-row sm:justify-between sm:space-x-2">
                            {editingDocument ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="border-red-600 text-red-600 hover:bg-red-50 hover:text-red-700"
                                    onClick={handleDeleteDocument}
                                >
                                    Delete Checklist
                                </Button>
                            ) : (
                                <div></div>
                            )}
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() =>
                                        setIsDocumentModalOpen(false)
                                    }
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handleSaveDocument}
                                    disabled={
                                        !documentForm.document_type ||
                                        (documentForm.document_type ===
                                            'custom' &&
                                            !customDocumentType.trim()) ||
                                        !documentForm.description.trim()
                                    }
                                    className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                    {editingDocument ? 'Update' : 'Add'}
                                </Button>
                            </div>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
        </AppLayout>
    );
}
