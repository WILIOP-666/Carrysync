import AppLogoIcon from './app-logo-icon';
import { ChevronDown } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="ml-1 flex items-center gap-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    CRM
                </span>
                <ChevronDown className="size-3.5 opacity-60" />
            </div>
        </>
    );
}
