// components/partner/ComingSoon.tsx

interface ComingSoonProps {
    tabName: string;
}

export function ComingSoon({ tabName }: ComingSoonProps) {
    return (
        <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
            {/* Icon */}
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-5">
                <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
                    />
                </svg>
            </div>

            {/* Badge */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                Under Construction
            </span>

            {/* Heading */}
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {tabName} — Coming Soon
            </h3>

            {/* Subtext */}
            <p className="text-sm text-gray-500 max-w-sm">
                This section is currently being built. Check back soon for updates.
            </p>
        </div>
    );
}