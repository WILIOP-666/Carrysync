export default function Activities() {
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

    return (
        <div className="flex-1 rounded-lg border border-gray-200 bg-white shadow-sm">
            {/* Activities Panel */}
            <div className="border-b border-gray-200 p-4">
                <div className="flex gap-2">
                    {[
                        'Activities',
                        'Documents',
                        'Task',
                        'Notes',
                        'Schedule Payment',
                        'Other Details',
                    ].map((tab) => (
                        <button
                            key={tab}
                            className={`rounded-md px-4 py-2 text-sm ${
                                tab === 'Activities'
                                    ? 'bg-gray-100 font-medium text-gray-900'
                                    : 'text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-6">
                {activities.map((activity, index) => (
                    <div key={activity.id} className="flex gap-4">
                        {/* Timeline */}
                        <div className="flex flex-col items-center pt-1">
                            {index > 0 && (
                                <div className="h-3 w-0.5 bg-gray-300"></div>
                            )}
                            <div
                                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                                    activity.completed
                                        ? 'border-purple-600 bg-purple-600'
                                        : 'border-gray-300 bg-white'
                                }`}
                            >
                                {activity.completed && (
                                    <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 14 14"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M11.6668 3.5L5.25016 9.91667L2.3335 7"
                                            stroke="white"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                )}
                            </div>
                            {index < activities.length - 1 && (
                                <div
                                    className={`w-0.5 flex-1 ${activity.expanded ? 'h-auto min-h-[600px]' : 'h-6'} bg-gray-300`}
                                ></div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 pb-6">
                            <div
                                className={`rounded-lg px-4 py-2.5 ${
                                    activity.completed
                                        ? 'bg-gray-100'
                                        : 'bg-gray-50'
                                }`}
                            >
                                <span
                                    className={`text-sm font-medium ${
                                        activity.completed
                                            ? 'text-gray-900'
                                            : 'text-gray-500'
                                    }`}
                                >
                                    {activity.title}
                                </span>
                            </div>

                            {/* Expanded Content */}
                            {activity.expanded && (
                                <div className="mt-4 rounded-lg border border-purple-200 bg-purple-50">
                                    <div className="border-b border-purple-200 px-4 py-2">
                                        <span className="text-sm font-medium text-gray-900">
                                            Step5
                                        </span>
                                    </div>
                                    <div className="space-y-3 p-4">
                                        {/* Stage Move Activity */}
                                        <div className="rounded-lg border border-gray-200 bg-white p-4">
                                            <div className="mb-3 flex items-start justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-400"></div>
                                                    <div>
                                                        <span className="text-sm font-medium text-gray-900">
                                                            Raja Swarnaker
                                                        </span>
                                                        <span className="text-sm text-gray-500">
                                                            {' '}
                                                            moved the stage
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    13 Wed, Sept 2023 04:32 PM
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <svg
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 16 16"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M8 3.33333V12.6667M8 12.6667L4 8.66667M8 12.6667L12 8.66667"
                                                        stroke="#10B981"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                                <span className="text-gray-700">
                                                    <span className="font-medium">
                                                        Request for missing
                                                        documents
                                                    </span>
                                                    {' to '}
                                                    <span className="font-medium">
                                                        To lodge
                                                    </span>
                                                </span>
                                            </div>
                                        </div>

                                        {/* Note Activity */}
                                        <div className="rounded-lg border border-gray-200 bg-white p-4">
                                            <div className="mb-3 flex items-start justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-pink-400 to-orange-400"></div>
                                                    <div>
                                                        <span className="text-sm font-medium text-gray-900">
                                                            Rajesh Thapa
                                                        </span>
                                                        <span className="text-sm text-gray-500">
                                                            {' '}
                                                            created a note
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    13 Wed, Sept 2023 05:12 PM
                                                </span>
                                            </div>
                                            <div className="pl-10">
                                                <div className="flex items-start gap-2">
                                                    <svg
                                                        width="16"
                                                        height="16"
                                                        viewBox="0 0 16 16"
                                                        fill="none"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="mt-0.5"
                                                    >
                                                        <path
                                                            d="M11 1.33333H5C3 1.33333 2 2 2 4.33333V14C2 14.3682 2.29848 14.6667 2.66667 14.6667H11C13 14.6667 14 14 14 11.6667V4.33333C14 2 13 1.33333 11 1.33333Z"
                                                            stroke="#667085"
                                                            strokeWidth="1.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                        <path
                                                            d="M4.6665 5.33333H11.3332M4.6665 8.66667H8.6665"
                                                            stroke="#667085"
                                                            strokeWidth="1.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                    <div className="flex-1">
                                                        <div className="mb-2 flex items-center justify-between">
                                                            <h4 className="text-sm font-semibold text-gray-900">
                                                                Notes Title goes
                                                                here
                                                            </h4>
                                                            <div className="flex gap-2">
                                                                <button className="rounded-full border border-purple-200 bg-purple-50 p-1.5 hover:bg-purple-100">
                                                                    <svg
                                                                        width="12"
                                                                        height="12"
                                                                        viewBox="0 0 12 12"
                                                                        fill="none"
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                    >
                                                                        <path
                                                                            d="M7 2.5L9.5 5L7 2.5ZM8.5 1.5L10 3L3 10H1V8L8.5 1.5Z"
                                                                            stroke="#7C3AED"
                                                                            strokeWidth="1.2"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        />
                                                                    </svg>
                                                                </button>
                                                                <button className="rounded-full border border-red-200 p-1.5 hover:bg-red-50">
                                                                    <svg
                                                                        width="12"
                                                                        height="12"
                                                                        viewBox="0 0 12 12"
                                                                        fill="none"
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                    >
                                                                        <path
                                                                            d="M2.5 3.5H9.5M8.5 3.5V9C8.5 9.5 8 10 7.5 10H4.5C4 10 3.5 9.5 3.5 9V3.5M4.5 3.5V2.5C4.5 2 5 1.5 5.5 1.5H6.5C7 1.5 7.5 2 7.5 2.5V3.5"
                                                                            stroke="#EF4444"
                                                                            strokeWidth="1.2"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-gray-600">
                                                            Lorem ipsum dolor
                                                            sit amet
                                                            consectetur. Hac
                                                            tempus pharetra
                                                            pellentesque quam
                                                            aliquam pretium
                                                            purus nulla tempus.
                                                            A facilisis egestas
                                                            lorem at leo
                                                            suspendisse leo
                                                            urna. Etiam.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Documents Activity */}
                                        <div className="rounded-lg border border-gray-200 bg-white p-4">
                                            <div className="mb-3 flex items-start justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-green-400 to-teal-400"></div>
                                                    <div>
                                                        <span className="text-sm font-medium text-gray-900">
                                                            Mina Kumari
                                                        </span>
                                                        <span className="text-sm text-gray-500">
                                                            {' '}
                                                            added documents
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    15 Wed, Sept 2023 09:10 AM
                                                </span>
                                            </div>
                                            <div className="pl-10">
                                                <div className="flex items-start gap-2">
                                                    <svg
                                                        width="16"
                                                        height="16"
                                                        viewBox="0 0 16 16"
                                                        fill="none"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="mt-0.5"
                                                    >
                                                        <path
                                                            d="M14 7.33333V6.66667C14 4.66667 13.3333 4 11.3333 4H4.66667C2.66667 4 2 4.66667 2 6.66667V9.33333C2 11.3333 2.66667 12 4.66667 12H8"
                                                            stroke="#667085"
                                                            strokeWidth="1.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                        <path
                                                            d="M5.3335 6.66667H10.6668M5.3335 9.33333H8.00016"
                                                            stroke="#667085"
                                                            strokeWidth="1.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                        <path
                                                            d="M14 13.3333V11.3333C14 10.5967 13.4033 10 12.6667 10C11.93 10 11.3333 10.5967 11.3333 11.3333V13.3333C11.3333 13.7015 11.6318 14 12 14C12.3682 14 12.6667 13.7015 12.6667 13.3333V11.6667"
                                                            stroke="#667085"
                                                            strokeWidth="1.5"
                                                            strokeLinecap="round"
                                                        />
                                                    </svg>
                                                    <div className="flex-1">
                                                        <div className="mb-3 flex items-center justify-between">
                                                            <h4 className="text-sm font-semibold text-gray-900">
                                                                2 Attachments
                                                            </h4>
                                                            <button className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700">
                                                                <svg
                                                                    width="16"
                                                                    height="16"
                                                                    viewBox="0 0 16 16"
                                                                    fill="none"
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                >
                                                                    <path
                                                                        d="M2 9.33333L2.15556 9.77778C2.76296 11.5556 3.06667 12.4444 3.77778 12.9444C4.48889 13.4444 5.42222 13.4444 7.28889 13.4444H8.71111C10.5778 13.4444 11.5111 13.4444 12.2222 12.9444C12.9333 12.4444 13.237 11.5556 13.8444 9.77778L14 9.33333M8 9.33333V2.66667M8 9.33333C7.5 9.33333 6.66667 7.95556 6.33333 7.66667M8 9.33333C8.5 9.33333 9.33333 7.95556 9.66667 7.66667"
                                                                        stroke="currentColor"
                                                                        strokeWidth="1.5"
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                    />
                                                                </svg>
                                                                download all
                                                            </button>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5">
                                                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded bg-red-100">
                                                                    <svg
                                                                        width="16"
                                                                        height="20"
                                                                        viewBox="0 0 16 20"
                                                                        fill="none"
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                    >
                                                                        <rect
                                                                            width="16"
                                                                            height="20"
                                                                            rx="2"
                                                                            fill="#DC2626"
                                                                        />
                                                                        <path
                                                                            d="M10 0L16 6H12C10.8954 6 10 5.10457 10 4V0Z"
                                                                            fill="#DC2626"
                                                                            fillOpacity="0.5"
                                                                        />
                                                                    </svg>
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-xs font-medium text-gray-900">
                                                                        Document
                                                                        name.pdf
                                                                    </p>
                                                                    <p className="text-xs text-gray-500">
                                                                        200 KB
                                                                    </p>
                                                                </div>
                                                                <button className="flex-shrink-0 text-gray-400 hover:text-gray-600">
                                                                    <svg
                                                                        width="16"
                                                                        height="16"
                                                                        viewBox="0 0 16 16"
                                                                        fill="none"
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                    >
                                                                        <path
                                                                            d="M2 9.33333L2.15556 9.77778C2.76296 11.5556 3.06667 12.4444 3.77778 12.9444C4.48889 13.4444 5.42222 13.4444 7.28889 13.4444H8.71111C10.5778 13.4444 11.5111 13.4444 12.2222 12.9444C12.9333 12.4444 13.237 11.5556 13.8444 9.77778L14 9.33333M8 9.33333V2.66667M8 9.33333C7.5 9.33333 6.66667 7.95556 6.33333 7.66667M8 9.33333C8.5 9.33333 9.33333 7.95556 9.66667 7.66667"
                                                                            stroke="#667085"
                                                                            strokeWidth="1.5"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5">
                                                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded bg-blue-100">
                                                                    <svg
                                                                        width="16"
                                                                        height="20"
                                                                        viewBox="0 0 16 20"
                                                                        fill="none"
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                    >
                                                                        <rect
                                                                            width="16"
                                                                            height="20"
                                                                            rx="2"
                                                                            fill="#2563EB"
                                                                        />
                                                                        <path
                                                                            d="M10 0L16 6H12C10.8954 6 10 5.10457 10 4V0Z"
                                                                            fill="#2563EB"
                                                                            fillOpacity="0.5"
                                                                        />
                                                                    </svg>
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-xs font-medium text-gray-900">
                                                                        Document
                                                                        name.doc
                                                                    </p>
                                                                    <p className="text-xs text-gray-500">
                                                                        5 KB
                                                                    </p>
                                                                </div>
                                                                <button className="flex-shrink-0 text-gray-400 hover:text-gray-600">
                                                                    <svg
                                                                        width="16"
                                                                        height="16"
                                                                        viewBox="0 0 16 16"
                                                                        fill="none"
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                    >
                                                                        <path
                                                                            d="M2 9.33333L2.15556 9.77778C2.76296 11.5556 3.06667 12.4444 3.77778 12.9444C4.48889 13.4444 5.42222 13.4444 7.28889 13.4444H8.71111C10.5778 13.4444 11.5111 13.4444 12.2222 12.9444C12.9333 12.4444 13.237 11.5556 13.8444 9.77778L14 9.33333M8 9.33333V2.66667M8 9.33333C7.5 9.33333 6.66667 7.95556 6.33333 7.66667M8 9.33333C8.5 9.33333 9.33333 7.95556 9.66667 7.66667"
                                                                            stroke="#667085"
                                                                            strokeWidth="1.5"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Email Activity */}
                                        <div className="rounded-lg border border-gray-200 bg-white p-4">
                                            <div className="mb-3 flex items-start justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-yellow-400 to-red-400"></div>
                                                    <div>
                                                        <span className="text-sm font-medium text-gray-900">
                                                            Srijit Magar
                                                        </span>
                                                        <span className="text-sm text-gray-500">
                                                            {' '}
                                                            sent an email
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    13 Wed, Sept 2023 05:12 PM
                                                </span>
                                            </div>
                                            <div className="pl-10">
                                                <div className="flex items-start gap-2">
                                                    <svg
                                                        width="16"
                                                        height="16"
                                                        viewBox="0 0 16 16"
                                                        fill="none"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="mt-0.5"
                                                    >
                                                        <path
                                                            d="M1.33333 4.66667L5.42222 7.22222C5.66667 7.37778 5.78889 7.45556 5.91667 7.5C6.03333 7.54074 6.15556 7.56667 6.27778 7.58148C6.41481 7.59815 6.55556 7.59815 6.83704 7.59815H9.16296C9.44444 7.59815 9.58519 7.59815 9.72222 7.58148C9.84444 7.56667 9.96667 7.54074 10.0833 7.5C10.2111 7.45556 10.3333 7.37778 10.5778 7.22222L14.6667 4.66667M4.53333 13.3333H11.4667C12.5867 13.3333 13.1467 13.3333 13.5745 13.1154C13.9508 12.9236 14.2568 12.6177 14.4485 12.2413C14.6667 11.8135 14.6667 11.2535 14.6667 10.1333V5.86667C14.6667 4.74657 14.6667 4.18652 14.4485 3.7587C14.2568 3.38237 13.9508 3.07641 13.5745 2.88466C13.1467 2.66667 12.5867 2.66667 11.4667 2.66667H4.53333C3.41323 2.66667 2.85318 2.66667 2.42536 2.88466C2.04903 3.07641 1.74307 3.38237 1.55132 3.7587C1.33333 4.18652 1.33333 4.74657 1.33333 5.86667V10.1333C1.33333 11.2535 1.33333 11.8135 1.55132 12.2413C1.74307 12.6177 2.04903 12.9236 2.42536 13.1154C2.85318 13.3333 3.41323 13.3333 4.53333 13.3333Z"
                                                            stroke="#667085"
                                                            strokeWidth="1.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                    <div className="flex-1">
                                                        <div className="mb-3">
                                                            <span className="text-xs text-gray-500">
                                                                Sub:
                                                            </span>
                                                            <span className="text-sm font-semibold text-gray-900">
                                                                {' '}
                                                                Email Subject
                                                            </span>
                                                        </div>
                                                        <div className="mb-3 space-y-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className="w-8 text-xs text-gray-500">
                                                                    To:
                                                                </span>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    <div className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2 py-1">
                                                                        <div className="h-4 w-4 rounded-full bg-gradient-to-br from-purple-400 to-pink-400"></div>
                                                                        <span className="text-xs font-medium text-gray-900">
                                                                            Ram
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2 py-1">
                                                                        <div className="h-4 w-4 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400"></div>
                                                                        <span className="text-xs font-medium text-gray-900">
                                                                            Hari
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="w-8 text-xs text-gray-500">
                                                                    CC:
                                                                </span>
                                                                <div className="flex gap-1.5">
                                                                    <div className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2 py-1">
                                                                        <div className="h-4 w-4 rounded-full bg-gradient-to-br from-green-400 to-teal-400"></div>
                                                                        <span className="text-xs font-medium text-gray-900">
                                                                            Partner
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-gray-600">
                                                            Lorem ipsum dolor
                                                            sit amet
                                                            consectetur. Hac
                                                            tempus pharetra
                                                            pellentesque quam
                                                            aliquam pretium
                                                            purus nulla tempus.
                                                            A facilisis egestas
                                                            lorem at leo
                                                            suspendisse leo
                                                            urna....
                                                            <button className="ml-1 font-semibold text-blue-600 hover:text-blue-700">
                                                                See more
                                                            </button>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
