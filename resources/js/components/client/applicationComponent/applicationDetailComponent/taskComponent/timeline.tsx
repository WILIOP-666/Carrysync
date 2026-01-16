import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const timelineItems = [
    {
        id: 1,
        title: 'Initial  Consultation',
        month: '01',
        avatars: [
            'https://i.pravatar.cc/150?img=5',
            'https://i.pravatar.cc/150?img=8',
        ],
    },
    {
        id: 2,
        title: 'Send Checklist, ...',
        month: '02',
        avatars: ['https://i.pravatar.cc/150?img=9'],
    },
    {
        id: 3,
        title: 'Engagement C...',
        month: '04',
        avatars: [
            'https://i.pravatar.cc/150?img=12',
            'https://i.pravatar.cc/150?img=5',
        ],
    },
    {
        id: 4,
        title: 'Request for ....',
        month: '05',
        avatars: [
            'https://i.pravatar.cc/150?img=8',
            'https://i.pravatar.cc/150?img=9',
        ],
    },
    {
        id: 5,
        title: 'Visa Draft',
        month: '06',
        avatars: ['https://i.pravatar.cc/150?img=12'],
        isActive: true,
    },
    {
        id: 6,
        title: 'Send Draft ..',
        month: '07',
        avatars: ['https://i.pravatar.cc/150?img=5'],
    },
];

export function Timeline() {
    const months = ['01', '02', '04', '05', '06', '07', '08', '09', '10', '11'];

    return (
        <div className="flex max-w-xs flex-1 flex-col rounded-md bg-white">
            <div className="border-stroke-light flex h-[50px] flex-col justify-center border-b px-6 py-3">
                <span className="text-grey-h2 text-sm font-medium">
                    Timeline
                </span>
            </div>

            <div className="flex flex-1 flex-col gap-6 px-6 py-6">
                {/* Month Headers */}
                <div className="flex items-start justify-between">
                    {months.map((month) => (
                        <span
                            key={month}
                            className="text-primary-normal text-xs font-normal"
                        >
                            {month}
                        </span>
                    ))}
                </div>

                {/* Timeline Items */}
                <div className="relative flex flex-1 flex-col">
                    {/* Vertical Grid Lines */}
                    <div className="pointer-events-none absolute inset-0 flex justify-between">
                        {months.map((month, index) => (
                            <div
                                key={month}
                                className={`h-full w-px ${
                                    index % 3 === 0
                                        ? 'border-stroke-light border-l'
                                        : 'border-stroke-light/50 border-l'
                                }`}
                            />
                        ))}
                    </div>

                    {/* Timeline Items */}
                    <div className="relative space-y-3 pr-1">
                        {timelineItems.map((item, index) => (
                            <div
                                key={item.id}
                                className="bg-main-fill-bg relative inline-flex items-center gap-2 rounded-full px-2 py-1"
                                style={{
                                    marginLeft: `${index * 15}%`,
                                    maxWidth: 'fit-content',
                                }}
                            >
                                <div
                                    className={`h-[15px] w-[15px] flex-shrink-0 rounded-full border-4 ${
                                        item.isActive
                                            ? 'bg-grey-h2 border-stroke-hard'
                                            : 'bg-grey-h4 border-stroke-hard'
                                    }`}
                                />
                                <span className="text-grey-h2 text-xs font-normal whitespace-nowrap">
                                    {item.title}
                                </span>
                                <div className="flex items-center -space-x-1.5">
                                    {item.avatars.map((avatar, avatarIndex) => (
                                        <Avatar
                                            key={avatarIndex}
                                            className="h-6 w-6 border-2 border-white"
                                        >
                                            <AvatarImage src={avatar} />
                                            <AvatarFallback>U</AvatarFallback>
                                        </Avatar>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
