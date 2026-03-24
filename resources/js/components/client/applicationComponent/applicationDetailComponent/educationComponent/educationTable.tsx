import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { router } from '@inertiajs/react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Pagination from '@/components/ui/pagination';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { useNotification } from '@/contexts/NotificationContext';
import { IconAssets } from '@/components/icon-assets';
import EducationCreate from '@/components/client/applicationComponent/applicationDetailComponent/educationComponent/educationCreate';
import EnglishScoreEdit from '@/components/client/applicationComponent/applicationDetailComponent/educationComponent/educationEnglishScoreCreate';
import OtherScoreEdit from '@/components/client/applicationComponent/applicationDetailComponent/educationComponent/educationOtherTestCreate';
import EducationEdit from './educationEdit';

interface Education {
    id: number;
    degree_title?: string;
    degree_level: { 
        name: string; 
        color?: string; 
        color_style?: string 
    };
    institution?: string;
    course_start?: string;
    course_end?: string;
    subject_area?: { name: string };
    subject?: { name: string };
    academic_score: string | number;
    score_type?: { id: number; name: string };
}

interface EnglishScore {
    id: number;
    english_test_id: number;
    master_test?: { name: string };
    listening: number | string | null;
    reading: number | string | null;
    writing: number | string | null;
    speaking: number | string | null;
    overall_score: number | string | null;
}

interface OtherScore {
    id: number;
    other_test_id: number;
    master_test?: { name: string };
    score: number | string | null;
}

type DeleteTarget =
    | { type: 'education'; id: number; label: string }
    | { type: 'english'; id: number; label: string }
    | null;

// Update Props untuk menerima objek Pagination
interface Props {
    clientId: number;
    educations: {
        data: Education[];
        links: {
            url: string | null;
            label: string;
            active: boolean;
        }[];
        current_page: number;
        last_page: number;
        per_page?: number;
        total: number;
        from: number;
        to: number;
    };
    english_scores: EnglishScore[];
    other_scores: OtherScore[];
    master_degree_levels: any[];
    master_subject_areas: any[];
    master_subjects: any[];
    master_score_types: any[];
    master_english_tests: any[];
    master_other_tests: any[];
}

const EDUCATION_COLUMNS = [
    { label: 'Degree Title', key: 'degree_title' },
    { label: 'Degree Level', key: 'degree_level.name' },
    { label: 'Institution', key: 'institution' },
    { label: 'Course Start', key: 'course_start' },
    { label: 'Course End', key: 'course_end' },
    { label: 'Subject Area', key: 'subject_area.name' },
    { label: 'Subject', key: 'subject.name' },
    { label: 'Academic Score', key: 'academic_score' },
] as const;

type EducationSortKey = (typeof EDUCATION_COLUMNS)[number]['key'];

const getNestedValue = (obj: any, path: string) => path.split('.').reduce((acc, part) => acc && acc[part], obj);

const formatDateSlash = (value?: string) => {
    if (!value) return '-';
    return value.replace(/-/g, '/');
};

export default function Educate({ 
    clientId, 
    educations,
    english_scores = [], 
    other_scores = [],
    master_degree_levels = [],
    master_subject_areas = [],
    master_subjects = [],
    master_score_types = [],
    master_english_tests = [],
    master_other_tests = []
}: Props) {
    const { showNotification } = useNotification();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEnglishEditOpen, setIsEnglishEditOpen] = useState(false);
    const [isOtherEditOpen, setIsOtherEditOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedEducation, setSelectedEducation] = useState<any>(null);
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

    const findEnglishScore = (testName: string) => {
        return english_scores.find(s => s.master_test?.name?.toUpperCase() === testName.toUpperCase());
    };

    const findOtherScore = (testName: string) => {
        return other_scores.find(s => s.master_test?.name?.toUpperCase() === testName.toUpperCase());
    };

    const handleDeleteConfirm = () => {
        if (!deleteTarget) return;

        const route =
            deleteTarget.type === 'education'
                ? `/education/destroy/${deleteTarget.id}`
                : `/education/english-score/destroy/${deleteTarget.id}`;

        const successMessage =
            deleteTarget.type === 'education'
                ? 'Education background deleted successfully'
                : `${deleteTarget.label} score deleted successfully`;

        const errorMessage =
            deleteTarget.type === 'education'
                ? 'Failed to delete education background'
                : `Failed to delete ${deleteTarget.label} score`;

        router.delete(route, {
            preserveScroll: true,
            onSuccess: () => showNotification('success', successMessage),
            onError: () => showNotification('error', errorMessage),
            onFinish: () => setDeleteTarget(null),
        });
    };

    const [sortConfig, setSortConfig] = useState<{ key: EducationSortKey | null; direction: SortDirection }>({
    key: null,
    direction: null
});

    const sortedData = useMemo(() => [...educations.data].sort((a, b) => {
        if (!sortConfig.key || !sortConfig.direction) return 0;

        let valA = getNestedValue(a, sortConfig.key);
        let valB = getNestedValue(b, sortConfig.key);

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    }), [educations.data, sortConfig.direction, sortConfig.key]);

    const requestSort = (key: EducationSortKey) => {
        if (sortConfig.key !== key) {
            setSortConfig({ key, direction: 'asc' });
            return;
        }
        if (sortConfig.direction === 'asc') {
            setSortConfig({ key, direction: 'desc' });
            return;
        }
        setSortConfig({ key: null, direction: null });
    };

    const getSortDirection = (key: EducationSortKey): SortDirection => {
        if (sortConfig.key !== key) return null;
        return sortConfig.direction;
    };

    const handleEducationPagination = (page: number, itemsPerPage?: number) => {
        const params = new URLSearchParams(window.location.search);
        params.set('tab', 'Education');
        params.set('page', String(page));

        if (itemsPerPage) {
            params.set('per_page', String(itemsPerPage));
        } else if (educations.per_page) {
            params.set('per_page', String(educations.per_page));
        }

        router.get(`${window.location.pathname}?${params.toString()}`, {}, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    return (
        <div className="min-h-screen">
            <div className="space-y-4 w-full max-w">
                
                {/* 1. EDUCATION BACKGROUND TABLE */}
                <div className="bg-white">
                    <div className="px-4 pt-4 pb-2 flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900">Education Background</h3>
                        <button 
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 rounded-md bg-[var(--crm-primary-normal)] px-3 py-2 text-xs font-medium text-white hover:bg-[var(--crm-primary-dark-hover)] transition-all"
                        >
                            <Plus size={14} className="mr-1" /> Add New
                        </button>
                    </div>
                    
                    <div className="px-4 pt-2 pb-4">
                        <div className="rounded-lg border border-[#E4E7EC] overflow-hidden">
                            <div className="overflow-x-auto">
                                <div className="w-full">
                                    <Table className="w-full border-collapse table-fixed">
                                        <TableHeader className="bg-crm-selected-table text-crm-grey-h3 font-semibold uppercase">
                                            <TableRow className="text-center hover:bg-transparent">
                                                {EDUCATION_COLUMNS.map((col) => (
                                                    <TableHead 
                                                        key={col.key}
                                                        sortable
                                                        sortDirection={getSortDirection(col.key)}
                                                        onSort={() => requestSort(col.key)}
                                                        hideMenu
                                                        className="p-3 hover:bg-crm-hover-table-selection transition-colors text-center [&>div]:justify-center [&>div>div]:justify-center"
                                                    >
                                                        {col.label}
                                                    </TableHead>
                                                ))}
                                                <TableHead className="p-3 text-center w-24">Action</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody className="divide-y divide-crm-stroke-light">
                                            {sortedData.length > 0 ? (
                                                sortedData.map((edu) => (
                                                    <TableRow key={edu.id} className="text-left hover:bg-gray-50/50 transition-colors uppercase">
                                                        <TableCell className="p-3 text-xs text-crm-grey-h2 font-medium w-40 whitespace-normal break-words text-left align-middle">
                                                            {edu.degree_title}
                                                        </TableCell>
                                                        <TableCell className="p-3 align-middle w-44">
                                                            <div className="flex justify-center">
                                                                <span className={`inline-flex h-8 w-40 items-center justify-center rounded-full border px-3 text-xs font-semibold uppercase tracking-wide whitespace-nowrap ${edu.degree_level?.color_style || 'bg-crm-selected-table text-crm-grey-h3 border-crm-stroke-light'}`}>
                                                                    {edu.degree_level?.name}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="p-3 text-xs text-crm-grey-h3 whitespace-normal break-words text-left align-middle w-48">
                                                            {edu.institution || '-'}
                                                        </TableCell>
                                                        <TableCell className="p-3 text-xs text-crm-grey-h3 text-left align-middle w-28">
                                                            {formatDateSlash(edu.course_start)}
                                                        </TableCell>
                                                        <TableCell className="p-3 text-xs text-crm-grey-h3 text-left align-middle w-28">
                                                            {formatDateSlash(edu.course_end)}
                                                        </TableCell>
                                                        <TableCell className="p-3 text-xs text-crm-grey-h3 whitespace-normal break-words text-left align-middle w-48">
                                                            {edu.subject_area?.name || '-'}
                                                        </TableCell>
                                                        <TableCell className="p-3 text-xs text-crm-grey-h3 whitespace-normal break-words text-left align-middle w-48">
                                                            {edu.subject?.name || '-'}
                                                        </TableCell>
                                                        <TableCell className="p-3 text-xs text-crm-grey-h3 text-left align-middle w-24">
                                                            {edu.academic_score === null || edu.academic_score === '' ? '-' : edu.academic_score}
                                                        </TableCell>
                                                        
                                                        {/* ACTION COLUMN */}
                                                        <TableCell className="p-3 w-24">
                                                            <div className="flex items-center justify-center gap-3">
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    onClick={() => {
                                                                        setSelectedEducation(edu); 
                                                                        setIsEditModalOpen(true);
                                                                    }}
                                                                    className="h-auto w-auto p-0 text-crm-grey-h4 hover:text-crm-primary-normal transition-colors hover:bg-transparent"
                                                                >
                                                                    <IconAssets name="Edit" className="w-6 h-6" />
                                                                </Button>

                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    onClick={() =>
                                                                        setDeleteTarget({
                                                                            type: 'education',
                                                                            id: edu.id,
                                                                            label: edu.degree_title || 'Education',
                                                                        })
                                                                    }
                                                                    className="h-auto w-auto p-0 text-crm-grey-h4 hover:text-crm-danger-500 transition-colors hover:bg-transparent"
                                                                >
                                                                    <IconAssets name="Trash" className="w-6 h-6" />
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow className="hover:bg-transparent">
                                                    <TableCell colSpan={9} className="p-10 text-center text-crm-grey-h3 italic bg-crm-selected-table">
                                                        No education data found.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                    <Pagination
                                        currentPage={educations.current_page}
                                        totalPages={Math.max(1, educations.last_page)}
                                        itemsPerPage={educations.per_page ?? 5}
                                        onPageChange={(page) => handleEducationPagination(page)}
                                        onItemsPerPageChange={(items) => handleEducationPagination(1, items)}
                                        className="px-2"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. ENGLISH TEST SCORES */}
                <div className="bg-white">
                    <div className="px-4 pt-4 pb-2 flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900">English Test Scores</h3>
                        <Button
                            type="button"
                            onClick={() => setIsEnglishEditOpen(true)}
                            className="h-8 px-3 text-xs font-medium"
                        >
                            <IconAssets name="Edit" className="w-3.5 h-3.5 brightness-0 invert" /> Edit
                        </Button>
                    </div>
                    <div className="px-4 pt-2 pb-4">
                        <div className="overflow-x-auto rounded-lg border border-[#E4E7EC]">
                            <Table className="w-full border-collapse">
                                <TableHeader className="bg-crm-selected-table text-crm-grey-h3 font-semibold uppercase">
                                    <TableRow className="text-center hover:bg-transparent">
                                        <TableHead className="p-3 text-center">English Test Type</TableHead>
                                        <TableHead className="p-3 text-center">Speaking</TableHead>
                                        <TableHead className="p-3 text-center">Listening</TableHead>
                                        <TableHead className="p-3 text-center">Reading</TableHead>
                                        <TableHead className="p-3 text-center">Writing</TableHead>
                                        <TableHead className="p-3 text-center">Overall</TableHead>
                                        <TableHead className="p-3 text-center">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="divide-y divide-crm-stroke-light">
                                    {master_english_tests.map((master) => {
                                        const score = findEnglishScore(master.name);
                                        return (
                                            <TableRow key={master.id} className="hover:bg-crm-hover-table-selection transition-colors">
                                                <TableCell className="p-4 text-left text-xs text-crm-grey-h2 font-semibold uppercase tracking-wide whitespace-nowrap">
                                                    {master.name}
                                                </TableCell>
                                                <TableCell className="p-4 text-center text-xs text-crm-grey-h3">
                                                    {score?.speaking && Number(score.speaking) !== 0 ? score.speaking : '-'}
                                                </TableCell>
                                                <TableCell className="p-4 text-center text-xs text-crm-grey-h3">
                                                    {score?.listening && Number(score.listening) !== 0 ? score.listening : '-'}
                                                </TableCell>
                                                <TableCell className="p-4 text-center text-xs text-crm-grey-h3">
                                                    {score?.reading && Number(score.reading) !== 0 ? score.reading : '-'}
                                                </TableCell>
                                                <TableCell className="p-4 text-center text-xs text-crm-grey-h3">
                                                    {score?.writing && Number(score.writing) !== 0 ? score.writing : '-'}
                                                </TableCell>
                                                <TableCell className="p-4 text-center text-xs text-crm-grey-h3">
                                                    {score?.overall_score && Number(score.overall_score) !== 0 ? score.overall_score : '-'}
                                                </TableCell>

                                                <TableCell className="p-3">
                                                    <div className="flex items-center justify-center gap-3">
                                                        {score ? (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                className="h-auto w-auto p-0 text-crm-grey-h4 hover:text-crm-danger-500 transition-colors hover:bg-transparent"
                                                                title={`Delete ${master.name} score`}
                                                                onClick={() =>
                                                                    setDeleteTarget({
                                                                        type: 'english',
                                                                        id: score.id,
                                                                        label: master.name,
                                                                    })
                                                                }
                                                            >
                                                                <IconAssets name="Trash" className="w-6 h-6" />
                                                            </Button>
                                                        ) : (
                                                            <span className="text-crm-grey-h3 italic">-</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>

                {/* 3. OTHER TEST SCORES */}
                <div className="bg-white">
                    <div className="px-4 pt-4 pb-2 flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900">Other Test Scores</h3>
                        <Button
                            type="button"
                            onClick={() => setIsOtherEditOpen(true)}
                            className="h-8 px-3 text-xs font-medium"
                        >
                            <IconAssets name="Edit" className="w-3.5 h-3.5 brightness-0 invert" /> Edit
                        </Button>
                    </div>
                    <div className="px-4 pt-2 pb-4">
                        <div className="overflow-x-auto rounded-lg border border-[#E4E7EC]">
                            <Table className="w-full border-collapse">
                                <TableHeader className="bg-crm-selected-table text-crm-grey-h3 font-semibold uppercase">
                                    <TableRow className="text-center hover:bg-transparent">
                                        <TableHead
                                            rowSpan={2}
                                            className="p-4 text-center text-xs text-crm-grey-h2 font-bold bg-white"
                                        >
                                            Overall Scores
                                        </TableHead>
                                        {master_other_tests.map(master => (
                                            <TableHead key={master.id} className="p-3 text-xs text-center font-semibold uppercase">
                                                {master.name}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                    <TableRow className="text-center hover:bg-transparent bg-white">
                                        {master_other_tests.map(master => {
                                            const score = findOtherScore(master.name);
                                            return (
                                                <TableHead key={master.id} className="p-3 text-xs text-crm-grey-h2 bg-white whitespace-nowrap text-center font-medium normal-case">
                                                    {score?.score ?? <span className="text-crm-grey-h3 font-normal">-</span>}
                                                </TableHead>
                                            );
                                        })}
                                    </TableRow>
                                </TableHeader>
                            </Table>
                        </div>
                    </div>
                </div>
            </div>

            {/* PEMANGGILAN MODAL */}
            {isModalOpen && (
                <EducationCreate 
                    clientId={clientId}
                    onClose={() => setIsModalOpen(false)}
                    master_degree_levels={master_degree_levels}
                    master_subject_areas={master_subject_areas}
                    master_subjects={master_subjects}
                    master_score_types={master_score_types}
                />
            )}
            {isEditModalOpen && selectedEducation && (
                <EducationEdit 
                    education={selectedEducation} // Kirim objek data yang dipilih
                    onClose={() => {
                        setIsEditModalOpen(false);
                        setSelectedEducation(null);
                    }}
                    master_degree_levels={master_degree_levels}
                    master_subject_areas={master_subject_areas}
                    master_subjects={master_subjects}
                    master_score_types={master_score_types}
                />
            )}
            {isEnglishEditOpen && (
                <EnglishScoreEdit
                    clientId={clientId}
                    onClose={() => setIsEnglishEditOpen(false)}
                    master_english_tests={master_english_tests}
                    existing_scores={english_scores}
                />
            )}

            {/* 3. TAMBAHKAN MODAL OTHER SCORE */}
            {isOtherEditOpen && (
                <OtherScoreEdit
                    clientId={clientId}
                    onClose={() => setIsOtherEditOpen(false)}
                    master_other_tests={master_other_tests}
                    existing_scores={other_scores}
                />
            )}

            <ConfirmationDialog
                open={!!deleteTarget}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
                title={
                    deleteTarget?.type === 'education'
                        ? 'Delete Education'
                        : 'Delete English Score'
                }
                description={
                    <>
                        Are you sure you want to delete{' '}
                        <span className="font-semibold text-gray-900">
                            "{deleteTarget?.label}"
                        </span>
                        ?
                        <br />
                        <span className="text-sm text-gray-500">
                            This action cannot be undone.
                        </span>
                    </>
                }
                confirmText="Delete"
                variant="destructive"
                onConfirm={handleDeleteConfirm}
            />
        </div>
    );
}
