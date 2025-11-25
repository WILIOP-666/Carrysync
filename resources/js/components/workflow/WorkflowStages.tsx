import { Button } from '@/components/ui/button';
import {
    closestCenter,
    DndContext,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useState } from 'react';
import SortableStageItem from './SortableStageItem';

export interface WorkflowStage {
    id: number;
    workflow_name: string;
    partner_id: number | null;
    is_win_stage: boolean;
    order: number;
}

export default function WorkflowStages({
    value,
    onChange,
}: {
    value: WorkflowStage[];
    onChange: (stages: WorkflowStage[]) => void;
}) {
    const [stages, setStages] = useState<WorkflowStage[]>(value);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 5 },
        }),
    );

    function update(stages: WorkflowStage[]) {
        setStages(stages);
        onChange(stages);
    }

    function addStage() {
        const newStage: WorkflowStage = {
            id: stages.length ? Math.max(...stages.map((s) => s.id)) + 1 : 1,
            workflow_name: '',
            partner_id: null,
            is_win_stage: false,
            order: stages.length,
        };

        update([...stages, newStage]);
    }

    function updateStage(id: number, updates: Partial<WorkflowStage>) {
        const newList = stages.map((s) =>
            s.id === id ? { ...s, ...updates } : s,
        );
        update(newList);
    }

    function onDragEnd(event: any) {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = stages.findIndex((s) => s.id === active.id);
        const newIndex = stages.findIndex((s) => s.id === over.id);

        const reordered = arrayMove(stages, oldIndex, newIndex).map(
            (s, index) => ({
                ...s,
                order: index,
            }),
        );

        update(reordered);
    }

    return (
        <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
            <div className="flex w-full flex-col gap-6">
                <h3 className="text-xs font-medium text-gray-900">
                    Workflow Stages
                </h3>

                <div className="flex flex-col gap-4 rounded-lg border bg-white p-6">
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={onDragEnd}
                    >
                        <SortableContext
                            items={stages.map((s) => s.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className="flex flex-col gap-4">
                                {stages.map((stage) => (
                                    <SortableStageItem
                                        key={stage.id}
                                        id={stage.id}
                                        workflow_name={stage.workflow_name}
                                        isWin={stage.is_win_stage}
                                        onNameChange={(workflow_name) =>
                                            updateStage(stage.id, {
                                                workflow_name,
                                            })
                                        }
                                        onToggleWin={(is_win_stage) =>
                                            updateStage(stage.id, {
                                                is_win_stage,
                                            })
                                        }
                                    />
                                ))}
                            </div>
                        </SortableContext>
                    </DndContext>

                    {/* Add Stage Button */}
                    <Button
                        variant="outline"
                        className="w-fit text-xs"
                        onClick={addStage}
                    >
                        + Add New Stage
                    </Button>
                </div>
            </div>
        </div>
    );
}
