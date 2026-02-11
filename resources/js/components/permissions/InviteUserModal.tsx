import { useState, useEffect } from "react";
import { IconAssets } from "@/components/icon-assets";
import { usePage } from '@inertiajs/react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { PageProps } from '@inertiajs/core';

interface InviteUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (userData: UserFormData) => void;
    roles: any[];
    branches: any[];
    badgeStyles: Record<string, string>;
    isLoading?: boolean;
}

export interface UserFormData {
    name: string;
    email: string;
    title: string;
    role: string;
    branch: string;
    status: string;
}

export default function InviteUserModal({
    isOpen,
    onClose,
    onSubmit,
    roles = [],
    branches = [],
    badgeStyles = {},
    isLoading = false,
}: InviteUserModalProps) {
    const { errors: serverErrors } = usePage<any>().props;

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

    const [formData, setFormData] = useState<UserFormData>({
        name: "",
        email: "",
        title: "",
        role: "",
        branch: "",
        status: "Pending",
    });

    const [errors, setErrors] = useState<Partial<UserFormData>>({});

    const statuses = ["Active", "Inactive", "Pending"];

    const handleChange = (
        field: string, value: string
    ) => {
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
            // handleClose(); // Removed: Parent handles closing on success
        }
    };

    const handleClose = () => {
        setFormData({
            name: "",
            email: "",
            title: "",
            role: "",
            branch: "",
            status: "Pending",
        });
        setErrors({});
        onClose();
    };

    if (!isOpen) return null;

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
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <IconAssets name="send-01" className="w-5 h-5 text-[#4747A4]" />
                        <h2 className="text-xl font-semibold text-gray-800">
                            Invite New User
                        </h2>
                    </div>
                    <button
                        onClick={handleClose}
                        className="text-gray-400 hover:text-gray-600 transition"
                    >
                        <IconAssets name="Round close" className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="space-y-4">
                        {/* Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Enter full name"
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.name || serverErrors.name ? "border-red-500" : "border-gray-300"
                                    }`}
                            />
                            {(errors.name || serverErrors.name) && (
                                <p className="text-red-500 text-xs mt-1">{errors.name || serverErrors.name}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder="user@example.com"
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.email || serverErrors.email ? "border-red-500" : "border-gray-300"
                                    }`}
                            />
                            {(errors.email || serverErrors.email) && (
                                <p className="text-red-500 text-xs mt-1">{errors.email || serverErrors.email}</p>
                            )}
                        </div>

                        {/* Title */}
                        <div>
                            <label
                                htmlFor="title"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Job Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="e.g., Manager, Clerk, Editor"
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.title || serverErrors.title ? "border-red-500" : "border-gray-300"
                                    }`}
                            />
                            {(errors.title || serverErrors.title) && (
                                <p className="text-red-500 text-xs mt-1">{errors.title || serverErrors.title}</p>
                            )}
                        </div>

                        {/* Role */}
                        <div>
                            <label
                                htmlFor="role"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Role <span className="text-red-500">*</span>
                            </label>
                            <Select
                                value={formData.role}
                                onValueChange={(value) => handleChange('role', value === 'unselected_role_placeholder' ? '' : value)}
                            >
                                <SelectTrigger className={`w-full ${errors.role || serverErrors.role ? "border-red-500" : "border-gray-300"}`}>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unselected_role_placeholder">
                                        <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">
                                            Select a role
                                        </span>
                                    </SelectItem>
                                    {roles.map((role) => {
                                        const color = role.color || 'gray';
                                        return (
                                            <SelectItem key={role.id || role.role_name} value={role.role_name}>
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles[color] || "bg-gray-100 text-gray-700"}`}>
                                                    {role.role_name}
                                                </span>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                            {(errors.role || serverErrors.role) && (
                                <p className="text-red-500 text-xs mt-1">{errors.role || serverErrors.role}</p>
                            )}
                        </div>

                        {/* Branch */}
                        <div>
                            <label
                                htmlFor="branch"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Branch <span className="text-red-500">*</span>
                            </label>
                            <Select
                                value={formData.branch}
                                onValueChange={(value) => handleChange('branch', value === 'unselected_branch_placeholder' ? '' : value)}
                            >
                                <SelectTrigger className={`w-full ${errors.branch || serverErrors.branch ? "border-red-500" : "border-gray-300"}`}>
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
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles[color] || "bg-gray-100 text-gray-700"}`}>
                                                    {branch.office_name}
                                                </span>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                            {(errors.branch || serverErrors.branch) && (
                                <p className="text-red-500 text-xs mt-1">{errors.branch || serverErrors.branch}</p>
                            )}
                        </div>

                        {/* Status */}
                        <div>
                            <label
                                htmlFor="status"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Status <span className="text-red-500">*</span>
                            </label>
                            <Select
                                value={formData.status}
                                onValueChange={(value) => handleChange('status', value === 'unselected_status_placeholder' ? '' : value)}
                            >
                                <SelectTrigger className={`w-full ${errors.status || serverErrors.status ? "border-red-500" : "border-gray-300"}`}>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unselected_status_placeholder">
                                        <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">
                                            Select status
                                        </span>
                                    </SelectItem>
                                    {statuses.map((status) => {
                                        const colorMap: Record<string, string> = {
                                            'Active': 'green',
                                            'Pending': 'orange',
                                            'Inactive': 'red'
                                        };
                                        const color = colorMap[status] || 'gray';
                                        return (
                                            <SelectItem key={status} value={status}>
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${badgeStyles[color] || "bg-gray-100 text-gray-700"}`}>
                                                    {status}
                                                </span>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                            {(errors.status || serverErrors.status) && (
                                <p className="text-red-500 text-xs mt-1">{errors.status || serverErrors.status}</p>
                            )}
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                        {(Object.keys(errors).length > 0 || Object.keys(serverErrors).length > 0) && (
                            <p className="text-red-500 text-sm mr-auto sm:mr-4">
                                Please fill in all required fields or fix errors.
                            </p>
                        )}
                        <div className="flex gap-3 w-full sm:w-auto">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isLoading}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition flex-1 sm:flex-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`px-4 py-2 bg-[#4747A4] text-white rounded-md hover:bg-[#3F3F94] transition flex items-center justify-center gap-2 flex-1 sm:flex-none ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <IconAssets name="send-01" className="w-4 h-4" />
                                Send Invitation
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}