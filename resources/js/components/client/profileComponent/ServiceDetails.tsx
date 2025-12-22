import { ChevronDown } from 'lucide-react';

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

interface ServiceDetailsProps {
    followers: Tag[];
    onFollowersChange: (followers: Tag[]) => void;
    tags: Tag[];
    onTagsChange: (tags: Tag[]) => void;
    applications: Application[];
}

export default function ServiceDetails({
    followers,
    onFollowersChange,
    tags,
    onTagsChange,
    applications,
}: ServiceDetailsProps) {
    const removeTag = (id: string, type: 'followers' | 'tags') => {
        if (type === 'followers') {
            onFollowersChange(followers.filter((t) => t.id !== id));
        } else {
            onTagsChange(tags.filter((t) => t.id !== id));
        }
    };

    return (
        <div className="p-6">
            <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Followers
                        </label>
                        <div className="flex min-h-[42px] items-center gap-2 rounded-lg border-[0.5px] border-[#D0D5DD] bg-white px-3 py-2.5">
                            <div className="flex flex-1 flex-wrap items-center gap-2">
                                {followers.map((follower) => (
                                    <div
                                        key={follower.id}
                                        className="inline-flex items-center gap-1 rounded-md border-[0.5px] border-[#D0D5DD] bg-white px-2 py-[3px]"
                                    >
                                        <img
                                            src={follower.avatar}
                                            alt=""
                                            className="h-4 w-4 rounded-full"
                                        />
                                        <span className="text-xs leading-[18px] font-medium text-[#344054]">
                                            {follower.label}
                                        </span>
                                        <button
                                            onClick={() =>
                                                removeTag(
                                                    follower.id,
                                                    'followers',
                                                )
                                            }
                                            className="rounded-[3.429px] p-[2.286px] transition-colors hover:bg-gray-100"
                                        >
                                            <svg
                                                width="11.429"
                                                height="11.429"
                                                viewBox="0 0 12 12"
                                                fill="none"
                                            >
                                                <path
                                                    d="M8.57171 2.85693L2.85742 8.57122M2.85742 2.85693L8.57171 8.57122"
                                                    stroke="#979797"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <ChevronDown
                                className="h-[18px] w-[18px] flex-shrink-0 text-[#979797]"
                                strokeWidth={1.67}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Assignee *
                        </label>
                        <div className="flex min-h-[42px] items-center gap-2 rounded-lg border-[0.5px] border-[#D0D5DD] bg-white px-3 py-2.5">
                            <img
                                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Raja"
                                alt="Raja Swarnakar"
                                className="h-6 w-6 rounded-full"
                            />
                            <span className="flex-1 text-xs leading-[18px] font-medium text-[#344054]">
                                Raja Swarnakar
                            </span>
                            <ChevronDown
                                className="h-[18px] w-[18px] flex-shrink-0 text-[#979797]"
                                strokeWidth={1.67}
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Choose Source
                        </label>
                        <div className="flex min-h-[42px] items-center gap-2 rounded-lg border-[0.5px] border-[#D0D5DD] bg-white px-3 py-2.5">
                            <span className="flex-1 text-xs leading-[18px] text-[#606078]">
                                Select Source
                            </span>
                            <ChevronDown
                                className="h-[18px] w-[18px] flex-shrink-0 text-[#979797]"
                                strokeWidth={1.67}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs leading-[18px] font-medium text-[#475467]">
                            Tags Name
                        </label>
                        <div className="flex min-h-[42px] items-center gap-2 rounded-lg border-[0.5px] border-[#D0D5DD] bg-white px-3 py-2.5">
                            <div className="flex flex-1 flex-wrap items-center gap-2">
                                {tags.map((tag) => (
                                    <div
                                        key={tag.id}
                                        className="inline-flex items-center gap-1 rounded-md border-[0.5px] border-[#D0D5DD] bg-white px-2 py-[3px]"
                                    >
                                        <span className="text-xs leading-[18px] font-medium text-[#344054]">
                                            {tag.label}
                                        </span>
                                        <button
                                            onClick={() =>
                                                removeTag(tag.id, 'tags')
                                            }
                                            className="rounded-[3.429px] p-[2.286px] transition-colors hover:bg-gray-100"
                                        >
                                            <svg
                                                width="11.429"
                                                height="11.429"
                                                viewBox="0 0 12 12"
                                                fill="none"
                                            >
                                                <path
                                                    d="M8.57171 2.85693L2.85742 8.57122M2.85742 2.85693L8.57171 8.57122"
                                                    stroke="#979797"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <ChevronDown
                                className="h-[18px] w-[18px] flex-shrink-0 text-[#979797]"
                                strokeWidth={1.67}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <span className="text-xs leading-[18px] font-medium text-[#475467]">
                            Applications
                        </span>
                        <div className="inline-flex items-center rounded-full border border-[#ABEFC6] bg-[#ECFDF3] px-2 py-[3px]">
                            <span className="text-xs leading-[18px] font-medium text-[#067647]">
                                {applications.length
                                    .toString()
                                    .padStart(2, '0')}
                            </span>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-[#D0D5DD]">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px]">
                                <thead>
                                    <tr className="bg-white">
                                        <th className="border-r-[0.5px] border-b-[0.5px] border-[#EAECF0] text-left">
                                            <div className="flex h-[52px] items-center gap-1 px-[18px] py-2">
                                                <span className="text-xs leading-[18px] font-normal text-[#475467]">
                                                    Workflow
                                                </span>
                                            </div>
                                        </th>
                                        <th className="border-r-[0.5px] border-b-[0.5px] border-[#EAECF0] text-left">
                                            <div className="flex h-[52px] items-center gap-1 px-[18px] py-2">
                                                <span className="text-xs leading-[18px] font-normal text-[#475467]">
                                                    Product
                                                </span>
                                            </div>
                                        </th>
                                        <th className="border-r-[0.5px] border-b-[0.5px] border-[#EAECF0] text-left">
                                            <div className="flex h-[52px] items-center gap-1 px-[18px] py-2">
                                                <span className="text-xs leading-[18px] font-normal text-[#475467]">
                                                    Partner
                                                </span>
                                            </div>
                                        </th>
                                        <th className="border-r-[0.5px] border-b-[0.5px] border-[#EAECF0] text-left">
                                            <div className="flex h-[52px] items-center gap-1 px-[18px] py-2">
                                                <span className="text-xs leading-[18px] font-normal text-[#475467]">
                                                    Stage
                                                </span>
                                            </div>
                                        </th>
                                        <th className="border-b-[0.5px] border-[#EAECF0] text-left">
                                            <div className="flex h-[52px] items-center px-[18px] py-2">
                                                <span className="text-xs leading-[18px] font-normal text-[#475467]">
                                                    Actions
                                                </span>
                                            </div>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applications.map((app, index) => (
                                        <tr
                                            key={app.id}
                                            className={`bg-white ${
                                                index < applications.length - 1
                                                    ? 'border-b-[0.5px] border-[#EAECF0]'
                                                    : ''
                                            }`}
                                        >
                                            <td className="h-[52px] border-r-[0.5px] border-[#EAECF0] px-[18px] py-2">
                                                <span className="text-xs leading-[18px] font-medium text-[#101828]">
                                                    {app.workflow}
                                                </span>
                                            </td>
                                            <td className="h-[52px] border-r-[0.5px] border-[#EAECF0] px-[18px] py-2">
                                                <span className="text-xs leading-[18px] font-normal text-[#101828]">
                                                    {app.product}
                                                </span>
                                            </td>
                                            <td className="h-[52px] border-r-[0.5px] border-[#EAECF0] px-[18px] py-2">
                                                <div className="flex flex-col">
                                                    <span className="text-xs leading-[18px] font-medium text-[#475467]">
                                                        {app.partner}
                                                    </span>
                                                    <span className="text-xs leading-[18px] font-normal text-[#475467]">
                                                        {app.partnerLocation}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="h-[52px] border-r-[0.5px] border-[#EAECF0] px-[18px] py-2">
                                                <span className="text-xs leading-[18px] font-normal text-[#101828]">
                                                    {app.stage}
                                                </span>
                                            </td>
                                            <td className="h-[52px] px-3 py-2">
                                                <button className="rounded transition-colors hover:bg-gray-50">
                                                    <svg
                                                        width="24"
                                                        height="24"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                    >
                                                        <path
                                                            d="M15.3333 7.00033V6.33366C15.3333 5.40024 15.3333 4.93353 15.1517 4.57701C14.9919 4.2634 14.7369 4.00844 14.4233 3.84865C14.0668 3.66699 13.6001 3.66699 12.6667 3.66699H11.3333C10.3999 3.66699 9.9332 3.66699 9.57668 3.84865C9.26308 4.00844 9.00811 4.2634 8.84832 4.57701C8.66667 4.93353 8.66667 5.40024 8.66667 6.33366V7.00033M10.3333 11.5837V15.7503M13.6667 11.5837V15.7503M4.5 7.00033H19.5M17.8333 7.00033V16.3337C17.8333 17.7338 17.8333 18.4339 17.5608 18.9686C17.3212 19.439 16.9387 19.8215 16.4683 20.0612C15.9335 20.3337 15.2335 20.3337 13.8333 20.3337H10.1667C8.76654 20.3337 8.06647 20.3337 7.53169 20.0612C7.06129 19.8215 6.67883 19.439 6.43915 18.9686C6.16667 18.4339 6.16667 17.7338 6.16667 16.3337V7.00033"
                                                            stroke="#979797"
                                                            strokeWidth="1.66667"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
