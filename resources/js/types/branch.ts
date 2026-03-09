// Branch type matching your backend structure
export interface PhoneEntry {
    contact_type: string;
    phone_code: string;
    phone_number: string;
    is_prefered: boolean;
}

export interface EmailEntry {
    email_type: string;
    email_address: string;
    is_prefered: boolean;
}

export interface Branch {
    office_branch_id: number;
    office_name: string;
    website?: string;
    branch_type: string;
    registered_business_name?: string;
    registration_number?: string;
    is_active: boolean;
    profile_url?: string;
    address_type?: string;
    is_default?: boolean;
    address: string;
    country?: string;
    state: string;
    city: string;
    zipcode: string;
    // New array format (frontend)
    phones?: PhoneEntry[];
    emails?: EmailEntry[];
    // Legacy flat fields from backend
    contact_type?: string;
    phone_code?: string;
    phone_number?: string;
    is_prefered_number?: boolean;
    email_type?: string;
    email_address?: string;
    is_prefered_email?: boolean;
}

// Form data type for creating/updating branches
export interface BranchFormData {
    files: File[];
    office_name: string;
    website: string;
    branch_type: string;
    registered_business_name: string;
    registration_number: string;
    is_active: boolean;
    profile_url: string;
    address_type: string;
    is_default: boolean;
    address: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    phones: PhoneEntry[];
    emails: EmailEntry[];
}