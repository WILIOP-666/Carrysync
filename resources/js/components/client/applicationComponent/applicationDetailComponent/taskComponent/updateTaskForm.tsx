import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function TaskForm() {
    const [isOpen, setIsOpen] = useState(true);

    if (!isOpen) return null;

    return (
        <div className="mx-auto w-full max-w-[795px] p-4 md:p-6">
            <div className="flex flex-col gap-4 rounded-lg bg-[#EDEDF3] p-4 md:p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M10.3086 7.40039H14.6836"
                                stroke="#606078"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M5.31641 7.40039L5.94141 8.02539L7.81641 6.15039"
                                stroke="#606078"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M10.3086 13.2334H14.6836"
                                stroke="#606078"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M5.31641 13.2334L5.94141 13.8584L7.81641 11.9834"
                                stroke="#606078"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M7.50033 18.3337H12.5003C16.667 18.3337 18.3337 16.667 18.3337 12.5003V7.50033C18.3337 3.33366 16.667 1.66699 12.5003 1.66699H7.50033C3.33366 1.66699 1.66699 3.33366 1.66699 7.50033V12.5003C1.66699 16.667 3.33366 18.3337 7.50033 18.3337Z"
                                stroke="#606078"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <h2 className="text-grey-h1 text-sm font-medium">
                            Task Title name here
                        </h2>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M10.0003 18.3327C14.5837 18.3327 18.3337 14.5827 18.3337 9.99935C18.3337 5.41602 14.5837 1.66602 10.0003 1.66602C5.41699 1.66602 1.66699 5.41602 1.66699 9.99935C1.66699 14.5827 5.41699 18.3327 10.0003 18.3327Z"
                                stroke="#979797"
                                strokeWidth="1.11111"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M7.64355 12.3583L12.3602 7.6416"
                                stroke="#979797"
                                strokeWidth="1.15385"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M12.3602 12.3583L7.64355 7.6416"
                                stroke="#979797"
                                strokeWidth="1.11111"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </div>

                {/* Main Card */}
                <div className="flex flex-col rounded-md bg-white">
                    {/* Client Info Section */}
                    <div className="border-brand-primary flex flex-col gap-3 border-b-4 px-4 py-3.5 md:px-6">
                        <div className="flex items-center justify-between">
                            <span className="text-grey-h4 text-xs">
                                Client Name
                            </span>
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-400"></div>
                                <span className="text-grey-h1 text-xs font-medium">
                                    Nisha Giri Puri
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-grey-h4 text-xs">
                                Product
                            </span>
                            <span className="text-grey-h1 text-xs font-medium">
                                Student Visa(subclass 500)
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-grey-h4 text-xs">Stage</span>
                            <span className="text-grey-h1 text-xs font-medium">
                                Request for missing documents
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-grey-h4 text-xs">
                                Added By
                            </span>
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400"></div>
                                <span className="text-grey-h1 text-xs font-medium">
                                    Raja Swarnakar
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Form Fields Section */}
                    <div className="flex flex-col gap-6 px-4 pt-6 pb-0 md:px-6">
                        {/* Row 1: Assignee and Category */}
                        <div className="flex flex-col gap-4 md:flex-row md:gap-6">
                            <div className="flex flex-1 flex-col gap-1.5">
                                <label className="text-grey-h3 text-xs font-medium">
                                    Assignee
                                </label>
                                <div className="bg-grey-extraLight border-stroke-hard flex items-center justify-between rounded-lg border px-3 py-2.5">
                                    <span className="border-stroke-hard bg-grey-hoverTable text-brand-primary inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium">
                                        In Review
                                    </span>
                                    <svg
                                        width="18"
                                        height="18"
                                        viewBox="0 0 18 18"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M4.49902 6.75L8.99902 11.25L13.499 6.75"
                                            stroke="#979797"
                                            strokeWidth="1.66667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <div className="flex flex-1 flex-col gap-1.5">
                                <label className="text-grey-h3 text-xs font-medium">
                                    Category
                                </label>
                                <div className="bg-grey-extraLight border-stroke-hard flex items-center rounded-lg border px-3 py-2.5">
                                    <span className="text-grey-muted flex-1 text-xs font-medium">
                                        Follow Up
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Row 2: Assignee (with avatar) and Priority */}
                        <div className="flex flex-col gap-4 md:flex-row md:gap-6">
                            <div className="flex flex-1 flex-col gap-1.5">
                                <label className="text-grey-h3 text-xs font-medium">
                                    Assignee
                                </label>
                                <div className="bg-grey-extraLight border-stroke-hard flex items-center gap-2 rounded-lg border px-3 py-2.5">
                                    <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400"></div>
                                    <span className="text-grey-h2 flex-1 text-xs font-medium">
                                        Raja Swarnakar
                                    </span>
                                    <svg
                                        width="18"
                                        height="18"
                                        viewBox="0 0 18 18"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M4.49902 6.75L8.99902 11.25L13.499 6.75"
                                            stroke="#979797"
                                            strokeWidth="1.66667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <div className="flex flex-1 flex-col gap-1.5">
                                <label className="text-grey-h3 text-xs font-medium">
                                    Priority
                                </label>
                                <div className="bg-grey-extraLight border-stroke-hard flex items-center justify-between rounded-lg border px-3 py-2">
                                    <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-yellow-400 px-2 py-0.5 text-xs font-medium text-yellow-600">
                                        <svg
                                            width="8"
                                            height="8"
                                            viewBox="0 0 8 8"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <circle
                                                cx="4"
                                                cy="4"
                                                r="3"
                                                fill="#F8A332"
                                            />
                                        </svg>
                                        High
                                    </span>
                                    <svg
                                        width="18"
                                        height="18"
                                        viewBox="0 0 18 18"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M4.49902 6.75L8.99902 11.25L13.499 6.75"
                                            stroke="#979797"
                                            strokeWidth="1.66667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Row 3: Due Date and Time */}
                        <div className="flex flex-col gap-4 md:flex-row md:gap-6">
                            <div className="flex flex-1 flex-col gap-1.5">
                                <label className="text-grey-h3 text-xs font-medium">
                                    Due Date
                                </label>
                                <div className="bg-grey-extraLight border-stroke-hard flex items-center gap-2 rounded-lg border px-3 py-2.5">
                                    <svg
                                        width="18"
                                        height="18"
                                        viewBox="0 0 18 18"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M15.75 7.5H2.25M12 1.5V4.5M6 1.5V4.5M5.85 16.5H12.15C13.4101 16.5 14.0402 16.5 14.5215 16.2548C14.9448 16.039 15.289 15.6948 15.5048 15.2715C15.75 14.7902 15.75 14.1601 15.75 12.9V6.6C15.75 5.33988 15.75 4.70982 15.5048 4.22852C15.289 3.80516 14.9448 3.46095 14.5215 3.24524C14.0402 3 13.4101 3 12.15 3H5.85C4.58988 3 3.95982 3 3.47852 3.24524C3.05516 3.46095 2.71095 3.80516 2.49524 4.22852C2.25 4.70982 2.25 5.33988 2.25 6.6V12.9C2.25 14.1601 2.25 14.7902 2.49524 15.2715C2.71095 15.6948 3.05516 16.039 3.47852 16.2548C3.95982 16.5 4.58988 16.5 5.85 16.5Z"
                                            stroke="#979797"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <span className="text-grey-h1 flex-1 text-xs">
                                        2024-02-12
                                    </span>
                                </div>
                                <p className="text-grey-muted text-xs">
                                    Date must be in YYYY-MM-DD (2024-02-12)
                                    format.
                                </p>
                            </div>
                            <div className="flex flex-1 flex-col gap-1.5">
                                <label className="text-grey-h3 text-xs font-medium">
                                    Time
                                </label>
                                <div className="bg-grey-extraLight border-stroke-hard flex items-center gap-2 rounded-lg border px-3 py-2.5">
                                    <svg
                                        width="18"
                                        height="18"
                                        viewBox="0 0 18 18"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M16.5 9C16.5 13.14 13.14 16.5 9 16.5C4.86 16.5 1.5 13.14 1.5 9C1.5 4.86 4.86 1.5 9 1.5C13.14 1.5 16.5 4.86 16.5 9Z"
                                            stroke="#979797"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M11.7827 11.3853L9.45766 9.99781C9.05266 9.75781 8.72266 9.18031 8.72266 8.70781V5.63281"
                                            stroke="#979797"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <span className="text-grey-h1 flex-1 text-xs">
                                        08:00 AM
                                    </span>
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 16 16"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M4.66699 10.0003L8.00033 13.3337L11.3337 10.0003M4.66699 6.00033L8.00033 2.66699L11.3337 6.00033"
                                            stroke="#979797"
                                            strokeWidth="1.33"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Reminder Section */}
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col items-start gap-2.5 md:flex-row md:items-center">
                                <div className="flex w-full flex-1 flex-col gap-4 md:flex-row md:gap-6">
                                    <div className="flex flex-1 flex-col gap-1.5">
                                        <label className="text-grey-h3 text-xs font-medium">
                                            Assignee
                                        </label>
                                        <div className="bg-grey-extraLight border-stroke-hard flex items-center rounded-lg border px-3 py-2.5">
                                            <span className="text-grey-h2 flex-1 text-xs font-medium">
                                                Email
                                            </span>
                                            <svg
                                                width="18"
                                                height="18"
                                                viewBox="0 0 18 18"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M4.49902 6.75L8.99902 11.25L13.499 6.75"
                                                    stroke="#979797"
                                                    strokeWidth="1.66667"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="flex flex-1 flex-col gap-1.5">
                                        <label className="text-grey-h3 text-xs font-medium">
                                            Before
                                        </label>
                                        <div className="bg-grey-extraLight border-stroke-hard flex items-center overflow-hidden rounded-lg border">
                                            <input
                                                type="text"
                                                value="2"
                                                className="text-grey-h1 flex-1 bg-transparent px-3 py-2 text-xs outline-none"
                                            />
                                            <div className="border-stroke-hard flex items-center gap-1 border-l px-3 py-2.5">
                                                <span className="text-grey-h2 text-xs font-medium">
                                                    Hrs
                                                </span>
                                                <svg
                                                    width="18"
                                                    height="18"
                                                    viewBox="0 0 18 18"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M4.49902 6.75L8.99902 11.25L13.499 6.75"
                                                        stroke="#979797"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-0 md:pt-6">
                                    <button className="p-1.5">
                                        <Trash2 className="text-grey-muted h-6 w-6" />
                                    </button>
                                </div>
                            </div>
                            <button className="text-brand-blue flex items-center gap-2 text-xs font-medium">
                                <Plus className="h-5 w-5" />
                                Add Reminder
                            </button>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-stroke-light my-6 border-t"></div>

                    {/* Description and Followers Section */}
                    <div className="flex flex-col gap-4 px-4 md:px-6">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-grey-h3 text-xs font-medium">
                                Description
                            </label>
                            <textarea
                                className="bg-grey-extraLight border-stroke-hard text-grey-h1 resize-none rounded-lg border px-3.5 py-3 text-xs outline-none"
                                rows={3}
                                defaultValue="Lorem ipsum dolor sit amet consectetur. Viverra faucibus placerat sit nulla. Diam et quis aenean."
                            />
                            <p className="text-grey-muted text-xs">
                                This is a hint text to help user.
                            </p>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-grey-h3 text-xs font-medium">
                                Followers
                            </label>
                            <div className="bg-grey-extraLight border-stroke-hard flex items-center gap-2 rounded-lg border px-3 py-2.5">
                                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400"></div>
                                <span className="text-grey-h2 flex-1 text-xs font-medium">
                                    Raja Swarnakar
                                </span>
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 18 18"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M4.49902 6.75L8.99902 11.25L13.499 6.75"
                                        stroke="#979797"
                                        strokeWidth="1.66667"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-stroke-light my-6 border-t"></div>

                    {/* Upload Attachments Section */}
                    <div className="flex flex-col gap-2.5 px-4 md:px-6">
                        <div className="flex items-center gap-2">
                            <label className="text-grey-h3 text-xs font-medium">
                                Upload Attachments
                            </label>
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 18 18"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M5.45739 2.91957C8.11221 0.276809 12.4155 0.276809 15.0703 2.91957C17.7266 5.56375 17.7266 9.85187 15.0703 12.496L12.3143 15.2395C10.8772 16.6702 8.54814 16.6702 7.11099 15.2395C5.67243 13.8075 5.67243 11.4847 7.11099 10.0526L9.31581 7.85786C9.53598 7.63869 9.89213 7.6395 10.1113 7.85967C10.3305 8.07984 10.3297 8.43599 10.1095 8.65516L7.90468 10.85C6.90787 11.8422 6.90787 13.45 7.90468 14.4422C8.9029 15.4359 10.5224 15.4359 11.5206 14.4422L14.2766 11.6987C16.4911 9.49432 16.4911 5.9213 14.2766 3.71688C12.0607 1.51104 8.46697 1.51104 6.25107 3.71688L3.49505 6.46037C1.58498 8.36176 1.58498 11.4434 3.49505 13.3448C3.71522 13.564 3.71603 13.9202 3.49686 14.1403C3.27769 14.3605 2.92154 14.3613 2.70137 14.1421C0.349544 11.801 0.349543 8.0042 2.70137 5.66306L5.45739 2.91957Z"
                                    fill="#979797"
                                />
                            </svg>
                        </div>

                        {/* File Previews */}
                        <div className="flex flex-col gap-4 md:flex-row">
                            {/* PDF File */}
                            <div className="border-stroke-light flex flex-1 items-start gap-3 rounded-xl border bg-white p-4">
                                <div className="relative h-10 w-10 flex-shrink-0">
                                    <svg
                                        width="32"
                                        height="40"
                                        viewBox="0 0 32 40"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="absolute top-0 left-1"
                                    >
                                        <path
                                            d="M0 4C0 1.79086 1.79086 0 4 0H20L32 12V36C32 38.2091 30.2091 40 28 40H4C1.79086 40 0 38.2091 0 36V4Z"
                                            fill="#D53A25"
                                        />
                                        <path
                                            opacity="0.3"
                                            d="M20 0L32 12H24C21.7909 12 20 10.2091 20 8V0Z"
                                            fill="white"
                                        />
                                    </svg>
                                    <div className="absolute top-[23px] left-1 w-8 text-center text-[9px] font-bold text-white">
                                        PDF
                                    </div>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-grey-h1 truncate text-xs font-medium">
                                        Tech design requirements.pdf
                                    </p>
                                    <p className="text-grey-h3 text-xs font-medium">
                                        200 KB
                                    </p>
                                </div>
                                <button>
                                    <Trash2 className="text-grey-muted h-5 w-5" />
                                </button>
                            </div>

                            {/* JPG File */}
                            <div className="border-stroke-light flex flex-1 items-start gap-3 rounded-xl border bg-white p-4">
                                <div className="relative h-10 w-10 flex-shrink-0">
                                    <svg
                                        width="32"
                                        height="40"
                                        viewBox="0 0 32 40"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="absolute top-0 left-1"
                                    >
                                        <path
                                            d="M0 4C0 1.79086 1.79086 0 4 0H20L32 12V36C32 38.2091 30.2091 40 28 40H4C1.79086 40 0 38.2091 0 36V4Z"
                                            fill="#6363AE"
                                        />
                                        <path
                                            opacity="0.3"
                                            d="M20 0L32 12H24C21.7909 12 20 10.2091 20 8V0Z"
                                            fill="white"
                                        />
                                    </svg>
                                    <div className="absolute top-[23px] left-1 w-8 text-center text-[9px] font-bold text-white">
                                        JPG
                                    </div>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-grey-h1 truncate text-xs font-medium">
                                        Tech design requirements.pdf
                                    </p>
                                    <p className="text-grey-h3 text-xs font-medium">
                                        200 KB
                                    </p>
                                </div>
                                <button>
                                    <Trash2 className="text-grey-muted h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Comment Section */}
                    <div className="mt-6 mb-0 flex flex-col gap-1.5 px-4 md:px-6">
                        <label className="text-grey-h3 text-xs font-medium">
                            Comment
                        </label>
                        <textarea
                            className="bg-grey-extraLight border-brand-primary resize-none rounded-lg border px-3.5 py-3 text-xs shadow-sm outline-none"
                            rows={4}
                            defaultValue="Hi @Bisham, @Sanil_Dai , We should discuss the tagging features for the comment section related to the task. This feature was proposed to the client, and they have also emphasized its importance."
                        />
                        <p className="text-grey-muted text-xs">
                            This is a hint text to help user.
                        </p>
                    </div>

                    {/* Footer */}
                    <div className="border-stroke-light mt-6 flex flex-col items-stretch justify-between gap-4 border-t bg-white px-4 py-3.5 shadow-[0_-2px_5px_0_rgba(0,0,0,0.01)] md:flex-row md:items-center md:px-6">
                        <button className="border-danger-primary text-danger-primary rounded-lg border bg-white px-3.5 py-2.5 text-xs font-medium shadow-sm">
                            Delete Task
                        </button>
                        <div className="flex items-center justify-end gap-4">
                            <button className="text-brand-blue text-xs font-medium">
                                Cancel
                            </button>
                            <button className="bg-brand-primary rounded-lg px-3.5 py-2.5 text-xs font-medium text-white shadow-sm">
                                Update
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
