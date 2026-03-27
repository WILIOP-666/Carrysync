import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import { register } from '@/routes';
import auth from '@/routes/auth';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { Form, Head } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
}

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: LoginProps) {
    // State untuk mengatur visibility password
    const [showPassword, setShowPassword] = useState(false);

    return (
        <AuthLayout
            title="Welcome to CRM Interlace Studies!"
            description="Enter your email and password below to log in"
        >
            <Head title="Log in" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6 w-md"
            >
                {({ processing, errors }) => (
                    <>
                        {/* EMAIL */}
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoComplete="email"
                                placeholder="email@example.com"
                                className="
                                    bg-neutral-900
                                    border-neutral-800
                                    text-white
                                    placeholder:text-gray-500
                                    focus-visible:ring-2
                                    focus-visible:ring-white/20
                                    w-full
                                "
                                aria-invalid={!!errors.email}
                            />
                            <InputError message={errors.email} />
                        </div>

                        {/* PASSWORD */}
                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>

                                {canResetPassword && (
                                    <TextLink
                                        href={request()}
                                        className="text-sm text-gray-400 hover:text-white"
                                    >
                                        Forgot password?
                                    </TextLink>
                                )}
                            </div>

                            {/* Wrapper relative untuk posisi icon mata */}
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    required
                                    autoComplete="current-password"
                                    placeholder="Password"
                                    className="bg-neutral-900 border-neutral-800 text-white placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-white/20 w-full pr-10"
                                    aria-invalid={!!errors.password}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white focus:outline-none"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <Eye className="h-4 w-4" />
                                    ) : (
                                        <EyeOff className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        {/* REMEMBER ME */}
                        <div className="flex items-center gap-3">
                            <Checkbox
                                id="remember"
                                name="remember"
                                className="border-neutral-700"
                            />
                            <Label
                                htmlFor="remember"
                                className="text-sm text-gray-300 cursor-pointer"
                            >
                                Remember me
                            </Label>
                        </div>

                        {/* SUBMIT */}
                        <Button
                            type="submit"
                            disabled={processing}
                            className="
                                mt-4
                                w-full
                                rounded-md
                                bg-white
                                text-black
                                font-medium
                                hover:bg-gray-200
                                transition
                                disabled:opacity-60
                            "
                        >
                            {processing ? (
                                <div className="flex items-center justify-center gap-2">
                                    <Spinner className="h-4 w-4" />
                                    Logging in...
                                </div>
                            ) : (
                                'Log in'
                            )}
                        </Button>

                        {/* REGISTER */}
                        {canRegister && (
                            <div className="text-center text-sm text-gray-400">
                                Don&apos;t have an account?{' '}
                                <TextLink
                                    href={register()}
                                    className="text-white hover:underline"
                                >
                                    Sign up
                                </TextLink>
                            </div>
                        )}

                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-neutral-800" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-[#0a0a0a] px-2 text-gray-500">Or continue with</span>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            type="button"
                            className="w-full bg-transparent border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900 hover:text-white text-white flex gap-3 items-center justify-center py-6"
                            onClick={() => window.location.href = auth.microsoft.redirect().url}>
                            <svg className="h-5 w-5" viewBox="0 0 23 23" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <path fill="#f3f3f3" d="M0 0h11v11H0z"/>
                                <path fill="#f3f3f3" d="M12 0h11v11H12z"/>
                                <path fill="#f3f3f3" d="M0 12h11v11H0z"/>
                                <path fill="#f3f3f3" d="M12 12h11v11H12z"/>
                            </svg>
                            Sign in with Microsoft
                        </Button>
                    </>
                )}
            </Form>

            {status && (
                <div className="mt-6 text-center text-sm font-medium text-green-500">
                    {status}
                </div>
            )}
        </AuthLayout>
    );
}