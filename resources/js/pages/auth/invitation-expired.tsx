import { Head } from '@inertiajs/react';
import { AlertCircle } from 'lucide-react';

export default function InvitationExpired() {
    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gray-100">
            <Head title="Invitation Expired" />

            <div className="w-full sm:max-w-md mt-6 px-6 py-4 bg-white shadow-md overflow-hidden sm:rounded-lg text-center">
                <div className="flex justify-center mb-6">
                    <div className="p-3 bg-red-100 rounded-full">
                        <AlertCircle className="w-10 h-10 text-red-600" />
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-gray-900 mb-2">Invitation Expired</h2>

                <p className="text-gray-600 mb-6">
                    Ups, your token has been expired, try to contact your administrator.
                </p>

                {/* Button removed as per requirement */}            </div>
        </div>
    );
}
