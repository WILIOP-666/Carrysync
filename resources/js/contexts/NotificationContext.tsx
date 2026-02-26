import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import { usePage } from '@inertiajs/react';

interface NotificationContextType {
    showNotification: (type: 'success' | 'error', message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { flash } = usePage<any>().props;
    const [notification, setNotification] = useState<NotificationState | null>(null);

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        const timer = setTimeout(() => setNotification(null), 5000);
        return () => clearTimeout(timer);
    };

    // Handle Inertia Flash messages
    useEffect(() => {
        if (flash?.success) {
            showNotification('success', flash.success);
        } else if (flash?.error) {
            showNotification('error', flash.error);
        }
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
