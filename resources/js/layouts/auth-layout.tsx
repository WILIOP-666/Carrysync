import { PropsWithChildren } from 'react';

interface AuthLayoutProps {
    title: string;
    description?: string;
}

export default function AuthLayout({
    title,
    description,
    children,
}: PropsWithChildren<AuthLayoutProps>) {
    return (
        <div className="relative h-screen w-screen bg-black overflow-hidden">
            {/* LEFT IMAGE */}
            <div className="absolute inset-y-0 left-0 hidden lg:block w-[42%]">
                <div className="h-full w-full p-6">
                    <div className="relative h-full w-full rounded-2xl overflow-hidden">
                        <img
                            src="/assets/Rectangle 17838.png"
                            alt="Login background"
                            className="
                                absolute inset-0
                                h-full w-full
                                object-cover
                                object-[15%_center]
                            "
                        />
                    </div>
                </div>
            </div>

            {/* RIGHT FORM */}
            <div className="relative h-full flex justify-end">
                <div
                    className="
                        w-full
                        lg:w-[58%]
                        flex
                        items-center
                        px-8
                        pl-16
                    "
                >
                    <div className="w-full max-w-xl text-white">
                        <h1 className="text-2xl font-semibold mb-2">
                            {title}
                        </h1>

                        {description && (
                            <p className="text-sm text-gray-400 mb-8">
                                {description}
                            </p>
                        )}

                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
