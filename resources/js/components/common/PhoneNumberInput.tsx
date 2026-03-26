import { useMemo, useState } from 'react';
import { components } from 'react-select';
import ReactSelect from 'react-select';
import { Country } from 'country-state-city';
import { HelpCircle } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CountryCodeOption {
    value: string;   // e.g. "+61"
    label: string;   // e.g. "Australia"
    flag: string;    // emoji flag
    dialCode: string;// e.g. "+61"
}

export interface PhoneNumberInputProps {
    /** The currently selected dial code, e.g. "+61" */
    phoneCode: string;
    /** The phone number digits (without dial code) */
    phone: string;
    /** Called when the dial code changes */
    onPhoneCodeChange: (value: string) => void;
    /** Called when the phone number digits change */
    onPhoneChange: (value: string) => void;
    /** Hint text rendered below the input */
    hint?: string;
    /** Error message; replaces hint when present */
    error?: string;
    /** Whether the field is required */
    required?: boolean;
    /** Placeholder for the number field */
    placeholder?: string;
    /** id for the number input (for label htmlFor) */
    id?: string;
    /** Show the help (?) icon on the right — default true */
    showHelpIcon?: boolean;
    /** Tooltip for the help icon */
    helpTooltip?: string;
    disabled?: boolean;
}

// ─── Helper ───────────────────────────────────────────────────────────────────

/**
 * Splits a combined phone string like "+61 412345678" or "+61412345678"
 * into { phoneCode: "+61", phone: "412345678" }.
 * Falls back to defaultCode when no known dial code is matched.
 */
export function parsePhoneValue(
    combined: string,
    defaultCode = '+61',
): { phoneCode: string; phone: string } {
    if (!combined) return { phoneCode: defaultCode, phone: '' };

    // Try to match a dial code prefix (up to 4 digits after +)
    const match = combined.match(/^(\+\d{1,4})\s*(.*)/);
    if (match) {
        return { phoneCode: match[1], phone: match[2] };
    }
    return { phoneCode: defaultCode, phone: combined };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const OptionComponent = (props: any) => (
    <components.Option {...props}>
        <div className="flex items-center gap-2">
            <span className="text-base leading-none">{props.data.flag}</span>
            <span className="text-sm font-medium text-gray-800">{props.data.dialCode}</span>
            <span className="truncate text-xs text-gray-400">({props.data.label})</span>
        </div>
    </components.Option>
);

const SingleValueComponent = (props: any) => (
    <components.SingleValue {...props}>
        <div className="flex items-center gap-1">
            <span className="text-sm leading-none">{props.data.flag}</span>
            <span className="text-sm font-medium text-gray-800">{props.data.dialCode}</span>
        </div>
    </components.SingleValue>
);

// ─── Main Component ───────────────────────────────────────────────────────────

export function PhoneNumberInput({
    phoneCode,
    phone,
    onPhoneCodeChange,
    onPhoneChange,
    hint,
    error,
    required = false,
    placeholder = 'Enter phone number',
    id = 'phone',
    showHelpIcon = true,
    helpTooltip = 'Enter your phone number with country code',
    disabled = false,
}: PhoneNumberInputProps) {
    const [focused, setFocused] = useState(false);

    // Build the country-code options list once
    const countryCodeOptions = useMemo<CountryCodeOption[]>(() => {
        const countries = Country.getAllCountries();
        const unique = new Map<string, CountryCodeOption>();

        countries.forEach((c) => {
            const dialCode = `+${c.phonecode}`;
            if (!unique.has(dialCode) && c.phonecode) {
                unique.set(dialCode, {
                    value: dialCode,
                    label: c.name,
                    flag: c.flag,
                    dialCode,
                });
            }
        });

        return Array.from(unique.values()).sort((a, b) => a.label.localeCompare(b.label));
    }, []);

    const selectedOption = countryCodeOptions.find((o) => o.value === phoneCode) ?? null;

    // ── react-select styles ──────────────────────────────────────────────────
    const selectStyles = {
        control: (base: any, state: any) => ({
            ...base,
            // Match exact h-10 (40px) as shadcn Input
            height: '30px',
            minHeight: '30px',
            border: 'none',
            borderRight: `1px solid ${focused || state.isFocused ? 'transparent' : '#D0D5DD'}`,
            borderRadius: '0.375rem 0 0 0.375rem',
            backgroundColor: 'transparent',
            boxShadow: 'none',
            cursor: 'pointer',
            '&:hover': { borderRightColor: focused ? 'transparent' : '#D0D5DD' },
        }),
        menu: (base: any) => ({
            ...base,
            zIndex: 9999,
            minWidth: '280px',
            borderRadius: '0.5rem',
            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
        }),
        menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
        option: (base: any, state: any) => ({
            ...base,
            backgroundColor: state.isSelected
                ? 'var(--crm-primary-normal, #3B82F6)'
                : state.isFocused
                  ? '#EFF6FF'
                  : 'white',
            color: state.isSelected ? 'white' : '#101828',
            cursor: 'pointer',
            fontSize: '0.875rem',
        }),
        singleValue: (base: any) => ({ ...base, color: '#101828', margin: 0 }),
        valueContainer: (base: any) => ({ ...base, padding: '0 6px 0 10px' }),
        indicatorSeparator: () => ({ display: 'none' }),
        dropdownIndicator: (base: any) => ({
            ...base,
            padding: '0 4px 0 0',
            color: '#667085',
            '&:hover': { color: '#667085' },
        }),
        input: (base: any) => ({ ...base, margin: 0, padding: 0 }),
    };

    // ── Determine wrapper border/ring ─────────────────────────────────────────
    const wrapperClass = [
        'flex items-stretch overflow-visible rounded-md border bg-crm-grey-light-input transition-all duration-150',
        error
            ? 'border-crm-danger-400 ring-2 ring-crm-danger-400/20'
            : focused
              ? 'border-crm-primary-normal ring-2 ring-crm-primary-normal/20'
              : 'border-crm-stroke-hard',
        disabled ? 'cursor-not-allowed opacity-60' : '',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className="space-y-1.5">
            {/* Combined input wrapper — same height as h-10 Input */}
            <div className={wrapperClass}>

                {/* Country-code selector — fixed width, no own border */}
                <div className="w-[130px] shrink-0">
                    <ReactSelect
                        options={countryCodeOptions}
                        value={selectedOption}
                        onChange={(opt) => onPhoneCodeChange(opt?.value ?? '+61')}
                        styles={selectStyles}
                        components={{
                            Option: OptionComponent,
                            SingleValue: SingleValueComponent,
                        }}
                        isSearchable
                        isDisabled={disabled}
                        placeholder="+61"
                        menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                        menuPosition="fixed"
                        onMenuOpen={() => setFocused(true)}
                        onMenuClose={() => setFocused(false)}
                    />
                </div>

                {/* Vertical divider */}
                <div className="my-2 w-px shrink-0 bg-crm-stroke-hard" />

                {/* Phone number text input */}
                <input
                    id={id}
                    type="tel"
                    value={phone}
                    onChange={(e) => onPhoneChange(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    className="flex-1 bg-transparent px-3 text-sm text-crm-grey-h1 outline-none placeholder:text-crm-grey-h5 disabled:cursor-not-allowed"
                />
            </div>
            {error ? (
                <p className="text-sm text-crm-danger-400">{error}</p>
            ) : hint ? (
                <p className="text-xs text-crm-grey-h4">{hint}</p>
            ) : null}
        </div>
    );
}
