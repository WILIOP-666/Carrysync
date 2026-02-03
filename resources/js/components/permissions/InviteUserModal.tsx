import { useState } from "react";
import { IconAssets } from "@/components/icon-assets";

interface InviteUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (userData: UserFormData) => void;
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
}: InviteUserModalProps) {
    const [formData, setFormData] = useState<UserFormData>({
        name: "",
        email: "",
        title: "",
        role: "",
        branch: "",
        status: "Pending",
    });

    const [errors, setErrors] = useState<Partial<UserFormData>>({});

    // Form options
    const roles = ["Superadmin", "Admin", "Manager", "Staff", "Editor", "Viewer"];
    const branches = [
        "Head Office",
        "Home Branch",
        "Kathmandu",
        "Pokhara",
        "Nepalgunj",
        "Birgunj",
    ];
    const statuses = ["Active", "Inactive", "Pending"];

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name as keyof UserFormData]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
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
            handleClose();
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
                className="absolute inset-0 bg-black bg-opacity-50"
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
                                onChange={handleChange}
                                placeholder="Enter full name"
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.name ? "border-red-500" : "border-gray-300"
                                    }`}
                            />
                            {errors.name && (
                                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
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
                                onChange={handleChange}
                                placeholder="user@example.com"
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.email ? "border-red-500" : "border-gray-300"
                                    }`}
                            />
                            {errors.email && (
                                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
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
                                onChange={handleChange}
                                placeholder="e.g., Manager, Clerk, Editor"
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.title ? "border-red-500" : "border-gray-300"
                                    }`}
                            />
                            {errors.title && (
                                <p className="text-red-500 text-xs mt-1">{errors.title}</p>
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
                            <select
                                id="role"
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.role ? "border-red-500" : "border-gray-300"
                                    }`}
                            >
                                <option value="">Select a role</option>
                                {roles.map((role) => (
                                    <option key={role} value={role}>
                                        {role}
                                    </option>
                                ))}
                            </select>
                            {errors.role && (
                                <p className="text-red-500 text-xs mt-1">{errors.role}</p>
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
                            <select
                                id="branch"
                                name="branch"
                                value={formData.branch}
                                onChange={handleChange}
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.branch ? "border-red-500" : "border-gray-300"
                                    }`}
                            >
                                <option value="">Select a branch</option>
                                {branches.map((branch) => (
                                    <option key={branch} value={branch}>
                                        {branch}
                                    </option>
                                ))}
                            </select>
                            {errors.branch && (
                                <p className="text-red-500 text-xs mt-1">{errors.branch}</p>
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
                            <select
                                id="status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#4747A4] focus:border-transparent ${errors.status ? "border-red-500" : "border-gray-300"
                                    }`}
                            >
                                <option value="">Select status</option>
                                {statuses.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                            {errors.status && (
                                <p className="text-red-500 text-xs mt-1">{errors.status}</p>
                            )}
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-[#4747A4] text-white rounded-md hover:bg-[#3F3F94] transition flex items-center gap-2"
                        >
                            <IconAssets name="send-01" className="w-4 h-4" />
                            Send Invitation
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}