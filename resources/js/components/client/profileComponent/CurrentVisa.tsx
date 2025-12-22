import { Calendar } from 'lucide-react';

interface CurrentVisaProps {
    formData: {
        preferredIntake: string;
        passportNumber: string;
        visaType: string;
        visaExpiryDate: string;
    };
    onFormDataChange: (field: string, value: string) => void;
}

export default function CurrentVisa({
    formData,
    onFormDataChange,
}: CurrentVisaProps) {
    return (
        <div className="p-6">
            <div className="flex flex-col gap-6 rounded-lg">
                <div className="flex flex-col gap-4">
                    {/* First Row - Preferred Intake and Passport Number */}
                    <div className="flex flex-col gap-6 lg:flex-row">
                        {/* Preferred Intake */}
                        <div className="flex flex-col gap-1.5 lg:w-[492px]">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                    Preferred Intake
                                </label>
                                <div className="flex items-center gap-2 rounded-lg border-[0.5px] border-[#D0D5DD] bg-white px-3 py-2">
                                    <Calendar
                                        className="h-[18px] w-[18px] flex-shrink-0 text-[#979797]"
                                        strokeWidth={1.8}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Select date"
                                        value={formData.preferredIntake}
                                        onChange={(e) =>
                                            onFormDataChange(
                                                'preferredIntake',
                                                e.target.value,
                                            )
                                        }
                                        className="flex-1 bg-transparent text-xs leading-[18px] text-[#606078] outline-none placeholder:text-[#606078]"
                                    />
                                </div>
                            </div>
                            <p className="text-xs leading-[18px] text-[#979797]">
                                Date must be in YYYY-MM-DD (2012-12-22) format.
                            </p>
                        </div>

                        {/* Passport Number */}
                        <div className="flex flex-1 flex-col gap-1.5">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                    Passport Number
                                </label>
                                <div className="flex items-center gap-2 rounded-lg border-[0.5px] border-[#D0D5DD] bg-white px-3 py-2">
                                    <input
                                        type="text"
                                        value={formData.passportNumber}
                                        onChange={(e) =>
                                            onFormDataChange(
                                                'passportNumber',
                                                e.target.value,
                                            )
                                        }
                                        className="flex-1 bg-transparent text-xs leading-[18px] text-[#606078] outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Second Row - Visa Type and Visa Expiry Date */}
                    <div className="flex flex-col gap-6 lg:flex-row">
                        {/* Visa Type */}
                        <div className="flex flex-1 flex-col gap-1.5">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                    Visa Type
                                </label>
                                <div className="flex items-center gap-2 rounded-lg border-[0.5px] border-[#D0D5DD] bg-white px-3 py-2">
                                    <input
                                        type="text"
                                        value={formData.visaType}
                                        onChange={(e) =>
                                            onFormDataChange(
                                                'visaType',
                                                e.target.value,
                                            )
                                        }
                                        className="flex-1 bg-transparent text-xs leading-[18px] text-[#101828] outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Visa Expiry Date */}
                        <div className="flex flex-col gap-1.5 lg:w-[492px]">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs leading-[18px] font-medium text-[#475467]">
                                    Visa Expiry Date
                                </label>
                                <div className="flex items-center gap-2 rounded-lg border-[0.5px] border-[#D0D5DD] bg-white px-3 py-2">
                                    <Calendar
                                        className="h-[18px] w-[18px] flex-shrink-0 text-[#979797]"
                                        strokeWidth={1.8}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Select date"
                                        value={formData.visaExpiryDate}
                                        onChange={(e) =>
                                            onFormDataChange(
                                                'visaExpiryDate',
                                                e.target.value,
                                            )
                                        }
                                        className="flex-1 bg-transparent text-xs leading-[18px] text-[#606078] outline-none placeholder:text-[#606078]"
                                    />
                                </div>
                            </div>
                            <p className="text-xs leading-[18px] text-[#979797]">
                                Date must be in YYYY-MM-DD (2012-12-22) format.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
