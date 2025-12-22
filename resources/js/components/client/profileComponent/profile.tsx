import { Users } from 'lucide-react';
import { useState } from 'react';
import ContactDetails from './ContactDetails';
import CurrentVisa from './CurrentVisa';
import PersonalInformation from './PersonalInformation';
import ServiceDetails from './ServiceDetails';

type AddressType = {
    id: string;
    isDefault: boolean;
    addressType: string;
    street: string;
    city: string;
    state: string;
    zipcode: string;
    country: string;
    assignee: string;
};

type ContactPhone = {
    id: string;
    type: string;
    countryCode: string;
    number: string;
    preferred: boolean;
};

type ContactEmail = {
    id: string;
    type: string;
    email: string;
    preferred: boolean;
};

interface Tag {
    id: string;
    label: string;
    avatar?: string;
}

interface Application {
    id: string;
    workflow: string;
    product: string;
    partner: string;
    partnerLocation: string;
    stage: string;
}

const formTabs = [
    'Personal Information',
    'Contact Details',
    'Current Visa',
    'Service Details',
] as const;

type FormTab = (typeof formTabs)[number];

export default function Profile() {
    const [activeFormTab, setActiveFormTab] = useState<FormTab>(
        'Personal Information',
    );

    // Personal Information State
    const [personalData, setPersonalData] = useState({
        firstName: 'Nisha Giri',
        lastName: 'Puri',
        dob: '',
        clientId: '05',
    });
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);

    // Contact Details State
    const [addresses, setAddresses] = useState<AddressType[]>([
        {
            id: '1',
            isDefault: true,
            addressType: 'Permanent',
            street: 'Adarshanagar,13',
            city: 'Pokhara',
            state: 'Pokhara',
            zipcode: '44300',
            country: 'Nepal',
            assignee: '',
        },
    ]);
    const [phones, setPhones] = useState<ContactPhone[]>([
        {
            id: '1',
            type: 'Phone(Landline)',
            countryCode: '+977',
            number: '1234567894',
            preferred: true,
        },
    ]);
    const [emails, setEmails] = useState<ContactEmail[]>([
        {
            id: '1',
            type: 'Business',
            email: 'example@gmail.com',
            preferred: true,
        },
    ]);

    // Current Visa State
    const [visaData, setVisaData] = useState({
        preferredIntake: '',
        passportNumber: 'Pokhara',
        visaType: 'F1 Visa',
        visaExpiryDate: '',
    });

    // Service Details State
    const [followers, setFollowers] = useState<Tag[]>([
        {
            id: '1',
            label: 'Label',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
        },
        {
            id: '2',
            label: 'Label',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
        },
    ]);
    const [tags, setTags] = useState<Tag[]>([
        { id: '1', label: 'Label' },
        { id: '2', label: 'Label' },
    ]);
    const [applications] = useState<Application[]>([
        {
            id: '1',
            workflow: 'Visa Service',
            product: 'Student Visa(Subclass 500)',
            partner: 'Depart. of home affairs',
            partnerLocation: 'Doha',
            stage: 'Application',
        },
        {
            id: '2',
            workflow: 'Visa Service',
            product: 'Student Visa(Subclass 500)',
            partner: 'Depart. of home affairs',
            partnerLocation: 'Doha',
            stage: 'Application',
        },
        {
            id: '3',
            workflow: 'Visa Service',
            product: 'Student Visa(Subclass 500)',
            partner: 'Depart. of home affairs',
            partnerLocation: 'Doha',
            stage: 'Application',
        },
    ]);

    const handlePersonalDataChange = (field: string, value: string) => {
        setPersonalData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleVisaDataChange = (field: string, value: string) => {
        setVisaData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUploadedImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const currentTabIndex = formTabs.indexOf(activeFormTab);
    const isFirstTab = currentTabIndex === 0;
    const isLastTab = currentTabIndex === formTabs.length - 1;

    const handleNext = () => {
        if (!isLastTab) {
            setActiveFormTab(formTabs[currentTabIndex + 1]);
        }
    };

    const handlePrevious = () => {
        if (!isFirstTab) {
            setActiveFormTab(formTabs[currentTabIndex - 1]);
        }
    };

    const renderTabContent = () => {
        switch (activeFormTab) {
            case 'Personal Information':
                return (
                    <PersonalInformation
                        formData={personalData}
                        onFormDataChange={handlePersonalDataChange}
                        uploadedImage={uploadedImage}
                        onImageUpload={handleImageUpload}
                    />
                );
            case 'Contact Details':
                return (
                    <ContactDetails
                        addresses={addresses}
                        onAddressesChange={setAddresses}
                        phones={phones}
                        onPhonesChange={setPhones}
                        emails={emails}
                        onEmailsChange={setEmails}
                    />
                );
            case 'Current Visa':
                return (
                    <CurrentVisa
                        formData={visaData}
                        onFormDataChange={handleVisaDataChange}
                    />
                );
            case 'Service Details':
                return (
                    <ServiceDetails
                        followers={followers}
                        onFollowersChange={setFollowers}
                        tags={tags}
                        onTagsChange={setTags}
                        applications={applications}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                minHeight: '100vh',
                backgroundColor: '#EDEDF3',
            }}
        >
            {/* Form Section */}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    backgroundColor: '#FFF',
                }}
            >
                {/* Form Header */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '16px 24px',
                        borderBottom: '1px solid #EAECF0',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                        }}
                    >
                        <Users
                            style={{
                                width: '20px',
                                height: '20px',
                                color: '#979797',
                            }}
                        />
                        <h2
                            style={{
                                fontSize: '14px',
                                fontWeight: 500,
                                color: '#101828',
                            }}
                        >
                            Edit Prospect/Client Details
                        </h2>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0',
                        borderBottom: '1px solid #EAECF0',
                        padding: '0 24px',
                        overflowX: 'auto',
                    }}
                >
                    {formTabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveFormTab(tab)}
                            style={{
                                padding: '12px 0',
                                marginRight: '32px',
                                fontSize: '12px',
                                whiteSpace: 'nowrap',
                                cursor: 'pointer',
                                borderBottom:
                                    activeFormTab === tab
                                        ? '2px solid #101828'
                                        : '2px solid transparent',
                                color:
                                    activeFormTab === tab
                                        ? '#344054'
                                        : '#475467',
                                fontWeight: activeFormTab === tab ? 500 : 400,
                                backgroundColor: 'transparent',
                                border: 'none',
                            }}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Form Content */}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {renderTabContent()}
                </div>

                {/* Footer with Actions */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '16px 24px',
                        borderTop: '0.5px solid #EAECF0',
                        marginTop: 'auto',
                        flexWrap: 'wrap',
                    }}
                >
                    {/* Previous Button */}
                    <button
                        onClick={handlePrevious}
                        disabled={isFirstTab}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 16px',
                            backgroundColor: 'transparent',
                            color: isFirstTab ? '#D0D5DD' : '#344054',
                            borderRadius: '8px',
                            fontSize: '12px',
                            fontWeight: 500,
                            border: '1px solid #D0D5DD',
                            cursor: isFirstTab ? 'not-allowed' : 'pointer',
                            boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
                        }}
                    >
                        <svg
                            style={{
                                width: '20px',
                                height: '20px',
                                transform: 'rotate(90deg)',
                            }}
                            fill="none"
                            viewBox="0 0 20 20"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M5 7.5L10 12.5L15 7.5"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <span>Previous</span>
                    </button>

                    <div style={{ display: 'flex', gap: '16px' }}>
                        <button
                            style={{
                                padding: '8px 16px',
                                fontSize: '12px',
                                fontWeight: 500,
                                color: '#1570EF',
                                backgroundColor: 'transparent',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                            }}
                        >
                            Cancel
                        </button>

                        {isLastTab ? (
                            <button
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '8px 16px',
                                    backgroundColor: '#6363AE',
                                    color: 'white',
                                    borderRadius: '8px',
                                    fontSize: '12px',
                                    fontWeight: 500,
                                    border: 'none',
                                    cursor: 'pointer',
                                    boxShadow:
                                        '0 1px 2px rgba(16, 24, 40, 0.05)',
                                }}
                            >
                                <span>Update</span>
                            </button>
                        ) : (
                            <button
                                onClick={handleNext}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '8px 16px',
                                    backgroundColor: '#6363AE',
                                    color: 'white',
                                    borderRadius: '8px',
                                    fontSize: '12px',
                                    fontWeight: 500,
                                    border: 'none',
                                    cursor: 'pointer',
                                    boxShadow:
                                        '0 1px 2px rgba(16, 24, 40, 0.05)',
                                }}
                            >
                                <span>Next</span>
                                <svg
                                    style={{
                                        width: '20px',
                                        height: '20px',
                                        transform: 'rotate(-90deg)',
                                    }}
                                    fill="none"
                                    viewBox="0 0 20 20"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M5 7.5L10 12.5L15 7.5"
                                        stroke="white"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
