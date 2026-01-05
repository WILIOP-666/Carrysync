export interface Branch {
    office_branch_id: number;
    office_name: string;
    website?: string;
    branch_type: 'head_office' | 'branch_office';
    registered_business_name?: string;
    registration_number?: string;
    is_active: boolean;
    profile_url?: string;
    address_type?: string;
    is_default: boolean;
    address?: string;
    country?: string;
    state?: string;
    city?: string;
    zipcode?: string;
    contact_type?: string;
    phone_number?: string;
    is_prefered_number: boolean;
    email_type?: string;
    email_address?: string;
    is_prefered_email: boolean;
    created_at: string;
    updated_at: string;
}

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
    contact_type: string;
    phone_number: string;
    is_prefered_number: boolean;
    email_type: string;
    email_address: string;
    is_prefered_email: boolean;
}