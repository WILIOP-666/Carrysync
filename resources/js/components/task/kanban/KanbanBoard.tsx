import React, { useState } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';
import type { Task, TaskStatus } from '../types';
import { STATUS_CONFIGS } from '../constants';
import KanbanColumn from './KanbanColumn';
import KanbanCard from './KanbanCard';

interface KanbanBoardProps {
    tasks: Task[];
    onTaskUpdate: (taskId: string | number, newStatus: TaskStatus) => void;
}

export default function KanbanBoard({ tasks: initialTasks, onTaskUpdate }: KanbanBoardProps) {
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [activeTask, setActiveTask] = useState<Task | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8, // Avoid accidental drags when clicking buttons
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Group tasks by status
    const tasksByStatus = STATUS_CONFIGS.reduce((acc, config) => {
        acc[config.id] = tasks.filter((t) => t.status === config.id);
        return acc;
    }, {} as Record<TaskStatus, Task[]>);

    function handleDragStart(event: DragStartEvent) {
        const { active } = event;
        const task = tasks.find((t) => t.id === active.id);
        if (task) setActiveTask(task);
    }

    function handleDragOver(event: DragOverEvent) {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveATask = tasks.some((t) => t.id === activeId);
        const isOverATask = tasks.some((t) => t.id === overId);

        if (!isActiveATask) return;

        // ── Case 1: Dragging over another task ──────────────────────────
        if (isOverATask) {
            setTasks((prev) => {
                const activeIndex = prev.findIndex((t) => t.id === activeId);
                const overIndex = prev.findIndex((t) => t.id === overId);

                if (prev[activeIndex].status !== prev[overIndex].status) {
                    const newTasks = [...prev];
                    newTasks[activeIndex] = {
                        ...newTasks[activeIndex],
                        status: newTasks[overIndex].status,
                    };
                    return arrayMove(newTasks, activeIndex, overIndex);
                }

                return arrayMove(prev, activeIndex, overIndex);
            });
        }

        // ── Case 2: Dragging over a column ────────────────────────────────
        const isOverAColumn = STATUS_CONFIGS.some((c) => c.id === overId);
        if (isOverAColumn) {
            setTasks((prev) => {
                const activeIndex = prev.findIndex((t) => t.id === activeId);
                const newStatus = overId as TaskStatus;

                if (prev[activeIndex].status !== newStatus) {
                    const newTasks = [...prev];
                    newTasks[activeIndex] = {
                        ...newTasks[activeIndex],
                        status: newStatus,
                    };
                    return arrayMove(newTasks, activeIndex, activeIndex);
                }

                return prev;
            });
        }
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        setActiveTask(null);

        if (!over) return;

        const activeId = active.id;
        const task = tasks.find((t) => t.id === activeId);
        if (task) {
            onTaskUpdate(task.id, task.status);
        }
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToWindowEdges]}
        >
            <div className="flex h-full w-full gap-6 overflow-x-auto pb-6">
                {STATUS_CONFIGS.map((config) => (
                    <KanbanColumn
                        key={config.id}
                        status={config.id}
                        tasks={tasksByStatus[config.id]}
                    />
                ))}
            </div>

            <DragOverlay dropAnimation={null}>
                {activeTask ? (
                    <div className="w-[280px] rotate-3 shadow-2xl">
                        <KanbanCard task={activeTask} />
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
