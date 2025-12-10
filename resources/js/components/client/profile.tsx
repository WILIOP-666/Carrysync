import {
    Calendar,
    Mail,
    Maximize,
    MoreHorizontal,
    Users,
    X,
} from 'lucide-react';
import { useState } from 'react';

export default function Profile() {
    const [activeFormTab, setActiveFormTab] = useState('Personal Information');
    const [formData, setFormData] = useState({
        firstName: 'Nisha Giri',
        lastName: 'Puri',
        dob: '',
        clientId: '05',
    });
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);

    const formTabs = [
        'Personal Information',
        'Contact Details',
        'Current Visa',
        'Service Details',
    ];

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        field: string,
    ) => {
        setFormData((prev) => ({
            ...prev,
            [field]: e.target.value,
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

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                minHeight: '100vh',
                backgroundColor: '#EDEDF3',
            }}
        >
            {/* Header */}
            <div
                style={{
                    backgroundColor: '#FFF',
                    borderBottom: '0.5px solid #EAECF0',
                }}
            >
                {/* User Info Section */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '24px',
                        padding: '16px 24px',
                        borderBottom: '0.5px solid #EAECF0',
                        flexWrap: 'wrap',
                    }}
                >
                    {/* Left Side */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            flex: 1,
                            minWidth: 0,
                        }}
                    >
                        {/* Avatar */}
                        <div
                            style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '200px',
                                border: '2px solid #FBFBFB',
                                backgroundColor: '#ddd',
                                flexShrink: 0,
                            }}
                        />

                        {/* User Details */}
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px',
                                minWidth: 0,
                                flex: 1,
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                }}
                            >
                                <span
                                    style={{
                                        color: '#344054',
                                        fontSize: '14px',
                                        fontWeight: 500,
                                    }}
                                >
                                    Nisha Giri Puri
                                </span>
                            </div>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontSize: '12px',
                                    flexWrap: 'wrap',
                                }}
                            >
                                <span
                                    style={{
                                        color: '#1570EF',
                                        fontWeight: 500,
                                    }}
                                >
                                    example@gmail.com
                                </span>
                                <span
                                    style={{ color: '#1570EF', opacity: 0.6 }}
                                >
                                    ·
                                </span>
                                <span
                                    style={{
                                        color: '#606078',
                                        fontWeight: 500,
                                    }}
                                >
                                    +977 1234567898
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right Side */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '24px',
                            flexWrap: 'wrap',
                        }}
                    >
                        {/* Assignee */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                            }}
                        >
                            <span
                                style={{
                                    color: '#475467',
                                    fontSize: '12px',
                                    fontWeight: 500,
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                Assignee :
                            </span>
                            <div
                                style={{
                                    width: '24px',
                                    height: '24px',
                                    borderRadius: '200px',
                                    backgroundColor: '#ddd',
                                    flexShrink: 0,
                                }}
                            />
                        </div>

                        {/* Send Email Button */}
                        <button
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 12px',
                                backgroundColor: '#6363AE',
                                color: 'white',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: 500,
                                border: 'none',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
                            }}
                        >
                            <Mail style={{ width: '20px', height: '20px' }} />
                            <span>Send Email</span>
                        </button>

                        {/* Action Icons */}
                        <button
                            style={{
                                padding: '8px',
                                backgroundColor: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#606078',
                            }}
                        >
                            <MoreHorizontal
                                style={{ width: '24px', height: '24px' }}
                            />
                        </button>
                        <button
                            style={{
                                padding: '8px',
                                backgroundColor: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#979797',
                            }}
                        >
                            <Maximize
                                style={{ width: '24px', height: '24px' }}
                            />
                        </button>
                        <button
                            style={{
                                padding: '8px',
                                backgroundColor: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#979797',
                            }}
                        >
                            <X style={{ width: '24px', height: '24px' }} />
                        </button>
                    </div>
                </div>
            </div>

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
                {activeFormTab === 'Personal Information' && (
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '24px',
                            padding: '24px',
                            overflowY: 'auto',
                        }}
                    >
                        {/* Name Row */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '24px',
                            }}
                        >
                            {/* First Name */}
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '6px',
                                }}
                            >
                                <label
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        color: '#475467',
                                    }}
                                >
                                    First Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.firstName}
                                    onChange={(e) =>
                                        handleInputChange(e, 'firstName')
                                    }
                                    style={{
                                        padding: '8px 12px',
                                        fontSize: '12px',
                                        border: '0.5px solid #D0D5DD',
                                        borderRadius: '8px',
                                        backgroundColor: '#FFF',
                                        color: '#101828',
                                        fontFamily: 'Inter, sans-serif',
                                    }}
                                />
                            </div>

                            {/* Last Name */}
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '6px',
                                }}
                            >
                                <label
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        color: '#475467',
                                    }}
                                >
                                    Last Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.lastName}
                                    onChange={(e) =>
                                        handleInputChange(e, 'lastName')
                                    }
                                    style={{
                                        padding: '8px 12px',
                                        fontSize: '12px',
                                        border: '0.5px solid #D0D5DD',
                                        borderRadius: '8px',
                                        backgroundColor: '#FFF',
                                        color: '#101828',
                                        fontFamily: 'Inter, sans-serif',
                                    }}
                                />
                            </div>
                        </div>

                        {/* DOB and Client ID Row */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '24px',
                            }}
                        >
                            {/* DOB */}
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '6px',
                                }}
                            >
                                <label
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        color: '#475467',
                                    }}
                                >
                                    DOB
                                </label>
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 12px',
                                        border: '0.5px solid #D0D5DD',
                                        borderRadius: '8px',
                                        backgroundColor: '#FFF',
                                    }}
                                >
                                    <Calendar
                                        style={{
                                            width: '16px',
                                            height: '16px',
                                            color: '#979797',
                                            flexShrink: 0,
                                        }}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Enter you date of birth"
                                        value={formData.dob}
                                        onChange={(e) =>
                                            handleInputChange(e, 'dob')
                                        }
                                        style={{
                                            flex: 1,
                                            fontSize: '12px',
                                            backgroundColor: 'transparent',
                                            color: '#101828',
                                            border: 'none',
                                            outline: 'none',
                                            fontFamily: 'Inter, sans-serif',
                                        }}
                                    />
                                </div>
                                <p
                                    style={{
                                        fontSize: '12px',
                                        color: '#979797',
                                        marginTop: '4px',
                                    }}
                                >
                                    Date must be in YYYY-MM-DD (2024-02-12)
                                    format.
                                </p>
                            </div>

                            {/* Client ID */}
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '6px',
                                }}
                            >
                                <label
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        color: '#475467',
                                    }}
                                >
                                    Client ID
                                </label>
                                <input
                                    type="text"
                                    value={formData.clientId}
                                    onChange={(e) =>
                                        handleInputChange(e, 'clientId')
                                    }
                                    style={{
                                        padding: '8px 12px',
                                        fontSize: '12px',
                                        border: '0.5px solid #D0D5DD',
                                        borderRadius: '8px',
                                        backgroundColor: '#FFF',
                                        color: '#101828',
                                        fontFamily: 'Inter, sans-serif',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Profile Picture Upload */}
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                                marginTop: '8px',
                            }}
                        >
                            <h3
                                style={{
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    color: '#101828',
                                }}
                            >
                                Upload Profile Picture
                            </h3>

                            {/* Avatar Preview */}
                            <div
                                style={{
                                    width: '64px',
                                    height: '64px',
                                    borderRadius: '32px',
                                    border: '2px solid #FBFBFB',
                                    backgroundImage: uploadedImage
                                        ? `url(${uploadedImage})`
                                        : undefined,
                                    backgroundColor: uploadedImage
                                        ? undefined
                                        : '#E5E7EB',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    flexShrink: 0,
                                }}
                            />

                            {/* Upload Area */}
                            <label
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '12px',
                                    padding: '24px',
                                    border: '1px solid #EAECF0',
                                    borderRadius: '12px',
                                    backgroundColor: '#FFF',
                                    cursor: 'pointer',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '8px',
                                        border: '1px solid #EAECF0',
                                        backgroundColor: '#FFF',
                                    }}
                                >
                                    <svg
                                        style={{
                                            width: '20px',
                                            height: '20px',
                                            color: '#344054',
                                        }}
                                        fill="none"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M6.66602 13.3333L9.99935 10M9.99935 10L13.3327 13.3333M9.99935 10V17.5M16.666 13.9524C17.6839 13.1117 18.3327 11.8399 18.3327 10.4167C18.3327 7.88536 16.2807 5.83333 13.7493 5.83333C13.5673 5.83333 13.3969 5.73833 13.3044 5.58145C12.2177 3.73736 10.2114 2.5 7.91602 2.5C4.46424 2.5 1.66602 5.29822 1.66602 8.75C1.66602 10.4718 2.36222 12.0309 3.48847 13.1613"
                                            stroke="currentColor"
                                            strokeWidth="1.66667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>

                                <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '4px',
                                    }}
                                >
                                    <span
                                        style={{
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            color: '#6363AE',
                                        }}
                                    >
                                        Click to upload
                                    </span>
                                    <span
                                        style={{
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            color: '#475467',
                                        }}
                                    >
                                        or drag and drop
                                    </span>
                                </div>

                                <span
                                    style={{
                                        fontSize: '12px',
                                        color: '#475467',
                                        textAlign: 'center',
                                    }}
                                >
                                    PNG, JPG or GIF (max. 400x400px)
                                </span>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    style={{ display: 'none' }}
                                />
                            </label>
                        </div>
                    </div>
                )}

                {/* Other tabs placeholder */}
                {activeFormTab !== 'Personal Information' && (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '32px',
                            color: '#979797',
                        }}
                    >
                        <p style={{ fontSize: '14px' }}>
                            {activeFormTab} content coming soon
                        </p>
                    </div>
                )}

                {/* Footer with Actions */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '16px 24px',
                        borderTop: '0.5px solid #EAECF0',
                        marginTop: 'auto',
                        flexWrap: 'wrap',
                    }}
                >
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
                            boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
                        }}
                    >
                        <span>Next</span>
                        <svg
                            style={{ width: '20px', height: '20px' }}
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
                </div>
            </div>
        </div>
    );
}
