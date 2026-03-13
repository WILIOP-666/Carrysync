import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import { usePage } from '@inertiajs/react';

interface NotificationContextType {
    showNotification: (type: 'success' | 'error', message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { props } = usePage<any>();
    const [notification, setNotification] = useState<NotificationState | null>(null);

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        const timer = setTimeout(() => setNotification(null), 5000);
        return () => clearTimeout(timer);
    };

    // Handle Inertia Flash messages
    useEffect(() => {
        let hasFlashed = false;

        if (props.flash?.success) {
            showNotification('success', props.flash.success);
            hasFlashed = true;
        } else if (props.flash?.error) {
            showNotification('error', props.flash.error);
            hasFlashed = true;
        }

        // Deep-clean Inertia's history state cache to permanently eradicate "Back" button ghost notifications.
        if (hasFlashed && window.history.state) {
            const state = window.history.state;
            if (state && state.page && state.page.props && state.page.props.flash) {
                // Wipe the flash props safely out of the cloned state object
                const clonedProps = { ...state.page.props };
                clonedProps.flash = { success: null, error: null };

                // Construct a new history state and force overwrite the current timeline entry
                const newState = {
                    ...state,
                    page: {
                        ...state.page,
                        props: clonedProps
                    }
                };

                window.history.replaceState(newState, '', window.location.href);
            }

            // Also nullify natively on the current component cycle
            props.flash.success = null;
            props.flash.error = null;
        }
    }, [props.flash]);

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
