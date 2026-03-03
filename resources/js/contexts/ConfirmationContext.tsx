import React, { createContext, useContext, useState, ReactNode } from 'react';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';

interface ConfirmationOptions {
    title: string;
    description: ReactNode;
    confirmText?: string;
    cancelText?: string;
    variant?: 'default' | 'destructive';
    onConfirm: () => void;
}

interface ConfirmationContextType {
    confirm: (options: ConfirmationOptions) => void;
}

const ConfirmationContext = createContext<ConfirmationContextType | undefined>(undefined);

export const ConfirmationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<ConfirmationOptions | null>(null);

    const confirm = (newOptions: ConfirmationOptions) => {
        setOptions(newOptions);
        setOpen(true);
    };

    const handleConfirm = () => {
        if (options?.onConfirm) {
            options.onConfirm();
        }
        setOpen(false);
    };

    return (
        <ConfirmationContext.Provider value={{ confirm }}>
            {children}
            {options && (
                <ConfirmationDialog
                    open={open}
                    onOpenChange={setOpen}
                    title={options.title}
                    description={options.description}
                    onConfirm={handleConfirm}
                    confirmText={options.confirmText}
                    cancelText={options.cancelText}
                    variant={options.variant}
                />
            )}
        </ConfirmationContext.Provider>
    );
};

export const useConfirmation = () => {
    const context = useContext(ConfirmationContext);
    if (context === undefined) {
        throw new Error('useConfirmation must be used within a ConfirmationProvider');
    }
    return context;
};
