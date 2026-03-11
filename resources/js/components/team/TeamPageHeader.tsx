import { IconAssets } from "@/components/icon-assets";

interface TeamPageHeaderProps {
    title: string;
}

export default function TeamPageHeader({ title }: TeamPageHeaderProps) {
    return (
        <div className=" p-4 rounded border border-crm-stroke-hard bg-crm-grey-input shadow-sm flex justify-between items-center">
            <div className="flex items-center gap-2">
                <IconAssets name="team" className="w-5 h-5 text-crm-primary-normal" />
                <span className="text-crm-grey-muted-text">Teams</span>
                <IconAssets name="chevron-left" className="w-4 h-4 text-crm-grey-muted-text" />
                <span className="font-semibold text-crm-grey-h1">{title}</span>
            </div>

            <div className="flex items-center gap-3">
                <select className="border border-crm-stroke-hard bg-crm-grey-input rounded-md py-2 px-3 text-sm">
                    <option>Branch: Kathmandu</option>
                </select>

                <div className="relative">
                    <IconAssets
                        name="calendar"
                        className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-crm-grey-muted-text"
                    />
                    <IconAssets
                        name="chevron-down"
                        className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-crm-grey-muted-text"
                    />
                    <select
                        className="border border-crm-stroke-hard bg-crm-grey-input rounded-md py-2 pl-10 pr-10 text-sm appearance-none"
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
