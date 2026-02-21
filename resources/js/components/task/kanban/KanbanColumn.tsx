import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Check, MoreHorizontal } from 'lucide-react';
import type { Task, TaskStatus } from '../types';
import { STATUS_CONFIG_MAP } from '../constants';
import KanbanCard from './KanbanCard';

interface KanbanColumnProps {
    status: TaskStatus;
    tasks: Task[];
}

export default function KanbanColumn({ status, tasks }: KanbanColumnProps) {
    const { setNodeRef } = useDroppable({
        id: status,
    });

    const config = STATUS_CONFIG_MAP[status];

    return (
        <div className="flex w-72 shrink-0 flex-col gap-2 h-full"> {/* Parent column h-full */}
            {/* Column Header - Jira Minimalist style */}
            <div className={`flex items-center justify-between px-2 py-3 ${config.headerText} shrink-0`}>
                <div className="flex items-center gap-2">
                    <span className="text-base font-semibold tracking-tight uppercase">
                        {config.label}
                    </span>
                    {config.showCheck && (
                        <Check className="h-4 w-4 text-green-600" />
                    )}
                    <span className="text-base font-medium opacity-70">
                        {tasks.length}
                    </span>
                </div>
                <button className="rounded p-1 hover:bg-gray-200 transition-colors">
                    <Plus className="h-4 w-4 opacity-60" />
                </button>
            </div>

            {/* Droppable Area - Jira style gray background */}
            <div
                ref={setNodeRef}
                className="flex-1 flex flex-col gap-2 rounded-lg bg-[#F4F5F7] p-2 transition-colors border-t-2 border-transparent overflow-y-auto min-h-0">
                <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    {tasks.map((task) => (
                        <KanbanCard key={task.id} task={task} />
                    ))}
                </SortableContext>

                {/* Jira often has a subtle 'Create' button at the bottom of the column */}
                <button className="flex items-center gap-2 rounded px-2 py-2 text-base font-medium text-[#42526E] transition-colors hover:bg-gray-200 mt-1">
                    <Plus className="h-4 w-4" />
                    <span>Create Task</span>
                </button>
            </div>
        </div>
    );
}
