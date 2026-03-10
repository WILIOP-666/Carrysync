import { useState, useEffect } from "react";
import { IconAssets } from "@/components/icon-assets";
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface User {
    id: number;
    name: string;
    avatar?: string;
    branch?: { label: string };
}

interface MakeUserInactiveModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (assigneeId: number | null) => void;
    users: User[];
    userToDeactivate: User | null;
    isLoading?: boolean;
}

export default function MakeUserInactiveModal({
    isOpen,
    onClose,
    onConfirm,
    users,
    userToDeactivate,
    isLoading = false,
}: MakeUserInactiveModalProps) {
    // Lock body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
            document.body.style.paddingRight = `${scrollbarWidth}px`;
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
        }

        return () => {
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
        };
    }, [isOpen]);

    const [selectedOption, setSelectedOption] = useState<'assign' | 'ignore'>('assign');
    const [selectedAssignee, setSelectedAssignee] = useState<string>("");

    // Reset state when modal opens
    useEffect(() => {
        if (isOpen) {
            setSelectedOption('assign');
            setSelectedAssignee("");
        }
    }, [isOpen]);

    const handleConfirm = () => {
        if (selectedOption === 'assign' && !selectedAssignee) {
            return; // Validate selection
        }
        const assigneeId = selectedOption === 'assign' ? parseInt(selectedAssignee) : null;
        onConfirm(assigneeId);
    };

    // Filter potential assignees:
    // 1. Exclude the user being deactivated
    // 2. Ideally should be from the same branch (optional, but good UX)
    const availableAssignees = users.filter(u =>
        u.id !== userToDeactivate?.id &&
        (userToDeactivate?.branch?.label ? u.branch?.label === userToDeactivate.branch.label : true)
    );

    if (!isOpen || !userToDeactivate) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-crm-stroke-hard">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Make <span className="font-bold">{userToDeactivate.name}</span> Inactive
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-crm-grey-h2 transition"
                    >
                        <IconAssets name="Round close" className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Option 1: Select Assignee */}
                    <div className="flex items-start gap-3">
                        <div className="pt-1">
                            <input
                                type="radio"
                                id="option-assign"
                                name="inactive-action"
                                value="assign"
                                checked={selectedOption === 'assign'}
                                onChange={() => setSelectedOption('assign')}
                                className="w-5 h-5 text-crm-primary-normal border-crm-stroke-hard focus:ring-crm-primary-normal"
                            />
                        </div>
                        <div className="flex-1 space-y-3">
                            <label htmlFor="option-assign" className="block font-medium text-crm-grey-h2 cursor-pointer">
                                Select a New Assignee
                            </label>

                            <Select
                                value={selectedAssignee}
                                onValueChange={setSelectedAssignee}
                                disabled={selectedOption !== 'assign'}
                            >
                                <SelectTrigger className={`w-full ${selectedOption === 'assign' && !selectedAssignee ? 'border-crm-stroke-hard' : 'border-crm-stroke-hard'}`}>
                                    <SelectValue placeholder="Select Assignee" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableAssignees.length > 0 ? (
                                        availableAssignees.map((user) => (
                                            <SelectItem key={user.id} value={user.id.toString()}>
                                                <div className="flex items-center gap-2">
                                                    {user.avatar ? (
                                                        <img src={user.avatar} alt={user.name} className="w-5 h-5 rounded-full object-cover" />
                                                    ) : (
                                                        <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold text-crm-grey-h2">
                                                            {user.name.charAt(0)}
                                                        </div>
                                                    )}
                                                    {user.name}
                                                    <span className="text-gray-400 text-xs ml-auto">
                                                        {user.branch?.label}
                                                    </span>
                                                </div>
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <div className="p-2 text-sm text-gray-500 text-center">No other users in this branch</div>
                                    )}
                                </SelectContent>
                            </Select>

                            <p className="text-sm text-gray-500 italic">
                                This will assign User's Clients, Applications, Open Tasks, and Upcoming Appointments to the new selected User of the same office or to the Owner if nothing is selected.
                            </p>
                        </div>
                    </div>

                    {/* Option 2: Ignore */}
                    <div className="flex items-center gap-3">
                        <div className="">
                            <input
                                type="radio"
                                id="option-ignore"
                                name="inactive-action"
                                value="ignore"
                                checked={selectedOption === 'ignore'}
                                onChange={() => setSelectedOption('ignore')}
                                className="w-5 h-5 text-crm-primary-normal border-crm-stroke-hard focus:ring-crm-primary-normal"
                            />
                        </div>
                        <label htmlFor="option-ignore" className="block font-medium text-crm-grey-h2 cursor-pointer">
                            Ignore
                        </label>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 p-6 border-t border-crm-stroke-hard bg-crm-selected-table">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleConfirm}
                        disabled={isLoading || (selectedOption === 'assign' && !selectedAssignee)}
                    >
                        Save
                    </Button>
                </div>
            </div>
        </div>
    );
}
