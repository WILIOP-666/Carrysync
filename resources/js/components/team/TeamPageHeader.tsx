import { IconAssets } from "@/components/icon-assets";

interface TeamPageHeaderProps {
    title: string;
}

export default function TeamPageHeader({ title }: TeamPageHeaderProps) {
    return (
        <div className="bg-white p-4 rounded border shadow-sm flex justify-between items-center">
            <div className="flex items-center gap-2">
                <IconAssets name="team" className="w-5 h-5 text-[#6C63FF]" />
                <span className="text-gray-500">Teams</span>
                <IconAssets name="chevron-left" className="w-4 h-4 text-gray-400" />
                <span className="font-semibold text-gray-800">{title}</span>
            </div>

            <div className="flex items-center gap-3">
                <select className="border rounded-md py-2 px-3 text-sm">
                    <option>Branch: Kathmandu</option>
                </select>

                <div className="relative">
                    <IconAssets
                        name="calendar"
                        className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                    <IconAssets
                        name="chevron-down"
                        className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                    <select
                        className="border rounded-md py-2 pl-10 pr-10 text-sm appearance-none"
                        defaultValue=""
                    >
                        <option value="" disabled hidden>Date</option>
                        <option value="today">Today</option>
                        <option value="yesterday">Yesterday</option>
                        <option value="last7">Last 7 Days</option>
                    </select>
                </div>
            </div>
        </div>
    );
}
