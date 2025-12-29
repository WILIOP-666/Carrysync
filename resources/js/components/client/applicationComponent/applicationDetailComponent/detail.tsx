import Activities from './activities';
import Timeline from './timeline';

export default function Index() {
    const tabs = [
        'Activities',
        'Applications',
        'Interested Services',
        'Documents',
        'Appointments',
        'Notes & Terms',
        'Quotations',
        'Accounts',
        'Profile',
        'Conversations',
        'Tasks',
    ];

    const activities = [
        { id: 1, title: 'Initial Consultation', completed: true },
        {
            id: 2,
            title: 'Send Checklist, Collection and Verification of the documents',
            completed: true,
        },
        {
            id: 3,
            title: 'Engagement Contract, 956 form and Invoice',
            completed: true,
        },
        {
            id: 4,
            title: 'Request for missing documents',
            completed: true,
            expanded: true,
        },
        { id: 5, title: 'Send Draft for Review', completed: false },
        { id: 6, title: 'Received feedback, Please Amend', completed: false },
        { id: 7, title: 'To Lodge', completed: false },
        { id: 8, title: 'Lodge', completed: false },
    ];

    const timelineItems = [
        { id: 1, title: 'Initial Consultation', users: 2, top: 20 },
        { id: 2, title: 'Send Checklist...', users: 1, top: 70 },
        { id: 3, title: 'Engagement C...', users: 2, top: 120 },
        { id: 4, title: 'Request for ...', users: 2, top: 170, hasVisa: true },
        { id: 5, title: 'Send Draft', users: 1, top: 220 },
        { id: 6, title: 'Received feedback...', users: 1, top: 270 },
        { id: 7, title: 'Draft amended ....', users: 2, top: 320 },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="border-b border-gray-200 bg-white">
                {/* Current Stage and Progress */}
                <div className="flex items-center justify-between bg-gray-50 px-6 py-3">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                                Current Stage:
                            </span>
                            <div className="flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1">
                                <div className="h-2 w-2 rounded-full bg-purple-600"></div>
                                <span className="text-sm font-medium text-purple-700">
                                    4. Lodge
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600">Progress:</span>
                        <div className="flex items-center gap-3">
                            <div className="h-2 w-64 overflow-hidden rounded-full bg-gray-200">
                                <div className="h-full w-[36%] rounded-full bg-green-500"></div>
                            </div>
                            <span className="text-sm font-semibold text-green-600">
                                36%
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Application Details Card */}
            <div className="px-6 py-4">
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                        <div>
                            <h2 className="mb-1 text-sm font-semibold text-gray-900">
                                Application details
                            </h2>
                            <div className="flex items-center gap-2 text-sm">
                                <span className="font-medium text-blue-600">
                                    Student Visa(subclass 500)
                                </span>
                                <span className="text-gray-400">•</span>
                                <span className="font-medium text-blue-600">
                                    Depart. of home affairs(Doha)
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="rounded-lg p-2 hover:bg-gray-50">
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M6 7H14V5C14 3 13.3333 2 11 2H9C6.66667 2 6 3 6 5V7Z"
                                        stroke="#667085"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M13.3333 12.5V15.8333C13.3333 17.5 12.5 18.3333 10.8333 18.3333H9.16667C7.5 18.3333 6.66667 17.5 6.66667 15.8333V12.5H13.3333Z"
                                        stroke="#667085"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M17.5 8.33333V12.5C17.5 14.1667 16.6667 15 15 15H13.3333V12.5H6.66667V15H5C3.33333 15 2.5 14.1667 2.5 12.5V8.33333C2.5 6.66667 3.33333 5.83333 5 5.83333H15C16.6667 5.83333 17.5 6.66667 17.5 8.33333Z"
                                        stroke="#667085"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M14.1654 12.5H13.1654H5.83203"
                                        stroke="#667085"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M5.83203 9.16667H8.33203"
                                        stroke="#667085"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>
                            <button className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M12.6668 8H3.3335M3.3335 8L8.00016 12.6667M3.3335 8L8.00016 3.33333"
                                        stroke="#667085"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                                Previous
                            </button>
                            <button className="flex items-center gap-2 rounded-lg border-2 border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50">
                                Next Stage
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M3.3335 8H12.6668M12.6668 8L8.00016 3.33333M12.6668 8L8.00016 12.6667"
                                        stroke="#1F2937"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>
                            <button className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                                Discontinue
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center gap-8 px-6 py-3 text-xs">
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500">Workflow:</span>
                            <span className="font-medium text-gray-900">
                                Visa Service
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500">
                                Application ID:
                            </span>
                            <span className="font-medium text-gray-900">
                                324
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500">
                                Partner's Client ID:
                            </span>
                            <span className="font-medium text-gray-900">-</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500">Last Updated:</span>
                            <span className="font-medium text-gray-900">
                                2023-08-21
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500">Started at:</span>
                            <span className="font-medium text-gray-900">
                                2022-07-22
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex gap-6 px-6 pb-6">
                <Activities />
                <Timeline />
            </div>
        </div>
    );
}
