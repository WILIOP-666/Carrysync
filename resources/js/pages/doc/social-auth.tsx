import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';
import { Shield, Key, Settings, Command, Info, CheckCircle2, AlertCircle } from 'lucide-react';

const toc: TocItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'installation', label: 'Installation' },
    { id: 'configuration', label: 'Configuration' },
    { id: 'azure-setup', label: 'Azure Portal Setup' },
    { id: 'implementation', label: 'Implementation Details' },
];

export default function SocialAuthDoc() {
    return (
        <>
            <Head title="Social Authentication | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-10">
                    {/* Header */}
                    <div>
                        <div className="flex items-center gap-2 mb-2 text-[#6363AE]">
                            <Shield className="h-5 w-5" />
                            <span className="text-xs font-bold uppercase tracking-wider">Authentication</span>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Social Authentication (Microsoft)</h1>
                        <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                            Interlace CRM supports Single Sign-On (SSO) using Microsoft Entra ID (formerly Azure AD). This allows users to log in securely using their corporate or personal Microsoft accounts, with automatic account linking and profile synchronization.
                        </p>
                    </div>

                    {/* Overview */}
                    <section id="overview">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Overview</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-lg border border-gray-200/80 p-4 bg-white">
                                <h3 className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-800">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    Features
                                </h3>
                                <ul className="space-y-2 text-xs text-gray-500">
                                    <li>• Single-click sign-in for staff and admins</li>
                                    <li>• Automatic user registration for new accounts</li>
                                    <li>• Secure OAuth 2.0 flow via Laravel Socialite</li>
                                    <li>• Encrypted token storage for future API integrations</li>
                                </ul>
                            </div>
                            <div className="rounded-lg border border-blue-100 p-4 bg-blue-50/30">
                                <h3 className="flex items-center gap-2 mb-2 text-sm font-semibold text-blue-800">
                                    <Info className="h-4 w-4" />
                                    Prerequisites
                                </h3>
                                <p className="text-xs text-blue-700 leading-relaxed">
                                    Requires an active Azure Tenant and a Registered Application in the Microsoft Entra admin center.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Installation */}
                    <section id="installation">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Installation</h2>
                        <p className="mb-4 text-sm text-gray-600">
                            The following packages are required to handle the OAuth flow and the specific Microsoft Azure provider:
                        </p>
                        <div className="space-y-3">
                            <div className="rounded-lg border border-gray-200/80 bg-gray-50/50 p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Command className="h-3.5 w-3.5 text-gray-400" />
                                    <span className="text-xs font-medium text-gray-700">Composer Requirements</span>
                                </div>
                                <div className="rounded bg-gray-900 p-3 font-mono text-xs text-gray-200 overflow-x-auto">
                                    <pre>{`composer require laravel/socialite
composer require socialiteproviders/microsoft-azure`}</pre>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Configuration */}
                    <section id="configuration">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Configuration</h2>
                        
                        <div className="space-y-6">
                            {/* Environment Variables */}
                            <div>
                                <h3 className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-700">
                                    <Key className="h-4 w-4 text-amber-500" />
                                    Environment Variables (.env)
                                </h3>
                                <p className="mb-3 text-xs text-gray-500">
                                    Add the following keys to your local <code className="text-[#6363AE]">.env</code> file:
                                </p>
                                <div className="rounded-lg border border-gray-200/80 bg-gray-900 p-4 font-mono text-xs text-gray-200 overflow-x-auto">
                                    <pre>{`MICROSOFT_AZURE_CLIENT_ID=your-client-id
MICROSOFT_AZURE_CLIENT_SECRET=your-client-secret-value
MICROSOFT_AZURE_TENANT_ID=common
MICROSOFT_AZURE_REDIRECT_URI=http://localhost:8000/auth/microsoft/callback`}</pre>
                                </div>
                                <div className="mt-2 rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                                    <p className="text-[11px] text-amber-700">
                                        ⚠️ <strong>Important:</strong> Use the <strong>Secret Value</strong>, not the Secret ID, for the Client Secret.
                                    </p>
                                </div>
                            </div>

                            {/* Service Configuration */}
                            <div>
                                <h3 className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-700">
                                    <Settings className="h-4 w-4 text-blue-500" />
                                    Service Definition
                                </h3>
                                <p className="mb-3 text-xs text-gray-500">
                                    The provider is registered in <code className="text-[#6363AE]">config/services.php</code>:
                                </p>
                                <div className="rounded-lg border border-gray-200/80 bg-gray-50/50 p-4 font-mono text-xs text-blue-800">
                                    <pre>{`'azure' => [
    'client_id' => env('MICROSOFT_AZURE_CLIENT_ID'),
    'client_secret' => env('MICROSOFT_AZURE_CLIENT_SECRET'),
    'redirect' => env('MICROSOFT_AZURE_REDIRECT_URI'),
    'tenant' => env('MICROSOFT_AZURE_TENANT_ID'),
],`}</pre>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Azure Setup */}
                    <section id="azure-setup">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Azure Portal Setup</h2>
                        <div className="space-y-4">
                            <p className="text-sm text-gray-600">To configure the application in the Azure Portal:</p>
                            <ol className="space-y-4">
                                {[
                                    { step: '1', title: 'App Registration', desc: 'Go to Entra ID > App registrations > New registration.' },
                                    { step: '2', title: 'Redirect URI', desc: 'Add Web platform with http://localhost:8000/auth/microsoft/callback.' },
                                    { step: '3', title: 'Certificates & Secrets', desc: 'Create a new Client Secret and copy the "Value".' },
                                    { step: '4', title: 'API Permissions', desc: 'Add Microsoft Graph permissions: email, openid, profile, offline_access.' },
                                ].map((item) => (
                                    <li key={item.step} className="flex gap-4">
                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-500 border border-gray-200">
                                            {item.step}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">{item.title}</p>
                                            <p className="text-xs text-gray-500">{item.desc}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </section>

                    {/* Implementation Details */}
                    <section id="implementation">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Implementation Details</h2>
                        <div className="space-y-4">
                            <div className="rounded-lg border border-gray-200/80 bg-white p-4">
                                <h3 className="mb-2 text-sm font-semibold text-gray-800 underline decoration-[#6363AE]/30 underline-offset-4">Backward Flow (Callbacks)</h3>
                                <p className="text-xs text-gray-500 leading-relaxed mb-3">
                                    The <code className="text-[#6363AE]">MicrosoftAuthController.php</code> handles the logic for processing the Microsoft callback. It checks if a user exists with the given email, creates a new user if necessary (defaulting to Staff role), and links the Microsoft identity in the <code className="text-[#6363AE]">social_accounts</code> table.
                                </p>
                                <div className="rounded bg-gray-50/50 p-3 italic text-[11px] text-gray-500 border-l-2 border-[#6363AE]">
                                    "If a user is already logged in and initiates Microsoft login, their current account will be linked to the Microsoft identity."
                                </div>
                            </div>

                            <div className="rounded-lg border border-gray-200/80 bg-white p-4">
                                <h3 className="mb-2 text-sm font-semibold text-gray-800 underline decoration-[#6363AE]/30 underline-offset-4">Frontend Component</h3>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    The login button in <code className="text-[#6363AE]">resources/js/pages/auth/login.tsx</code> uses the <code className="text-[#6363AE]">wayfinder</code> routing system to redirect users to the backend route <code className="text-[#6363AE]">auth.microsoft.redirect</code>.
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </DocLayout>
        </>
    );
}
