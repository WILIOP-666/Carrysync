import { AlertCircle, X } from 'lucide-react';

export interface NotificationState {
    type: 'success' | 'error';
    message: string;
}

interface BannerNotificationProps {
    notification: NotificationState | null;
    onClose: () => void;
}

// Banner Notification (Unified: Success & Error)
const BannerNotification = ({
    notification,
    onClose
}: BannerNotificationProps) => {
    if (!notification) return null;

    const isError = notification.type === 'error';
    const bgColor = isError ? 'bg-[#EF4444]' : 'bg-[#4CAF50]'; // Red or Green

    return (
        <div className="fixed top-0 right-0 left-0 md:left-64 z-[150] animate-in slide-in-from-top duration-300">
            <div className={`${bgColor} h-14 px-6 md:px-8 flex items-center justify-between shadow-md transition-colors duration-300`}>
                <div className="flex items-center gap-3">
                    {isError && <AlertCircle className="size-5 text-white/90" />}
                    <span className="font-medium text-white text-[15px] tracking-wide">
                        {notification.message}
                    </span>
                </div>
                <button
                    onClick={onClose}
                    className="p-1.5 hover:bg-white/20 rounded-full transition-colors focus:outline-none"
                >
                    <X className="size-5 text-white" />
                </button>
            </div>
        </div>
    );
};

export default BannerNotification;
