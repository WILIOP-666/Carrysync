import { useState, useRef, useEffect } from 'react';
import { Activity } from '@/pages/clients/applicationTab/applicationDetail/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatUTCDate } from '@/lib/utils/date';
import { Mail } from 'lucide-react';
import { IconAssets } from '@/components/icon-assets';

interface ContactMetadata {
    id: string;
    name: string;
    email: string;
    type: string;
    avatar?: string;
}

export function EmailActivity({ activity }: { activity: Activity }) {
    const [showFull, setShowFull] = useState(false);
    const [canExpand, setCanExpand] = useState(false);
    const descriptionRef = useRef<HTMLDivElement>(null);

    const toRecipients: ContactMetadata[] = activity.metadata?.to_recipients || [];
    const ccRecipients: ContactMetadata[] = activity.metadata?.cc_recipients || [];
    
    // Fallback for legacy data if metadata structure is different
    const legacyRecipients: string[] = activity.metadata?.recipients || [];

    useEffect(() => {
        // Detect if content exceeds 4 lines
        if (descriptionRef.current && !showFull) {
            const isOverflowing = descriptionRef.current.scrollHeight > descriptionRef.current.clientHeight;
            setCanExpand(isOverflowing);
        }
    }, [activity.description, showFull]);

    return (
        <div className="flex flex-col">
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6 border border-gray-100 shadow-sm">
                        {activity.user?.avatar && <AvatarImage src={activity.user.avatar} alt={activity.user.name} />}
                        <AvatarFallback className="bg-crm-primary-normal/10 text-crm-primary-normal text-[10px]">
                            {(activity.user?.name || 'U').charAt(0)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-crm-grey-h1">{activity.user?.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600">
                            sent an email
                        </span>
                    </div>
                </div>
                <span className="text-xs text-crm-grey-h3 font-normal">
                    {formatUTCDate(activity.created_at)}
                </span>
            </div>

            {/* Separator */}
            <hr className="w-full border-gray-100 mb-3" />

            {/* Email Details */}
            <div className="flex flex-col gap-2.5">
                {/* Subject */}
                <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center h-5 w-5 rounded bg-gray-50 border border-gray-100 shrink-0">
                        <Mail className="h-3 w-3 text-crm-grey-h3" />
                    </div>
                    <div className="flex items-baseline gap-1.5 overflow-hidden">
                        <span className="text-sm text-crm-grey-h3 shrink-0">Sub:</span>
                        <span className="text-sm font-bold text-crm-grey-h1 truncate">{activity.title}</span>
                    </div>
                </div>

                {/* To Recipients */}
                {(toRecipients.length > 0 || legacyRecipients.length > 0) && (
                    <div className="flex items-start gap-2">
                        <span className="text-sm text-crm-grey-h3 w-6 shrink-0 mt-0.5">To:</span>
                        <div className="flex flex-wrap gap-1.5">
                            {toRecipients.length > 0 ? (
                                toRecipients.map((contact) => (
                                    <RecipientChip key={contact.id} contact={contact} />
                                ))
                            ) : (
                                legacyRecipients.map((email, i) => (
                                    <div key={i} className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-xs text-crm-grey-h2">
                                        {email}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* CC Recipients */}
                {ccRecipients.length > 0 && (
                    <div className="flex items-start gap-2">
                        <span className="text-sm text-crm-grey-h3 w-6 shrink-0 mt-0.5">CC:</span>
                        <div className="flex flex-wrap gap-1.5">
                            {ccRecipients.map((contact) => (
                                <RecipientChip key={contact.id} contact={contact} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Message Content */}
                <div className="mt-1">
                    <div 
                        ref={descriptionRef}
                        className={`text-sm text-crm-grey-h2 leading-relaxed transition-all duration-300 ${!showFull ? 'line-clamp-4' : ''}`}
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

                {/* Attachments */}
                {activity.attachments && activity.attachments.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {activity.attachments.map((file) => (
                            <div key={file.id} className="flex items-center gap-4 rounded-md border border-crm-stroke-light bg-white px-2 py-2 shadow-sm transition-all hover:border-crm-primary-normal/30">
                                <div className="flex items-center gap-2">
                                    <div className="h-10 w-10 flex items-center justify-center shrink-0">
                                        <IconAssets
                                            name={(() => {
                                                const ext = file.name.split('.').pop()?.toLowerCase();
                                                if (ext === 'pdf') return 'pdf_primary';
                                                if (ext === 'doc' || ext === 'docx') return 'docx_primary';
                                                if (ext === 'xls' || ext === 'xlsx') return 'xls_primary';
                                                return 'pdf_primary';
                                            })()}
                                            className="h-8 w-8"
                                        />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-medium text-crm-grey-h2 max-w-[120px] truncate">{file.name}</p>
                                        <p className="text-[10px] text-crm-grey-h5">{file.size}</p>
                                    </div>
                                </div>
                                <a 
                                    href={file.download_url} 
                                    className="text-gray-400 hover:text-crm-primary-normal transition-colors"
                                    title="Download"
                                >
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                        <path d="M8 2v8m0 0l-3-3m3 3l3-3M3 13h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </a>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function RecipientChip({ contact }: { contact: ContactMetadata }) {
    return (
        <div className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-1.5 py-0.5 shadow-sm transition-all hover:border-crm-primary-normal/30">
            <Avatar className="h-4 w-4 border border-gray-50">
                {contact.avatar && <AvatarImage src={contact.avatar} alt={contact.name} />}
                <AvatarFallback className="bg-gray-100 text-[8px] text-gray-500 font-bold uppercase">
                    {contact.name.charAt(0)}
                </AvatarFallback>
            </Avatar>
            <span className="text-xs font-medium text-crm-grey-h2">{contact.name}</span>
        </div>
    );
}
