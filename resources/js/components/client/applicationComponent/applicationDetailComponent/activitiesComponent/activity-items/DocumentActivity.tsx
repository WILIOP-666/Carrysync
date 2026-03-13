import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { IconAssets } from '@/components/icon-assets';
import { formatUTCDate } from '@/lib/utils/date';

export function DocumentActivity({ activity }: { activity: Activity }) {
    const isDeleted = activity.type === 'document_deleted';

    return (
        <div className={`${isDeleted ? 'opacity-60 italic' : ''}`}>
            <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                        <AvatarFallback>{(activity.user?.name || 'U').charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex justify-between items-center gap-3">
                        <span className="text-sm text-crm-grey-h1 font-medium">{activity.user?.name || 'Unknown User'}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${isDeleted ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                            }`}>
                            {isDeleted ? 'Deleted Documents' : 'Added Documents'}
                        </span>
                    </div>
                </div>
                <span className="text-xs text-gray-500">
                    {formatUTCDate(activity.created_at)}
                </span>
            </div>
            <hr className="w-full" />
            <div className="py-4">
                <div className="mb-2 flex items-center justify-between ">
                    <h4 className="text-sm font-semibold">{activity.attachments?.length || 0} Attachments</h4>
                    {activity.attachments && activity.attachments.length > 1 && (
                        <button
                            onClick={() => window.location.href = `/activities/${activity.id}/attachments/download`}
                            className="text-sm text-blue-600 hover:underline cursor-pointer">
                            Download all
                        </button>
                    )}
                </div>
                <div className="flex flex-wrap gap-2">
                    {activity.attachments?.map((file) => (
                        <div key={file.id} className="flex items-center gap-4 rounded-md border border-crm-stroke-light bg-white px-2 py-2">
                            <div className="flex items-center gap-2">
                                <div className="h-10 w-10 rounded flex items-center justify-center">
                                    <IconAssets
                                        name={(() => {
                                            const ext = file.name.split('.').pop()?.toLowerCase();
                                            if (ext === 'pdf') return 'pdf_primary';
                                            if (ext === 'doc') return 'doc_primary';
                                            if (ext === 'docx') return 'docx_primary';
                                            if (ext === 'xls' || ext === 'xlsx') return 'xls_primary';
                                            return 'pdf_primary';
                                        })()}
                                        className="h-8 w-8"
                                    />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-crm-grey-h2">{file.name}</p>
                                    <p className="text-sm text-crm-grey-h5">{file.size}</p>
                                </div>
                            </div>
                            <a href={file.download_url} className="text-gray-400 hover:text-gray-600">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <path d="M8 2v8m0 0l-3-3m3 3l3-3M3 13h10" stroke="currentColor" strokeWidth="1.5" />
                                </svg>
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
