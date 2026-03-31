import React, { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import { usePage } from '@inertiajs/react';

interface NotificationContextType {
    showNotification: (type: 'success' | 'error', message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { props } = usePage<{
        flash?: {
            success?: string;
            error?: string;
        };
    }>();
    const flash = props?.flash;
    const [notification, setNotification] = useState<NotificationState | null>(null);
    const lastFlashRef = useRef<string | null>(
        typeof window !== 'undefined'
            ? sessionStorage.getItem('last_flash_notification')
            : null,
    );

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        const timer = setTimeout(() => setNotification(null), 5000);
        return () => clearTimeout(timer);
    };

    // Handle Inertia Flash messages
    useEffect(() => {
        const nextFlash =
            flash?.success
                ? { type: 'success' as const, message: flash.success }
                : flash?.error
                  ? { type: 'error' as const, message: flash.error }
                  : null;

        if (!nextFlash) return;

        // Always show error messages (no deduplication for errors)
        // Only deduplicate success messages
        if (nextFlash.type === 'success') {
            const key = `${nextFlash.type}:${nextFlash.message}`;
            const lastKey =
                lastFlashRef.current ??
                (typeof window !== 'undefined'
                    ? sessionStorage.getItem('last_flash_notification')
                    : null);
            if (lastKey === key) return;

            lastFlashRef.current = key;
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('last_flash_notification', key);
            }
        }

        showNotification(nextFlash.type, nextFlash.message);
    }, [flash]);

    return (
        <NotificationContext.Provider value={{ showNotification }}>
            {children}
            <BannerNotification
                notification={notification}
                onClose={() => setNotification(null)}
            />
        </NotificationContext.Provider>
    );
};

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return context;
};
