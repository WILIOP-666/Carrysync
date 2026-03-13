import { useState, useEffect } from "react";
import { IconAssets } from "@/components/icon-assets";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePage } from '@inertiajs/react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface EditUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (userData: UserFormData) => void;
    onTriggerDeactivation: (onConfirm: (assigneeId: number | null) => void, onCancel: () => void) => void;
    roles: any[];
    branches: any[];
    badgeStyles: Record<string, string>;
    isLoading?: boolean;
    initialData?: UserFormData | null;
}

export interface UserFormData {
    name: string;
    email: string;
    title: string;
    role: string;
    branch: string;
    status: string;
    assignee_id?: number | null;
}

export default function EditUserModal({
    isOpen,
    onClose,
    onSubmit,
    onTriggerDeactivation,
    roles = [],
    branches = [],
    badgeStyles = {},
    isLoading = false,
    initialData = null,
}: EditUserModalProps) {
    const { errors: serverErrors } = usePage<any>().props;

    // Lock body scroll and reset state when modal is open
    useEffect(() => {
        if (isOpen) {
            const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
            document.body.style.paddingRight = `${scrollbarWidth}px`;
            document.body.style.overflow = 'hidden';

            // Wipe stale React state on open, or set to initial data if available
            if (initialData) {
                setFormData({
                    ...initialData,
                    assignee_id: null,
                });
            } else {
                setFormData({
                    name: "",
                    email: "",
                    title: "",
                    role: "",
                    branch: "",
                    status: "Active",
                    assignee_id: null,
                });
            }

            setErrors({});
        } else {
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
        }

        return () => {
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
        };
    }, [isOpen, initialData]);

    const [formData, setFormData] = useState<UserFormData>(initialData ? {
        ...initialData,
        assignee_id: null,
    } : {
        name: "",
        email: "",
        title: "",
        role: "",
        branch: "",
        status: "Active",
        assignee_id: null,
    });

    const [errors, setErrors] = useState<Partial<UserFormData>>({});

    const handleChange = (
        field: string, value: string
    ) => {
        // Intercept deactivation if switching from non-Inactive to Inactive
        if (field === 'status' && value === 'Inactive' && formData.status !== 'Inactive') {
            const previousStatus = formData.status;
            onTriggerDeactivation(
                (assigneeId) => {
                    setFormData(prev => ({ ...prev, status: 'Inactive', assignee_id: assigneeId }));
                },
                () => {
                    // On cancel, revert status
                    setFormData(prev => ({ ...prev, status: previousStatus }));
                }
            );
            return;
        }

        if (field === 'status' && value !== 'Inactive') {
            setFormData((prev) => ({ ...prev, status: value, assignee_id: null }));
            return;
        }

        setFormData((prev) => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field as keyof UserFormData]) {
            setErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { name, value } = e.target;
        handleChange(name, value);
    };

    const validateForm = (): boolean => {
        const newErrors: Partial<UserFormData> = {};

        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Invalid email format";
        }
        if (!formData.title.trim()) newErrors.title = "Title is required";
        if (!formData.role) newErrors.role = "Role is required";
        if (!formData.branch) newErrors.branch = "Branch is required";
        if (!formData.status) newErrors.status = "Status is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onSubmit(formData);
        }
    };

    const handleClose = () => {
        setErrors({});
        onClose();
    };

    if (!isOpen) return null;

    const isPendingOrExpired = formData.status === 'Pending' || formData.status === 'Expired';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={handleClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-crm-stroke-hard">
                    <div className="flex items-center gap-2">
                        <IconAssets name="Edit" className="w-5 h-5 text-crm-primary-normal" />
                        <h2 className="text-xl font-semibold text-crm-grey-h1">
                            Edit User
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-crm-grey-muted-text hover:text-crm-grey-h1 transition"
                    >
                        <IconAssets name="Round close" className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="space-y-6">
                        {/* Name */}
                        <div className="relative">
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-crm-grey-h2 mb-1"
                            >
                                Full Name <span className="text-crm-danger-500">*</span>
                            </label>
                            <Input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Enter full name"
                                className={`w-full px-3 h-9 shadow-none border rounded-md focus:ring-1 focus:ring-crm-primary-normal focus:outline-none focus:border-crm-primary-normal ${errors.name || serverErrors.name ? "border-crm-danger-500" : "border-crm-stroke-hard"
                                    }`}
                            />
                            {(errors.name || serverErrors.name) && (
                                <p className="absolute -bottom-5 left-0 text-crm-danger-500 text-xs">{errors.name || serverErrors.name}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="relative">
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-crm-grey-h2 mb-1"
                            >
                                Email Address <span className="text-crm-danger-500">*</span>
                            </label>
                            <Input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder="user@example.com"
                                className={`w-full px-3 h-9 shadow-none border rounded-md focus:ring-1 focus:ring-crm-primary-normal focus:outline-none focus:border-crm-primary-normal ${errors.email || serverErrors.email ? "border-crm-danger-500" : "border-crm-stroke-hard"
                                    }`}
                            />
                            {(errors.email || serverErrors.email) && (
                                <p className="absolute -bottom-5 left-0 text-crm-danger-500 text-xs">{errors.email || serverErrors.email}</p>
                            )}
                        </div>

                        {/* Title */}
                        <div className="relative">
                            <label
                                htmlFor="title"
                                className="block text-sm font-medium text-crm-grey-h2 mb-1"
                            >
                                Job Title <span className="text-crm-danger-500">*</span>
                            </label>
                            <Input
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="e.g., Manager, Clerk, Editor"
                                className={`w-full px-3 h-9 shadow-none border rounded-md focus:ring-1 focus:ring-crm-primary-normal focus:outline-none focus:border-crm-primary-normal ${errors.title || serverErrors.title ? "border-crm-danger-500" : "border-crm-stroke-hard"
                                    }`}
                            />
                            {(errors.title || serverErrors.title) && (
                                <p className="absolute -bottom-5 left-0 text-crm-danger-500 text-xs">{errors.title || serverErrors.title}</p>
                            )}
                        </div>

                        {/* Role */}
                        <div className="relative">
                            <label
                                htmlFor="role"
                                className="block text-sm font-medium text-crm-grey-h2 mb-1"
                            >
                                Role <span className="text-crm-danger-500">*</span>
                            </label>
                            <Select
                                value={formData.role || 'unselected_role_placeholder'}
                                onValueChange={(value) => handleChange('role', value === 'unselected_role_placeholder' ? '' : value)}
                            >
                                <SelectTrigger className={`w-full ${errors.role || serverErrors.role ? "border-crm-danger-500" : "border-crm-stroke-hard"}`}>
                                    <div className="flex items-center gap-1">
                                        {!formData.role ? (
                                            <span className="px-3 py-1 rounded-full text-xs bg-crm-grey-backdrop text-crm-grey-h2">
                                                No Role
                                            </span>
                                        ) : (
                                            <span className={`px-3 py-1 rounded-full text-xs ${badgeStyles[roles.find(r => r.role_name === formData.role)?.color || 'gray'] || "bg-crm-grey-backdrop text-crm-grey-h2"}`}>
                                                {formData.role}
                                            </span>
                                        )}
                                    </div>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unselected_role_placeholder">
                                        <span className="px-3 py-1 rounded-full text-xs bg-crm-grey-backdrop text-crm-grey-h2">
                                            No Role
                                        </span>
                                    </SelectItem>
                                    {roles.map((role) => {
                                        const color = role.color || 'gray';
                                        return (
                                            <SelectItem key={role.id || role.role_name} value={role.role_name}>
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles[color] || "bg-gray-100 text-crm-grey-h2"}`}>
                                                    {role.role_name}
                                                </span>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                            {(errors.role || serverErrors.role) && (
                                <p className="absolute -bottom-5 left-0 text-crm-danger-500 text-xs">{errors.role || serverErrors.role}</p>
                            )}
                        </div>

                        {/* Branch */}
                        <div className="relative">
                            <label
                                htmlFor="branch"
                                className="block text-sm font-medium text-crm-grey-h2 mb-1"
                            >
                                Branch <span className="text-crm-danger-500">*</span>
                            </label>
                            <Select
                                value={formData.branch}
                                onValueChange={(value) => handleChange('branch', value === 'unselected_branch_placeholder' ? '' : value)}
                            >
                                <SelectTrigger className={`w-full ${errors.branch || serverErrors.branch ? "border-crm-danger-500" : "border-crm-stroke-hard"}`}>
                                    <SelectValue placeholder="Select a branch" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unselected_branch_placeholder">
                                        <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">
                                            Select a branch
                                        </span>
                                    </SelectItem>
                                    {branches.map((branch) => {
                                        const color = branch.color || 'gray';
                                        return (
                                            <SelectItem key={branch.id || branch.office_name} value={branch.office_name}>
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles[color] || "bg-gray-100 text-crm-grey-h2"}`}>
                                                    {branch.office_name}
                                                </span>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                            {(errors.branch || serverErrors.branch) && (
                                <p className="absolute -bottom-5 left-0 text-crm-danger-500 text-xs">{errors.branch || serverErrors.branch}</p>
                            )}
                        </div>

                        {/* Status */}
                        <div className="relative">
                            <label
                                htmlFor="status"
                                className="block text-sm font-medium text-crm-grey-h2 mb-1"
                            >
                                Status <span className="text-crm-danger-500">*</span>
                            </label>
                            <Select
                                value={isPendingOrExpired ? "Expired" : formData.status}
                                disabled={isPendingOrExpired}
                                onValueChange={(value) => handleChange('status', value)}
                            >
                                <SelectTrigger className={`w-full ${isPendingOrExpired ? 'cursor-not-allowed' : 'cursor-pointer'} ${errors.status || serverErrors.status ? "border-crm-danger-500" : "border-crm-stroke-hard"}`}>
                                    <div className="flex items-center gap-1">
                                        <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles[isPendingOrExpired ? (formData.status === 'Pending' ? 'yellow' : 'red') : (formData.status === 'Inactive' ? 'red' : 'green')] || "bg-gray-100 text-gray-700"}`}>
                                            {isPendingOrExpired ? "Expired" : formData.status}
                                        </span>
                                    </div>
                                </SelectTrigger>
                                <SelectContent>
                                    {isPendingOrExpired ? (
                                        <SelectItem value="Expired">
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles['red']} || "bg-gray-100 text-gray-700"`}>
                                                Expired
                                            </span>
                                        </SelectItem>
                                    ) : (
                                        <>
                                            <SelectItem value="Active">
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles['green']} || "bg-gray-100 text-gray-700"`}>
                                                    Active
                                                </span>
                                            </SelectItem>
                                            <SelectItem value="Inactive">
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles['red']} || "bg-gray-100 text-gray-700"`}>
                                                    Inactive
                                                </span>
                                            </SelectItem>
                                        </>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="relative flex flex-col sm:flex-row items-center justify-end gap-3 mt-8 pt-6 border-t border-crm-stroke-hard">
                        {/* Error Message */}
                        {(Object.keys(errors).length > 0 || Object.keys(serverErrors).length > 0) && (
                            <p className="absolute left-0 top-6 text-crm-danger-500 text-xs w-full sm:w-auto max-w-[30%] leading-tight break-words">
                                Please fill in all required fields or fix errors.
                            </p>
                        )}
                        <div className="flex gap-3 w-full sm:w-auto ml-auto">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleClose}
                                disabled={isLoading}
                                className="flex-1 sm:flex-none w-full sm:w-auto text-crm-grey-h2 hover:bg-crm-grey-background focus:ring-crm-primary-normal shadow-sm"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="flex-1 sm:flex-none w-full sm:w-auto bg-crm-primary-normal hover:bg-crm-primary-hover focus:ring-crm-primary-normal text-white shadow-sm"
                            >
                                {isLoading ? 'Saving...' : 'Save'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
