import React, { useState, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface User {
    id: number;
    name: string;
}

interface ResetPasswordFormProps {
    user: User;
}

export default function ResetPasswordForm({ user }: ResetPasswordFormProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const { data, setData, put, processing, errors, reset } = useForm({
        new_password: '',
        new_password_confirmation: '',
    });

    const getPasswordStrength = (password: string) => {
        if (!password) return { label: '', score: 0, color: 'bg-gray-200' };
        
        let score = 0;
        if (password.length >= 8) score += 1;
        if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
        if (/[^A-Za-z0-9]/.test(password)) score += 1;

        if (score === 1) return { label: 'Weak', score: 33, color: 'bg-red-500' };
        if (score === 2) return { label: 'Fair', score: 66, color: 'bg-yellow-500' };
        if (score === 3) return { label: 'Strong', score: 100, color: 'bg-emerald-500' };
        
        return { label: 'Weak', score: 10, color: 'bg-red-500' };
    };

    const strength = getPasswordStrength(data.new_password);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Submitting password reset for user ID:', user.id);
        
        // Using direct path as fallback if route() helper fails in some contexts
        const targetUrl = `/users/${user.id}/reset-password`;
        console.log('Target URL:', targetUrl);

        put(targetUrl, {
            onSuccess: () => {
                console.log('Reset successful');
                setSuccessMessage('Password has been reset successfully.');
                reset();
                setTimeout(() => setSuccessMessage(null), 4000);
            },
            onError: (err) => {
                console.error('Reset failed with errors:', err);
                // Errors are automatically populated into the 'errors' object from useForm
            },
            onFinish: () => {
                console.log('Request finished');
            }
        });
    };

    const isFormEmpty = !data.new_password || !data.new_password_confirmation;

    return (
        <div className="space-y-6 max-w-xl">
            {successMessage && (
                <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800 animate-in fade-in duration-500">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <AlertTitle>Success</AlertTitle>
                    <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                <p className="text-sm text-amber-800">
                    This will immediately invalidate the user's current password. They will need to use the new password to log in.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                    <Label htmlFor="new_password">New Password</Label>
                    <div className="relative">
                        <Input
                            id="new_password"
                            type={showPassword ? "text" : "password"}
                            value={data.new_password}
                            onChange={(e) => setData('new_password', e.target.value)}
                            className={`pr-10 ${errors.new_password ? 'border-red-500' : ''}`}
                            placeholder="Min. 8 characters, one uppercase letter, one number, and one special character"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.new_password && (
                        <p className="text-xs text-red-500 mt-1">{errors.new_password}</p>
                    )}

                    {/* Strength Meter */}
                    {data.new_password && (
                        <div className="mt-2 space-y-1">
                            <div className="flex justify-between items-center text-[10px] font-medium uppercase tracking-wider text-gray-500">
                                <span>Password Strength</span>
                                <span className={strength.label === 'Strong' ? 'text-emerald-600' : strength.label === 'Fair' ? 'text-amber-600' : 'text-red-600'}>
                                    {strength.label}
                                </span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full transition-all duration-500 ${strength.color}`}
                                    style={{ width: `${strength.score}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="new_password_confirmation">Confirm New Password</Label>
                    <div className="relative">
                        <Input
                            id="new_password_confirmation"
                            type={showConfirmPassword ? "text" : "password"}
                            value={data.new_password_confirmation}
                            onChange={(e) => setData('new_password_confirmation', e.target.value)}
                            className={`pr-10 ${errors.new_password_confirmation ? 'border-red-500' : ''}`}
                            placeholder="Confirm your new password"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                        >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.new_password_confirmation && (
                        <p className="text-xs text-red-500 mt-1">{errors.new_password_confirmation}</p>
                    )}
                </div>

                <Button 
                    type="submit" 
                    className="w-full sm:w-auto px-8"
                    disabled={processing}
                >
                    {processing ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Resetting...
                        </>
                    ) : (
                        'Reset Password'
                    )}
                </Button>
            </form>
        </div>
    );
}
