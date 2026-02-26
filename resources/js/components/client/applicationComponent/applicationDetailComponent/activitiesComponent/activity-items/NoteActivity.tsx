import { useState } from 'react';
import axios from 'axios';
import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { IconAssets } from '@/components/icon-assets';
import { formatUTCDate } from '@/lib/utils/date';

interface NoteActivityProps {
    activity: Activity;
    onRefresh: () => void;
}

export function NoteActivity({ activity, onRefresh }: NoteActivityProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(activity.title);
    const [content, setContent] = useState(activity.description);

    const handleUpdate = async () => {
        try {
            await axios.put(`/client-applications/${activity.application_id}/activitynotes/${activity.id}`, {
                title,
                description: content,
            });
            setIsEditing(false);
            onRefresh();
        } catch (err) {
            console.error('Error updating note:', err);
            alert('Failed to update note');
        }
    };

    const handleDelete = async () => {
        if (!confirm('Delete this note?')) return;
        try {
            await axios.delete(`/client-applications/${activity.application_id}/activitynotes/${activity.id}`);
            onRefresh();
        } catch (err) {
            console.error('Error deleting note:', err);
            alert('Failed to delete note');
        }
    };

    return (
        <>
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                        <AvatarFallback>{activity.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex justify-between items-center gap-3">
                        <span className="text-sm text-crm-grey-h1">{activity.user.name}</span>
                        <span className="text-sm rounded-full bg-crm-primary-normal/40 px-0.5 py-0.5"></span>
                        <span className="text-xs text-gray-500"> Created a Note</span>
                    </div>
                </div>
                <span className="text-xs text-gray-500 mt-1">{formatUTCDate(activity.created_at)}</span>
            </div>
            <hr className="w-full"/>
            <div className="py-4">
                <div className="flex items-start gap-2">
                    <IconAssets name="note-outline" className='mt-1'/>
                    <div className="flex-1">
                        <div className="mb-2 flex items-center justify-between">
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="flex-1 rounded border px-2 py-1 text-sm font-semibold"
                                />
                            ) : (
                                <h4 className="text-base font-semibold text-crm-grey-h1">{activity.title}</h4>
                            )}
                            <div className="flex gap-2">
                                {isEditing ? (
                                    <>
                                        <button onClick={handleUpdate} className="text-xs text-green-600 hover:underline">Save</button>
                                        <button onClick={() => setIsEditing(false)} className="text-xs text-gray-600 hover:underline">Cancel</button>
                                    </>
                                ) : (
                                    <>
                                        <button onClick={() => setIsEditing(true)} className="text-xs text-purple-600 hover:underline">Edit</button>
                                        <button onClick={handleDelete} className="text-xs text-red-600 hover:underline">Delete</button>
                                    </>
                                )}
                            </div>
                        </div>
                        {isEditing ? (
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className="w-full rounded border px-2 py-1 text-sm"
                                rows={3}
                            />
                        ) : (
                            <div
                                className="text-sm text-gray-600 note-content"
                                dangerouslySetInnerHTML={{ __html: activity.description ?? '' }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
