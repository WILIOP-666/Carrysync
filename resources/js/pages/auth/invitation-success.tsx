import { Head, Link } from '@inertiajs/react';
import { CheckCircle } from 'lucide-react';

export default function InvitationSuccess() {
    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gray-100">
            <Head title="Activation Successful" />

            <div className="w-full sm:max-w-md mt-6 px-6 py-4 bg-white shadow-md overflow-hidden sm:rounded-lg text-center">
                <div className="flex justify-center mb-6">
                    <div className="p-3 bg-green-100 rounded-full">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Activated</h2>

                <p className="text-gray-600 mb-6">
                    Your account has been successfully activated and password set.
                </p>

                <Link
                    href="/dashboard"
                    className="inline-flex items-center px-4 py-2 bg-gray-800 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-gray-700 focus:bg-gray-700 active:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                >
                    Go to Dashboard
                </Link>
            </div>
        </div>
    );
}
