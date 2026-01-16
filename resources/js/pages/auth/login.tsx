import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { Form, Head } from '@inertiajs/react';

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
    return (
        <AuthLayout
            title="Welcome to CRM Interlace Studies!"
            description="Enter your email and password below to log in"
        >
            <Head title="Log in" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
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
                                "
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

                            <Input
                                id="password"
                                type="password"
                                name="password"
                                required
                                autoComplete="current-password"
                                placeholder="Password"
                                className="
                                    bg-neutral-900
                                    border-neutral-800
                                    text-white
                                    placeholder:text-gray-500
                                    focus-visible:ring-2
                                    focus-visible:ring-white/20
                                "
                            />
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
                                className="text-sm text-gray-300"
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
