import React, { createContext, useContext, useState, ReactNode } from 'react';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';

interface ConfirmationOptions {
    title: string;
    description: ReactNode;
    confirmText?: string;
    cancelText?: string;
    variant?: 'default' | 'destructive';
    onConfirm?: () => void;
}

interface ConfirmationContextType {
    confirm: (titleOrOptions: string | ConfirmationOptions, description?: ReactNode) => Promise<boolean>;
}

const ConfirmationContext = createContext<ConfirmationContextType | undefined>(undefined);

export const ConfirmationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<ConfirmationOptions | null>(null);
    const [resolveRef, setResolveRef] = useState<((value: boolean) => void) | null>(null);

    const confirm = (titleOrOptions: string | ConfirmationOptions, description?: ReactNode): Promise<boolean> => {
        let mergedOptions: ConfirmationOptions;

        if (typeof titleOrOptions === 'string') {
            mergedOptions = {
                title: titleOrOptions,
                description: description || '',
            };
        } else {
            mergedOptions = titleOrOptions;
        }

        setOptions(mergedOptions);
        setOpen(true);

        return new Promise<boolean>((resolve) => {
            setResolveRef(() => resolve);
        });
    };

    const handleConfirm = () => {
        if (options?.onConfirm) {
            options.onConfirm();
        }
        if (resolveRef) resolveRef(true);
        setOpen(false);
    };

    const handleCancel = () => {
        if (resolveRef) resolveRef(false);
        setOpen(false);
    };

    return (
        <ConfirmationContext.Provider value={{ confirm }}>
            {children}
            {options && (
                <ConfirmationDialog
                    open={open}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) handleCancel();
                        setOpen(isOpen);
                    }}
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
