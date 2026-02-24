import { ChevronLeft, Printer, ArrowLeft, ArrowRight } from 'lucide-react';

interface Application {
    id: string;
    workflow: string;
    product: string;
    partner: string;
    partnerSubtext?: string;
    salesForecast?: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    startedDate: string;
    lastUpdated?: string;
    partnerClientId?: string;
}

interface ApplicationDetailHeaderProps {
    application: Application;
    currentStage: { id: number; name: string } | null;
    progress: number;
    canMoveNext: boolean;
    canMovePrevious: boolean;
    stageLoading: boolean;
    onBack: () => void;
    onNextStage: () => void;
    onPreviousStage: () => void;
    onDiscontinue?: () => void;
    onPrint?: () => void;
}

export default function ApplicationDetailHeader({
    application,
    currentStage,
    progress,
    canMoveNext,
    canMovePrevious,
    stageLoading,
    onBack,
    onNextStage,
    onPreviousStage,
    onDiscontinue,
    onPrint,
}: ApplicationDetailHeaderProps) {
    return (
        <div className="mb-4">
            {/* ── Top bar: back arrow + current stage + progress ── */}
            <div className="flex items-center justify-between px-1 py-5 mb-2">
                {/* Left side */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="flex items-center justify-center w-8 h-8 rounded-full border border-crm-grey-muted-text text-crm-grey-muted-text hover:bg-crm-grey-muted-hover hover:text-crm-grey-muted-text transition-colors shadow-sm">
                        <ChevronLeft size={16} />
                    </button>
                    <div className="flex items-center gap-2 text-sm text-crm-grey-h3">
                        <span className="font-medium">Current Stage :</span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-crm-stroke-hard bg-white px-3 py-2 text-xs font-medium text-crm-primary-normal shadow-sm">
                            <span className="h-2 w-2 rounded-full bg-crm-primary-normal"></span>
                            {currentStage?.name ?? 'Loading...'}
                        </span>
                    </div>
                </div>

                {/* Right side: progress */}
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-600">Progress :</span>
                    <div className="h-2.5 w-56 rounded-full bg-gray-200 overflow-hidden">
                        <div
                            className="h-full rounded-full bg-green-500 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <span className="text-sm font-semibold text-gray-700 w-8 text-right">{progress}%</span>
                </div>
            </div>

            {/* ── Main card ── */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                {/* Card header row */}
                <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100">
                    {/* Left: title + product / partner */}
                    <div>
                        <h2 className="text-base font-semibold text-gray-800 tracking-tight mb-1">
                            Application details
                        </h2>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium text-crm-primary-normal">{application.product}</span>
                            <span className="text-gray-400 text-base leading-none">.</span>
                            <span className="font-medium text-crm-primary-normal">{application.partner}</span>
                        </div>
                    </div>

                    {/* Right: print + nav buttons */}
                    <div className="flex items-center gap-2">
                        {/* Print icon */}
                        <button
                            onClick={onPrint}
                            className="flex items-center justify-center w-9 h-9 rounded-lg border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
                            title="Print"
                        >
                            <Printer size={16} />
                        </button>

                        {/* Previous */}
                        <button
                            onClick={onPreviousStage}
                            disabled={!canMovePrevious || stageLoading}
                            className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                        >
                            <ArrowLeft size={14} />
                            Previous
                        </button>

                        {/* Next Stage */}
                        <button
                            onClick={onNextStage}
                            disabled={!canMoveNext || stageLoading}
                            className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                        >
                            {stageLoading ? 'Loading…' : 'Next Stage'}
                            {!stageLoading && <ArrowRight size={14} />}
                        </button>

                        {/* Discontinue */}
                        <button
                            onClick={onDiscontinue}
                            className="rounded-lg border border-red-400 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                        >
                            Discontinue
                        </button>
                    </div>
                </div>

                {/* Meta info row */}
                <div className="flex flex-wrap items-center divide-x divide-crm-stroke-hard px-6 py-5 text-sm">
                    <div className="flex items-center gap-1.5 pr-5">
                        <span className="text-crm-grey-h4">Workflow :</span>
                        <span className="font-medium text-crm-grey-h1">{application.workflow}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-5">
                        <span className="text-crm-grey-h4">Application ID :</span>
                        <span className="font-medium text-crm-grey-h1">{application.id}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-5">
                        <span className="text-crm-grey-h4">Partner's Client ID :</span>
                        <span className="font-medium text-crm-grey-h1">{application.partnerClientId ?? '-'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-5">
                        <span className="text-crm-grey-h4">Last Updated :</span>
                        <span className="font-medium text-crm-grey-h1">{application.lastUpdated ?? '—'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 pl-5">
                        <span className="text-crm-grey-h4">Started at :</span>
                        <span className="font-medium text-crm-grey-h1">{application.startedDate}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
