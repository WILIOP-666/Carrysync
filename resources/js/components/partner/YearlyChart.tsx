import { ChevronDown } from 'lucide-react';

interface ChartData {
    month: string;
    inProgress: number;
    enrolled: number;
    completed: number;
    discontinued: number;
}

const chartData: ChartData[] = [
    {
        month: 'Jan',
        inProgress: 100,
        enrolled: 120,
        completed: 80,
        discontinued: 50,
    },
    {
        month: 'Feb',
        inProgress: 110,
        enrolled: 140,
        completed: 90,
        discontinued: 60,
    },
    {
        month: 'Mar',
        inProgress: 95,
        enrolled: 100,
        completed: 75,
        discontinued: 45,
    },
    {
        month: 'Apr',
        inProgress: 120,
        enrolled: 130,
        completed: 85,
        discontinued: 55,
    },
    {
        month: 'May',
        inProgress: 85,
        enrolled: 110,
        completed: 70,
        discontinued: 40,
    },
    {
        month: 'Jun',
        inProgress: 105,
        enrolled: 125,
        completed: 80,
        discontinued: 50,
    },
    {
        month: 'Jul',
        inProgress: 115,
        enrolled: 135,
        completed: 90,
        discontinued: 60,
    },
    {
        month: 'Aug',
        inProgress: 100,
        enrolled: 120,
        completed: 85,
        discontinued: 55,
    },
    {
        month: 'Sep',
        inProgress: 90,
        enrolled: 100,
        completed: 70,
        discontinued: 45,
    },
    {
        month: 'Oct',
        inProgress: 130,
        enrolled: 150,
        completed: 100,
        discontinued: 70,
    },
    {
        month: 'Nov',
        inProgress: 110,
        enrolled: 140,
        completed: 95,
        discontinued: 65,
    },
    {
        month: 'Dec',
        inProgress: 95,
        enrolled: 115,
        completed: 80,
        discontinued: 50,
    },
];

const getMaxValue = () => {
    return Math.max(
        ...chartData.map(
            (d) => d.inProgress + d.enrolled + d.completed + d.discontinued,
        ),
    );
};

const getBarHeight = (value: number, section: number, maxTotal: number) => {
    return (section / maxTotal) * 200;
};

export function YearlyChart() {
    const maxTotal = getMaxValue();

    return (
        <div className="border-design-border-dark overflow-hidden rounded-lg border bg-white">
            <div className="border-design-border-light border-b px-4 py-4 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="text-design-text-dark text-base font-semibold">
                        Yearly Overview
                    </h3>
                    <div className="flex items-center gap-3">
                        <button className="border-design-border-dark text-design-text-muted flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium whitespace-nowrap hover:bg-gray-50">
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="none"
                            >
                                <path
                                    d="M17.5 8.33366H2.5M13.3333 1.66699V5.00033M6.66667 1.66699V5.00033"
                                    stroke="currentColor"
                                    strokeWidth="1.33"
                                    strokeLinecap="round"
                                />
                            </svg>
                            <span>2025</span>
                            <ChevronDown size={16} />
                        </button>
                        <button className="text-design-text-muted hidden p-1 hover:bg-gray-50 sm:block">
                            <svg
                                className="h-6 w-6"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                            >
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
                    <div className="flex items-center gap-2">
                        <div
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: '#FAB55B' }}
                        />
                        <span className="text-design-text-tertiary text-sm">
                            In Progress
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: '#E6DA3D' }}
                        />
                        <span className="text-design-text-tertiary text-sm">
                            Enrolled
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: '#75E0A7' }}
                        />
                        <span className="text-design-text-tertiary text-sm">
                            Completed
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: '#FF8372' }}
                        />
                        <span className="text-design-text-tertiary text-sm">
                            Discontinued
                        </span>
                    </div>
                </div>

                {/* Y-Axis Labels */}
                <div className="flex gap-4">
                    <div className="text-design-text-tertiary flex w-10 flex-col justify-between text-right text-xs">
                        <span>500</span>
                        <span>400</span>
                        <span>300</span>
                        <span>200</span>
                        <span>100</span>
                        <span>0</span>
                    </div>

                    {/* Chart */}
                    <div className="items-flex-end flex flex-1 justify-between gap-2 pt-4">
                        {chartData.map((data) => {
                            const total =
                                data.inProgress +
                                data.enrolled +
                                data.completed +
                                data.discontinued;
                            const h1 = getBarHeight(
                                data.inProgress,
                                data.inProgress,
                                maxTotal,
                            );
                            const h2 = getBarHeight(
                                data.enrolled,
                                data.enrolled,
                                maxTotal,
                            );
                            const h3 = getBarHeight(
                                data.completed,
                                data.completed,
                                maxTotal,
                            );
                            const h4 = getBarHeight(
                                data.discontinued,
                                data.discontinued,
                                maxTotal,
                            );

                            return (
                                <div
                                    key={data.month}
                                    className="flex flex-1 flex-col items-center gap-2"
                                >
                                    <div
                                        className="flex h-48 flex-col-reverse justify-start"
                                        style={{ width: '24px' }}
                                    >
                                        {h1 > 0 && (
                                            <div
                                                style={{
                                                    height: `${h1}px`,
                                                    backgroundColor: '#FAB55B',
                                                }}
                                            />
                                        )}
                                        {h2 > 0 && (
                                            <div
                                                style={{
                                                    height: `${h2}px`,
                                                    backgroundColor: '#E6DA3D',
                                                }}
                                            />
                                        )}
                                        {h3 > 0 && (
                                            <div
                                                style={{
                                                    height: `${h3}px`,
                                                    backgroundColor: '#75E0A7',
                                                }}
                                            />
                                        )}
                                        {h4 > 0 && (
                                            <div
                                                style={{
                                                    height: `${h4}px`,
                                                    backgroundColor: '#FF8372',
                                                }}
                                            />
                                        )}
                                    </div>
                                    <span className="text-design-text-tertiary text-xs">
                                        {data.month}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* X-Axis Label */}
                <div className="mt-4 flex justify-center">
                    <span className="text-design-text-tertiary text-xs font-medium">
                        Month
                    </span>
                </div>
            </div>
        </div>
    );
}
