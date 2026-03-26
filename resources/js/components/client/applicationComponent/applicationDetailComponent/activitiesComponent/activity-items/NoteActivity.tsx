import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { IconAssets } from '@/components/icon-assets';
import { formatUTCDate } from '@/lib/utils/date';
import { Edit2, Trash2, Check, X } from 'lucide-react';
import { AppTooltip } from '@/components/ui/app-tooltip';
import { useConfirmation } from '@/contexts/ConfirmationContext';
import { useNotification } from '@/contexts/NotificationContext';
import RichTextEditor from '@/components/RichTextEditor';

interface NoteActivityProps {
    activity: Activity;
    applicationId: string;
    onRefresh: () => void;
    isSuperseded?: boolean; // true if a newer note_updated entry exists for this note
}

// Strip backend-added prefix (e.g. 'Created Note: ', 'Updated Note: ', 'Deleted Note: ')
const stripNotePrefix = (text: string) =>
    text.replace(/^(Created Note|Updated Note|Deleted Note):\s*/i, '');

export function NoteActivity({ activity, applicationId, onRefresh, isSuperseded = false }: NoteActivityProps) {
    const { confirm } = useConfirmation();
    const { showNotification } = useNotification();

    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(() => stripNotePrefix(activity.title || ''));
    const [content, setContent] = useState(activity.description);
    const [showFull, setShowFull] = useState(false);
    const [canExpand, setCanExpand] = useState(false);
    const descriptionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Detect if content exceeds 4 lines
        if (descriptionRef.current && !showFull) {
            const isOverflowing = descriptionRef.current.scrollHeight > descriptionRef.current.clientHeight;
            setCanExpand(isOverflowing);
        }
    }, [activity.description, showFull]);

    const handleUpdate = async () => {
        const url = `/client-applications/${applicationId}/activitynotes/${activity.id}`;
        const payload = { title, content };
        console.log('[NoteActivity] UPDATE — activity object:', activity);
        console.log('[NoteActivity] UPDATE — URL:', url);
        console.log('[NoteActivity] UPDATE — payload:', payload);
        try {
            const res = await axios.put(url, payload);
            console.log('[NoteActivity] UPDATE — response:', res.data);
            setIsEditing(false);
            onRefresh();
            window.dispatchEvent(new CustomEvent('activityCreated'));
            showNotification('success', 'Note updated successfully');
        } catch (err: any) {
            console.error('[NoteActivity] UPDATE — error:', err);
            console.error('[NoteActivity] UPDATE — response data:', err?.response?.data);
            console.error('[NoteActivity] UPDATE — status:', err?.response?.status);
            const msg = err?.response?.data?.error || err?.response?.data?.message || 'Failed to update note';
            showNotification('error', msg);
        }
    };

    const handleDelete = async () => {
        const confirmed = await confirm({
            title: 'Delete Note',
            description: 'Are you sure you want to delete this note? This action cannot be undone.',
            confirmText: 'Delete',
            cancelText: 'Cancel',
            variant: 'destructive',
        });
        if (!confirmed) return;

        const url = `/client-applications/${applicationId}/activitynotes/${activity.id}`;
        console.log('[NoteActivity] DELETE — activity object:', activity);
        console.log('[NoteActivity] DELETE — URL:', url);
        try {
            const res = await axios.delete(url);
            console.log('[NoteActivity] DELETE — response:', res.data);
            onRefresh();
            window.dispatchEvent(new CustomEvent('activityCreated'));
            showNotification('success', 'Note deleted successfully');
        } catch (err: any) {
            console.error('[NoteActivity] DELETE — error:', err);
            console.error('[NoteActivity] DELETE — response data:', err?.response?.data);
            console.error('[NoteActivity] DELETE — status:', err?.response?.status);
            const msg = err?.response?.data?.error || err?.response?.data?.message || 'Failed to delete note';
            showNotification('error', msg);
        }
    };

    const isDeleted = activity.type === 'note_deleted';
    const isUpdated = activity.type === 'note_updated';

    const displayTitle = stripNotePrefix(activity.title || '');

    const getStatusText = () => {
        if (isDeleted) return 'Deleted a Note';
        if (isUpdated) return 'Updated a Note';
        return 'Created a Note';
    };

    return (
        <div className={`${isDeleted ? 'opacity-60 italic' : ''}`}>
            {/* Header Row */}
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                        <AvatarFallback>{(activity.user?.name || 'U').charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex justify-between items-center gap-3">
                        <span className="text-sm text-crm-grey-h1 font-medium">{activity.user?.name || 'Unknown User'}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${isDeleted ? 'bg-red-100 text-red-600' :
                            isUpdated ? 'bg-blue-100 text-blue-600' :
                                'bg-green-100 text-green-600'
                            }`}>
                            {getStatusText()}
                        </span>
                    </div>
                </div>
                <span className="text-xs text-gray-500 mt-1">{formatUTCDate(activity.created_at)}</span>
            </div>

            <hr className="w-full" />

            {/* Note Body */}
            <div className="py-4">
                <div className="flex items-start gap-2">
                    <IconAssets name="note-outline" className='mt-1' />
                    <div className="flex-1 min-w-0">
                        {/* Title Row */}
                        <div className="mb-2 flex items-center justify-between gap-2">
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="flex-1 rounded border border-gray-300 px-2 py-1 text-sm font-semibold focus:border-crm-primary-normal focus:outline-none"
                                />
                            ) : (
                                <h4 className={`text-base font-semibold ${isDeleted ? 'line-through text-gray-400' : 'text-crm-grey-h1'}`}>
                                    {displayTitle}
                                </h4>
                            )}

                            {/* Action Buttons - hidden if this note has been superseded by an update */}
                            {!isDeleted && !isSuperseded && (
                                <div className="flex items-center gap-1 shrink-0">
                                    {isEditing ? (
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={handleUpdate}
                                                className="flex items-center gap-1.5 rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 transition-colors"
                                            >
                                                <Check className="h-3.5 w-3.5" />
                                                Save
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setIsEditing(false);
                                                    setTitle(stripNotePrefix(activity.title || ''));
                                                    setContent(activity.description);
                                                }}
                                                className="flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                                Cancel
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <AppTooltip message="Edit Note">
                                                <button
                                                    onClick={() => setIsEditing(true)}
                                                    className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                            </AppTooltip>
                                            <AppTooltip message="Delete Note">
                                                <button
                                                    onClick={handleDelete}
                                                    className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </AppTooltip>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Content / Editor */}
                        {isEditing ? (
                            <RichTextEditor
                                value={content ?? ''}
                                onChange={(val) => setContent(val)}
                            />
                        ) : (
                            <div className="mt-1">
                                <div
                                    ref={descriptionRef}
                                    onClick={() => {
                                        if (!showFull && canExpand) setShowFull(true);
                                    }}
                                    title={!showFull && canExpand ? "Click to expand" : undefined}
                                    className={`text-sm ${isDeleted ? 'text-gray-400' : 'text-gray-600'} note-content wrap-break-word transition-all duration-300 ${!showFull ? 'line-clamp-1 cursor-pointer w-[50%] **:text-left!' : ''}`}
                                    style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                                    dangerouslySetInnerHTML={{ __html: activity.description ?? '' }}
                                />
                                {(canExpand || showFull) && (
                                    <button 
                                        onClick={() => setShowFull(!showFull)} 
                                        className="mt-1 text-sm font-semibold text-crm-blue-normal hover:underline transition-all"
                                    >
                                        {showFull ? 'See less' : 'See more'}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
