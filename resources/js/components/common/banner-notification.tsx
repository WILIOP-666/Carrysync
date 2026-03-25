import { AlertCircle, X } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';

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
    // get sidebar state
    const { state, isMobile } = useSidebar();

    if (!notification) return null;

    const isError = notification.type === 'error';
    const bgColor = isError ? 'bg-[#EF4444]' : 'bg-[#4CAF50]'; // Red or Green

    // new banner notification
    const leftMargin = isMobile ? 'left-0' : (state === 'expanded' ? 'md:left-[220px]' : 'md:left-[55px]');

    return (
        <div className={`fixed top-[50px] right-0 ${leftMargin} z-50 animate-in slide-in-from-top duration-300 transition-all`}>
            <div className={`${bgColor} h-15 px-6 md:px-8 flex items-center justify-between shadow-md transition-colors duration-300`}>
                <div className="flex items-center gap-3">
                    {isError && <AlertCircle className="size-5 text-white/90" />}
                    <span className="font-medium text-white text-[15px] tracking-wide">
                        {notification.message}
                    </span>
                </div>
                <button
                    onClick={onClose}
                    className="p-1.5 hover:bg-white/20 rounded-full transition-colors focus:outline-none">
                    <X className="size-5 text-white" />
                </button>
            </div>
        </div>
    );
};

export default BannerNotification;
