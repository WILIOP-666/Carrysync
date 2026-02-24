import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import { Form, Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface AcceptInvitationProps {
    user: {
        id: number;
        name: string;
        email: string;
        avatar?: string;
    };
    queryParams: Record<string, string>;
}

import { store as invitationStore } from '@/routes/invitation';

export default function AcceptInvitation({ user, queryParams }: AcceptInvitationProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(invitationStore.url({ user: user.id }, { query: queryParams }), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout
            title={`Welcome, ${user.name}!`}
            description="Please set your password to activate your account."
        >
            <Head title="Accept Invitation" />

            <form onSubmit={submit} className="flex flex-col gap-6">
                {/* EMAIL (Read-only) */}
                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={user.email}
                        disabled
                        className="bg-neutral-900 border-neutral-800 text-gray-400 cursor-not-allowed"
                    />
                </div>

                {/* PASSWORD */}
                <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        required
                        autoComplete="new-password"
                        placeholder="New Password"
                        className="bg-neutral-900 border-neutral-800 text-white placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-white/20"
                    />
                    <InputError message={errors.password} />
                </div>

                {/* CONFIRM PASSWORD */}
                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">Confirm Password</Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                        autoComplete="new-password"
                        placeholder="Confirm Password"
                        className="bg-neutral-900 border-neutral-800 text-white placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-white/20"
                    />
                    <InputError message={errors.password_confirmation} />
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
                            Setting Password...
                        </div>
                    ) : (
                        'Set Password & Login'
                    )}
                </Button>
            </form>
        </AuthLayout>
    );
}
