// components/partner/BranchesTab.tsx
import { Mail, Phone, MapPin } from 'lucide-react';
import { Country, State } from 'country-state-city';

// Convert ISO codes → full names (falls back to the raw value if not found)
function getCountryName(isoCode: string) {
    if (!isoCode) return '';
    return Country.getCountryByCode(isoCode)?.name ?? isoCode;
}

function getStateName(countryCode: string, stateCode: string) {
    if (!countryCode || !stateCode) return stateCode ?? '';
    return State.getStateByCodeAndCountry(stateCode, countryCode)?.name ?? stateCode;
}

export interface Branch {
    partner_branch_id?: number;
    branch_name: string;
    email: string;
    phone?: string;
    country: string;
    state?: string;
    city: string;
    street?: string;
    zip?: string;
    is_head_office?: boolean;
    tag?: string;
}

function BranchCard({ branch, index }: { branch: Branch; index: number }) {
    const countryName = getCountryName(branch.country);
    const stateName = getStateName(branch.country, branch.state ?? '');

    const addressParts = [
        branch.street,
        branch.city,
        stateName,
        branch.zip,
        countryName,
    ].filter(Boolean);

    const address = addressParts.join(', ');

    // Badge color: first branch gets amber (Head Office style), rest get indigo
    const badgeClass =
        index === 0
            ? 'bg-amber-50 text-amber-600 border border-amber-200'
            : 'bg-indigo-50 text-indigo-500 border border-indigo-200';

    const badge = branch.tag ?? (index === 0 ? 'Head Office' : countryName);

    return (
        <div className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
            {/* Branch name */}
            <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-900">{branch.branch_name}</h3>
                {address && (
                    <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-gray-500">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
                        {address}
                    </p>
                )}
            </div>

            {/* Contact info */}
            <div className="space-y-1.5">
                {branch.email && (
                    <a
                        href={`mailto:${branch.email}`}
                        className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-700"
                    >
                        <Mail className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                        {branch.email}
                    </a>
                )}
                {branch.phone && (
                    <a
                        href={`tel:${branch.phone}`}
                        className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-700"
                    >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                        {branch.phone}
                    </a>
                )}
            </div>

            {/* Badge */}
            {badge && (
                <div className="mt-4">
                    <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ${badgeClass}`}>
                        {badge}
                    </span>
                </div>
            )}
        </div>
    );
}

export function BranchesTab({ branches }: { branches: Branch[] }) {
    if (!branches || branches.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                    <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-600">No branches yet</p>
                <p className="mt-1 text-xs text-gray-400">Branch information will appear here once added.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-700">Branches List</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {branches.map((branch, index) => (
                    <BranchCard key={branch.partner_branch_id ?? index} branch={branch} index={index} />
                ))}
            </div>
        </div>
    );
}