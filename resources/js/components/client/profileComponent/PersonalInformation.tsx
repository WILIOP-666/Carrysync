import { Calendar } from 'lucide-react';

interface PersonalInformationProps {
    formData: {
        firstName: string;
        lastName: string;
        dob: string;
        clientId: string;
    };
    onFormDataChange: (field: string, value: string) => void;
    uploadedImage: string | null;
    onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function PersonalInformation({
    formData,
    onFormDataChange,
    uploadedImage,
    onImageUpload,
}: PersonalInformationProps) {
    return (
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
                            onFormDataChange('firstName', e.target.value)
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
                            onFormDataChange('lastName', e.target.value)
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
                                onFormDataChange('dob', e.target.value)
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
                        Date must be in YYYY-MM-DD (2024-02-12) format.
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
                            onFormDataChange('clientId', e.target.value)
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
                        backgroundColor: uploadedImage ? undefined : '#E5E7EB',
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
                        onChange={onImageUpload}
                        style={{ display: 'none' }}
                    />
                </label>
            </div>
        </div>
    );
}
