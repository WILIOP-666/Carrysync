export default function Timeline() {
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
        <>
            {/* Timeline Sidebar */}
            <div className="w-96 rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 px-6 py-4">
                    <h3 className="text-sm font-semibold text-gray-900">
                        Timeline
                    </h3>
                </div>
                <div className="p-6">
                    {/* Timeline Numbers */}
                    <div className="mb-6 flex justify-between text-xs font-medium text-purple-600">
                        {[
                            '01',
                            '02',
                            '04',
                            '05',
                            '06',
                            '07',
                            '08',
                            '09',
                            '10',
                            '11',
                        ].map((num) => (
                            <span key={num}>{num}</span>
                        ))}
                    </div>

                    {/* Timeline Visual */}
                    <div className="relative h-96">
                        {/* Grid Lines */}
                        <div className="absolute inset-0 flex justify-between">
                            {Array.from({ length: 10 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-full w-px bg-gray-200"
                                ></div>
                            ))}
                        </div>

                        {/* Timeline Items */}
                        <div className="absolute top-5 left-0 flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
                            <div className="h-4 w-4 flex-shrink-0 rounded-full border-4 border-gray-300 bg-gray-500"></div>
                            <span className="text-xs whitespace-nowrap text-gray-900">
                                Initial Consultation
                            </span>
                            <div className="flex -space-x-1.5">
                                <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-purple-400 to-pink-400"></div>
                                <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-blue-400 to-cyan-400"></div>
                            </div>
                        </div>

                        <div className="absolute top-16 left-16 flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
                            <div className="h-4 w-4 flex-shrink-0 rounded-full border-4 border-gray-300 bg-gray-400"></div>
                            <span className="text-xs whitespace-nowrap text-gray-900">
                                Send Checklist...
                            </span>
                            <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-green-400 to-teal-400"></div>
                        </div>

                        <div className="absolute top-28 left-8 flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
                            <div className="h-4 w-4 flex-shrink-0 rounded-full border-4 border-gray-300 bg-gray-500"></div>
                            <span className="text-xs whitespace-nowrap text-gray-900">
                                Engagement C...
                            </span>
                            <div className="flex -space-x-1.5">
                                <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-yellow-400 to-orange-400"></div>
                                <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-pink-400 to-red-400"></div>
                            </div>
                        </div>

                        <div className="absolute top-40 left-8 flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
                            <div className="h-4 w-4 flex-shrink-0 rounded-full border-4 border-gray-300 bg-gray-500"></div>
                            <span className="text-xs whitespace-nowrap text-gray-900">
                                Request for ....
                            </span>
                            <div className="flex -space-x-1.5">
                                <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-blue-400 to-indigo-400"></div>
                                <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-purple-400 to-pink-400"></div>
                            </div>
                        </div>

                        <div className="absolute top-40 right-12 flex items-center gap-2 rounded-full border border-purple-200 bg-purple-100 px-2 py-1">
                            <div className="h-4 w-4 flex-shrink-0 rounded-full border-4 border-purple-300 bg-gray-800"></div>
                            <span className="text-xs font-medium whitespace-nowrap text-gray-900">
                                Visa Draft
                            </span>
                            <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-cyan-400 to-blue-400"></div>
                        </div>

                        <div className="absolute top-52 left-12 flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
                            <div className="h-4 w-4 flex-shrink-0 rounded-full border-4 border-gray-300 bg-gray-400"></div>
                            <span className="text-xs whitespace-nowrap text-gray-900">
                                Send Draft ..
                            </span>
                            <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-green-400 to-emerald-400"></div>
                        </div>

                        <div className="absolute top-64 left-20 flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
                            <div className="h-4 w-4 flex-shrink-0 rounded-full border-4 border-gray-300 bg-gray-400"></div>
                            <span className="text-xs whitespace-nowrap text-gray-900">
                                Received feedback..
                            </span>
                            <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-orange-400 to-red-400"></div>
                        </div>

                        <div className="absolute top-76 left-20 flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
                            <div className="h-4 w-4 flex-shrink-0 rounded-full border-4 border-gray-300 bg-gray-400"></div>
                            <span className="text-xs whitespace-nowrap text-gray-900">
                                Draft amended ....
                            </span>
                            <div className="flex -space-x-1.5">
                                <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-indigo-400 to-purple-400"></div>
                                <div className="h-5 w-5 rounded-full border border-white bg-gradient-to-br from-pink-400 to-rose-400"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
