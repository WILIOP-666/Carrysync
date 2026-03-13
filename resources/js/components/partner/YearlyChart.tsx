import { useRef, useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export interface ChartPoint {
    month: string;
    inProgress: number;
    enrolled: number;
    completed: number;
    discontinued: number;
}

interface ChartData {
    month: string;
    inProgress: number;
    enrolled: number;
    completed: number;
    discontinued: number;
}

interface YearlyChartProps {
    data?: ChartPoint[];
    availableYears?: number[];
    selectedYear?: number;
    onYearChange?: (year: number) => void;
}

const ALL_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const EMPTY_DATA: ChartData[] = ALL_MONTHS.map((month) => ({
    month, inProgress: 0, enrolled: 0, completed: 0, discontinued: 0,
}));

function niceMax(rawMax: number): number {
    if (rawMax === 0) return 5;
    // Round up to a nice number
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
    const candidates = [1, 2, 5, 10].map(f => f * magnitude);
    const nice = candidates.find(c => c >= rawMax) ?? rawMax;
    return nice;
}

function getYTicks(max: number): number[] {
    // Always 5 ticks from 0 to max
    const step = max / 5;
    return [max, max - step, max - step * 2, max - step * 3, step, 0].map(v => Math.round(v));
}

export function YearlyChart({ data, availableYears, selectedYear, onYearChange }: YearlyChartProps) {
    const currentYear = new Date().getFullYear();
    const years = availableYears ?? [currentYear];
    const [internalYear, setInternalYear] = useState(selectedYear ?? currentYear);
    const [showYearPicker, setShowYearPicker] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    const yearRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const activeYear = selectedYear ?? internalYear;

    useEffect(() => {
        function handler(e: MouseEvent) {
            if (yearRef.current && !yearRef.current.contains(e.target as Node)) {
                setShowYearPicker(false);
            }
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setShowMenu(false);
            }
        }
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    function handleYearSelect(year: number) {
        setInternalYear(year);
        onYearChange?.(year);
        setShowYearPicker(false);
    }

    const chartData: ChartData[] = ALL_MONTHS.map((month) => {
        const found = data?.find(d => d.month === month);
        return found ?? { month, inProgress: 0, enrolled: 0, completed: 0, discontinued: 0 };
    });

    const rawMax = Math.max(
        ...chartData.map(d => d.inProgress + d.enrolled + d.completed + d.discontinued),
        0,
    );

    const maxTotal = niceMax(rawMax);
    const yTicks = getYTicks(maxTotal);
    const chartHeight = 200;

    function getBarHeight(value: number) {
        if (maxTotal === 0) return 0;
        return (value / maxTotal) * chartHeight;
    }

    return (
        <div className="border-design-border-dark overflow-hidden rounded-lg border bg-white">
            {/* Header */}
            <div className="border-design-border-light border-b px-4 py-4 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="text-design-text-dark text-base font-semibold">Yearly Overview</h3>
                    <div className="flex items-center gap-3">

                        {/* Year picker */}
                        <div className="relative" ref={yearRef}>
                            <button
                                onClick={() => setShowYearPicker(v => !v)}
                                className="border-design-border-dark text-design-text-muted flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium whitespace-nowrap hover:bg-gray-50"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
                                    <path d="M17.5 8.33366H2.5M13.3333 1.66699V5.00033M6.66667 1.66699V5.00033" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" />
                                </svg>
                                <span>{activeYear}</span>
                                <ChevronDown size={16} className={`transition-transform ${showYearPicker ? 'rotate-180' : ''}`} />
                            </button>
                            {showYearPicker && (
                                <div className="absolute right-0 top-10 z-50 w-28 rounded-lg border border-gray-200 bg-white shadow-lg py-1">
                                    {years.map(year => (
                                        <button
                                            key={year}
                                            onClick={() => handleYearSelect(year)}
                                            className={`w-full px-3 py-2 text-left text-xs hover:bg-gray-50 ${year === activeYear ? 'font-semibold text-primary' : 'text-gray-700'}`}
                                        >
                                            {year}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* More menu */}
                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setShowMenu(v => !v)}
                                className="text-design-text-muted p-1 rounded hover:bg-gray-50"
                            >
                                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="1" />
                                    <circle cx="19" cy="12" r="1" />
                                    <circle cx="5" cy="12" r="1" />
                                </svg>
                            </button>
                            {showMenu && (
                                <div className="absolute right-0 top-8 z-50 w-40 rounded-lg border border-gray-200 bg-white shadow-lg py-1">
                                    <button
                                        className="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
                                        onClick={() => { setShowMenu(false); }}
                                    >
                                        Download PNG
                                    </button>
                                    <button
                                        className="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
                                        onClick={() => { setShowMenu(false); }}
                                    >
                                        Download CSV
                                    </button>
                                    <button
                                        className="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
                                        onClick={() => { setShowMenu(false); }}
                                    >
                                        View full data
                                    </button>
                                </div>
                            )}
                        </div>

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
                    {/* Dynamic Y-axis ticks */}
                    <div className="text-design-text-tertiary flex w-10 flex-col justify-between text-right text-xs" style={{ height: `${chartHeight}px` }}>
                        {yTicks.map((tick) => (
                            <span key={tick}>{tick}</span>
                        ))}
                    </div>

                    <div className="flex flex-1 items-end justify-between gap-1">
                        {chartData.map((d) => {
                            const h1 = getBarHeight(d.inProgress);
                            const h2 = getBarHeight(d.enrolled);
                            const h3 = getBarHeight(d.completed);
                            const h4 = getBarHeight(d.discontinued);

                            return (
                                <div key={d.month} className="flex flex-1 flex-col items-center gap-2">
                                    <div
                                        className="flex flex-col-reverse justify-start overflow-hidden rounded-sm"
                                        style={{ width: '24px', height: `${chartHeight}px` }}
                                    >
                                        {h1 > 0 && <div style={{ height: `${h1}px`, backgroundColor: '#FAB55B', flexShrink: 0 }} />}
                                        {h2 > 0 && <div style={{ height: `${h2}px`, backgroundColor: '#E6DA3D', flexShrink: 0 }} />}
                                        {h3 > 0 && <div style={{ height: `${h3}px`, backgroundColor: '#75E0A7', flexShrink: 0 }} />}
                                        {h4 > 0 && <div style={{ height: `${h4}px`, backgroundColor: '#FF8372', flexShrink: 0 }} />}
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