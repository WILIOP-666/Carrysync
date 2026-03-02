import { ChevronDown } from 'lucide-react';

interface ChartData {
    month: string;
    inProgress: number;
    enrolled: number;
    completed: number;
    discontinued: number;
}

export interface ChartPoint {
    month: string;
    inProgress: number;
    enrolled: number;
    completed: number;
    discontinued: number;
}

interface YearlyChartProps {
    data?: ChartPoint[];
}

const EMPTY_DATA: ChartData[] = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
].map((month) => ({ month, inProgress: 0, enrolled: 0, completed: 0, discontinued: 0 }));

const getBarHeight = (value: number, maxTotal: number) => {
    if (maxTotal === 0) return 0;
    return (value / maxTotal) * 200;
};

export function YearlyChart({ data }: YearlyChartProps) {
    const chartData: ChartData[] = data && data.length > 0 ? data : EMPTY_DATA;

    const maxTotal = Math.max(
        ...chartData.map(
            (d) => d.inProgress + d.enrolled + d.completed + d.discontinued,
        ),
        1,
    );

    return (
        <div className="border-design-border-dark overflow-hidden rounded-lg border bg-white">
            <div className="border-design-border-light border-b px-4 py-4 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="text-design-text-dark text-base font-semibold">
                        Yearly Overview
                    </h3>
                    <div className="flex items-center gap-3">
                        <button className="border-design-border-dark text-design-text-muted flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium whitespace-nowrap hover:bg-gray-50">
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
                                <path
                                    d="M17.5 8.33366H2.5M13.3333 1.66699V5.00033M6.66667 1.66699V5.00033"
                                    stroke="currentColor"
                                    strokeWidth="1.33"
                                    strokeLinecap="round"
                                />
                            </svg>
                            <span>{new Date().getFullYear()}</span>
                            <ChevronDown size={16} />
                        </button>
                        <button className="text-design-text-muted hidden p-1 hover:bg-gray-50 sm:block">
                            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="12" cy="12" r="1" />
                                <circle cx="19" cy="12" r="1" />
                                <circle cx="5" cy="12" r="1" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-4 sm:p-6">
                {/* Legend */}
                <div className="mb-6 flex flex-wrap gap-4 sm:mb-8 sm:gap-6">
                    {[
                        { label: 'In Progress', color: '#FAB55B' },
                        { label: 'Enrolled', color: '#E6DA3D' },
                        { label: 'Completed', color: '#75E0A7' },
                        { label: 'Discontinued', color: '#FF8372' },
                    ].map(({ label, color }) => (
                        <div key={label} className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                            <span className="text-design-text-tertiary text-sm">{label}</span>
                        </div>
                    ))}
                </div>

                {/* Y-Axis + Chart */}
                <div className="flex gap-4">
                    <div className="text-design-text-tertiary flex w-10 flex-col justify-between text-right text-xs">
                        <span>500</span>
                        <span>400</span>
                        <span>300</span>
                        <span>200</span>
                        <span>100</span>
                        <span>0</span>
                    </div>

                    <div className="items-flex-end flex flex-1 justify-between gap-2 pt-4">
                        {chartData.map((d) => {
                            const h1 = getBarHeight(d.inProgress, maxTotal);
                            const h2 = getBarHeight(d.enrolled, maxTotal);
                            const h3 = getBarHeight(d.completed, maxTotal);
                            const h4 = getBarHeight(d.discontinued, maxTotal);

                            return (
                                <div key={d.month} className="flex flex-1 flex-col items-center gap-2">
                                    <div
                                        className="flex h-48 flex-col-reverse justify-start"
                                        style={{ width: '24px' }}
                                    >
                                        {h1 > 0 && <div style={{ height: `${h1}px`, backgroundColor: '#FAB55B' }} />}
                                        {h2 > 0 && <div style={{ height: `${h2}px`, backgroundColor: '#E6DA3D' }} />}
                                        {h3 > 0 && <div style={{ height: `${h3}px`, backgroundColor: '#75E0A7' }} />}
                                        {h4 > 0 && <div style={{ height: `${h4}px`, backgroundColor: '#FF8372' }} />}
                                    </div>
                                    <span className="text-design-text-tertiary text-xs">{d.month}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* X-Axis Label */}
                <div className="mt-4 flex justify-center">
                    <span className="text-design-text-tertiary text-xs font-medium">Month</span>
                </div>
            </div>
        </div>
    );
}