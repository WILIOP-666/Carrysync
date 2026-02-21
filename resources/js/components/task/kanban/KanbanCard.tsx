import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MessageSquare, Paperclip, CheckCircle2, Bookmark, Flame } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Task } from '../types';
import { PRIORITY_DOT, getCategoryStyle } from '../constants';

interface KanbanCardProps {
    task: Task;
}

export default function KanbanCard({ task }: KanbanCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1, // More transparent when dragging like Jira
        zIndex: isDragging ? 10 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`group relative flex flex-col gap-2 rounded-md border border-[#dfe1e6] bg-white p-3 shadow-sm transition-all hover:bg-[#F4F5F7] cursor-grab active:cursor-grabbing ${isDragging ? 'rotate-2 shadow-xl ring-2 ring-[#0052CC]/10' : ''}`}
        >
            {/* Task Title - Clear and concise */}
            <div className="text-base leading-snug text-[#172B4D] font-medium group-hover:text-[#0052CC] transition-colors">
                {task.title}
            </div>

            {/* Labels/Tags - Jira style rounded boxes */}
            <div className="flex flex-wrap gap-1 mt-1">
                <span className={`inline-flex items-center rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getCategoryStyle(task.category)}`}>
                    {task.category}
                </span>
            </div>

            {/* Footer Row: Status/Icon + ID on left, Metadata & Assignee on right */}
            <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                    {/* Simplified "Project" icon + Key */}
                    {task.priority === 'urgent' ? (
                        <span title="High Priority">
                            <Flame className="h-3.5 w-3.5 text-red-600 fill-red-600" />
                        </span>
                    ) : (
                        <Bookmark className="h-3.5 w-3.5 text-[#0052CC] fill-[#0052CC]/20" />
                    )}
                    <span className="text-xs font-bold text-[#5E6C84] hover:underline cursor-pointer">
                        CRM-{task.id}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    {/* Metadata - Comments & Attachments */}
                    <div className="flex items-center gap-2 text-[#5E6C84]">
                        {task.attachments.length > 0 && (
                            <div className="flex items-center gap-0.5">
                                <Paperclip className="h-3 w-3" />
                                <span className="text-xs">{task.attachments.length}</span>
                            </div>
                        )}
                        <div className="flex items-center gap-0.5">
                            <MessageSquare className="h-3 w-3" />
                            <span className="text-xs">1</span>
                        </div>
                    </div>

                    {/* Assignee Avatar - Placed at bottom right like Jira */}
                    <Avatar className="h-6 w-6 rounded-full border border-[#dfe1e6]">
                        {task.assigneeAvatar ? (
                            <AvatarImage src={task.assigneeAvatar} />
                        ) : null}
                        <AvatarFallback className="text-xs bg-[#DEEBFF] text-[#0747A6] font-bold">
                            {task.assignee?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                </div>
            </div>
            
            {/* Sub-indicator for priority dots if desired, though Jira uses icons */}
            {/* <div className={`absolute top-0 right-0 h-4 w-1 rounded-bl-sm ${PRIORITY_DOT[task.priority]}`} /> */}
        </div>
    );
}
