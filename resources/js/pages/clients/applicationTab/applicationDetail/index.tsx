/**
 * index.tsx — Inertia entry point for the standalone application-detail page.
 *
 * This is a thin wrapper:
 *   - Provides AppLayout + breadcrumbs
 *   - Manages stage state (progress, next/prev) for the header
 *   - Delegates all tab / content rendering to <ApplicationDetailPage> (detail.tsx)
 *
 * Because the controller renders THIS file, and `clients/detail.tsx` embeds
 * <ApplicationDetailPage> directly, both entry points share exactly the same UI.
 */

import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import axios from 'axios';
import StageNavigation from '@/components/client/applicationComponent/applicationDetailComponent/activitiesComponent/stageNavigation';
import ApplicationDetailHeader from '@/components/client/applicationComponent/applicationDetailHeader';
import ApplicationDetailPage from './detail';

// ── Types ──────────────────────────────────────────────────────────────────────

interface ClientInfo {
    id: string;
    name: string;
    email: string;
}

interface Application {
    id: string;
    workflow: string;
    workflow_id?: number;
    product: string;
    product_id?: number;
    partner: string;
    partner_id?: number;
    partnerSubtext?: string;
    salesForecast: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    raw_status?: string;
    startedDate: string;
    lastUpdated?: string;
    createdAt: string;
    updatedAt: string;
    client: ClientInfo;
}

interface PageProps {
    application: Application;
    [key: string]: unknown;
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function ApplicationDetailIndexPage() {
    const { application } = usePage<PageProps>().props;

    // ── Breadcrumbs ─────────────────────────────────────────────────────────
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Clients',                          href: '/clients' },
        { title: application.client.name,            href: `/clients/${application.client.id}/detail` },
        { title: application.product || application.workflow, href: '#' },
    ];

    // ── Stage / progress state ───────────────────────────────────────────────
    const [currentStage,    setCurrentStage]    = useState<any>(null);
    const [canMoveNext,     setCanMoveNext]     = useState(false);
    const [canMovePrevious, setCanMovePrevious] = useState(false);
    const [stageLoading,    setStageLoading]    = useState(false);
    const [progress,        setProgress]        = useState(0);
    const [stageRefreshKey, setStageRefreshKey] = useState(0);

    const handleStageUpdate = (stageData: any) => {
        setCurrentStage(stageData.current_stage);
        setCanMoveNext(stageData.can_move_next);
        setCanMovePrevious(stageData.can_move_previous);
        if (stageData.stages?.length > 0) {
            const done = stageData.stages.filter((s: any) => s.status === 'completed').length;
            setProgress(Math.round((done / stageData.stages.length) * 100));
        }
    };

    const handleNextStage = async () => {
        if (stageLoading) return;
        try {
            setStageLoading(true);
            await axios.post(`/client-applications/${application.id}/stages/next`);
            setStageRefreshKey(k => k + 1);  // re-fetch stage nav + all tab content
        } catch (err: any) {
            // Error is handled by the backend response
            console.error(err.response?.data?.error ?? 'Failed to move to next stage');
        } finally {
            setStageLoading(false);
        }
    };

    const handlePreviousStage = async () => {
        if (stageLoading) return;
        try {
            setStageLoading(true);
            await axios.post(`/client-applications/${application.id}/stages/previous`);
            setStageRefreshKey(k => k + 1);  // re-fetch stage nav + all tab content
        } catch (err: any) {
            console.error(err.response?.data?.error ?? 'Failed to go back to previous stage');
        } finally {
            setStageLoading(false);
        }
    };

    const handleBack = () => {
        router.visit(`/clients/${application.client.id}/detail?tab=Applications`);
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${application.product} — Application Detail`} />

            <div className="bg-crm-main-fill-bg/50 px-6 pb-6">
                {/* Hidden stage navigator — drives state only; key forces re-fetch after stage change */}
                <div className="hidden">
                    <StageNavigation
                        key={stageRefreshKey}
                        applicationId={application.id}
                        onStageChange={handleStageUpdate}
                        headless={true}
                    />
                </div>

                {/* Shared header component (same as in clients/detail.tsx) */}
                <ApplicationDetailHeader
                    application={application}
                    currentStage={currentStage}
                    progress={progress}
                    canMoveNext={canMoveNext}
                    canMovePrevious={canMovePrevious}
                    stageLoading={stageLoading}
                    onBack={handleBack}
                    onNextStage={handleNextStage}
                    onPreviousStage={handlePreviousStage}
                />

                {/* Shared content component — same as embedded in clients/detail.tsx */}
                <ApplicationDetailPage application={application} refreshTrigger={stageRefreshKey} />
            </div>
        </AppLayout>
    );
}
