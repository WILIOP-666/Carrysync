import React from 'react';
import { useForm } from '@inertiajs/react';
import { IconAssets } from '@/components/icon-assets';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Briefcase } from 'lucide-react';
import { useNotification } from '@/contexts/NotificationContext';

interface Props {
    education: any;
    onClose: () => void;
    master_degree_levels: any[];
    master_subject_areas: any[];
    master_subjects: any[];
    master_score_types: any[];
}

interface EducationForm {
    degree_title: string;
    degree_level_id: string | number;
    institution: string;
    subject_area_id: string | number;
    subject_id: string | number;
    course_start: string;
    course_end: string;
    academic_score: string | number;
    score_type_id: string | number;
}

export default function EducationEdit({
    education,
    onClose,
    master_degree_levels,
    master_subject_areas,
    master_subjects,
    master_score_types,
}: Props) {
    const { showNotification } = useNotification();
    const [scoreTypeError, setScoreTypeError] = React.useState('');
    const [academicScoreError, setAcademicScoreError] = React.useState('');

    const { data, setData, put, processing, reset, errors } = useForm<EducationForm>({
        degree_title: education.degree_title || '',
        degree_level_id: education.degree_level_id || '',
        institution: education.institution || '',
        subject_area_id: education.subject_area_id || '',
        subject_id: education.subject_id || '',
        course_start: education.course_start || '',
        course_end: education.course_end || '',
        academic_score: education.academic_score || '',
        score_type_id: education.score_type?.id || '',
    });

    const handleClose = () => {
        reset();
        onClose();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (data.academic_score && !data.score_type_id) {
            setScoreTypeError('Please select score type.');
            return;
        }
        if (academicScoreError) {
            return;
        }
        put(`/education/update/${education.id}`, {
            onSuccess: () => {
                showNotification('success', 'Education updated successfully');
                setScoreTypeError('');
                setAcademicScoreError('');
                handleClose();
            },
        });
    };

    return (
        <>
            <div
                className="fixed inset-0 z-40 bg-crm-backdrop-60/70 transition-opacity duration-300"
                onClick={handleClose}
            />

            <div className="fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-160 rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl animate-in slide-in-from-right duration-300">
                <div className="flex h-full w-full flex-col rounded-lg bg-white">
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <div className="flex items-center gap-2.5">
                            <Briefcase className="h-4 w-4 text-crm-primary-normal" />
                            <h3 className="text-sm font-semibold text-crm-grey-h1">
                                Edit Education
                            </h3>
                        </div>
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                            aria-label="Close"
                        >
                            <IconAssets name="Round close" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5">
                            <div className="space-y-1.5">
                                <Label className="text-sm font-medium text-crm-grey-h2">
                                    Degree Title <span className="text-crm-danger-400">*</span>
                                </Label>
                                <Input
                                    type="text"
                                    value={data.degree_title}
                                    onChange={(e) => setData('degree_title', e.target.value)}
                                />
                                {errors.degree_title && (
                                    <p className="text-sm text-crm-danger-400">{errors.degree_title}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-sm font-medium text-crm-grey-h2">
                                    Degree Level <span className="text-crm-danger-400">*</span>
                                </Label>
                                <Select
                                    value={String(data.degree_level_id ?? '')}
                                    onValueChange={(value) => setData('degree_level_id', value)}
                                >
                                    <SelectTrigger className="text-crm-grey-h1">
                                        <SelectValue placeholder="Select level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {master_degree_levels.map((lvl) => (
                                            <SelectItem key={lvl.id} value={String(lvl.id)}>
                                                {lvl.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.degree_level_id && (
                                    <p className="text-sm text-crm-danger-400">{errors.degree_level_id}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label className="text-sm font-medium text-crm-grey-h2">
                                        Start Date <span className="text-crm-danger-400">*</span>
                                    </Label>
                                    <Input
                                        type="date"
                                        value={data.course_start}
                                        onChange={(e) => setData('course_start', e.target.value)}
                                    />
                                    {errors.course_start && (
                                        <p className="text-sm text-crm-danger-400">{errors.course_start}</p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-sm font-medium text-crm-grey-h2">End Date</Label>
                                    <Input
                                        type="date"
                                        value={data.course_end}
                                        onChange={(e) => setData('course_end', e.target.value)}
                                    />
                                    {errors.course_end && (
                                        <p className="text-sm text-crm-danger-400">{errors.course_end}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-sm font-medium text-crm-grey-h2">
                                    Institution <span className="text-crm-danger-400">*</span>
                                </Label>
                                <Input
                                    type="text"
                                    value={data.institution}
                                    onChange={(e) => setData('institution', e.target.value)}
                                />
                                {errors.institution && (
                                    <p className="text-sm text-crm-danger-400">{errors.institution}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-sm font-medium text-crm-grey-h2">
                                    Subject Area <span className="text-crm-danger-400">*</span>
                                </Label>
                                <Select
                                    value={String(data.subject_area_id ?? '')}
                                    onValueChange={(value) => {
                                        setData('subject_area_id', value);
                                        setData('subject_id', '');
                                    }}
                                >
                                    <SelectTrigger className="text-crm-grey-h1">
                                        <SelectValue placeholder="Select subject area" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {master_subject_areas.map((sub) => (
                                            <SelectItem key={sub.id} value={String(sub.id)}>
                                                {sub.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.subject_area_id && (
                                    <p className="text-sm text-crm-danger-400">{errors.subject_area_id}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-sm font-medium text-crm-grey-h2">
                                    Subject <span className="text-crm-danger-400">*</span>
                                </Label>
                                <Select
                                    value={String(data.subject_id ?? '')}
                                    onValueChange={(value) => setData('subject_id', value)}
                                    disabled={!data.subject_area_id}
                                >
                                    <SelectTrigger className="text-crm-grey-h1">
                                        <SelectValue placeholder="Select subject" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {master_subjects
                                            .filter((sub) => String(sub.subject_area_id) === String(data.subject_area_id))
                                            .map((sub) => (
                                                <SelectItem key={sub.id} value={String(sub.id)}>
                                                    {sub.name}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                                {errors.subject_id && (
                                    <p className="text-sm text-crm-danger-400">{errors.subject_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-crm-grey-h2">Academic Score</Label>
                                <div className="flex items-center gap-3">
                                    <RadioGroup
                                        value={data.score_type_id ? String(data.score_type_id) : ''}
                                        onValueChange={(value) => {
                                            setData('score_type_id', value);
                                            setScoreTypeError('');
                                        }}
                                        className="flex items-center gap-3"
                                    >
                                        {master_score_types.map((type) => (
                                            <label key={type.id} className="flex items-center gap-2 text-sm text-crm-grey-h2">
                                                <RadioGroupItem value={String(type.id)} />
                                                {type.name}
                                            </label>
                                        ))}
                                    </RadioGroup>
                                    <Input
                                        type="text"
                                        value={data.academic_score}
                                        inputMode="decimal"
                                        maxLength={8}
                                        placeholder="00"
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            setData('academic_score', value);
                                            if (!value) {
                                                setScoreTypeError('');
                                                setAcademicScoreError('');
                                                return;
                                            }
                                            if (value.length > 8) {
                                                setAcademicScoreError('Maksimal 8 karakter.');
                                                return;
                                            }
                                            if (!/^\d+(?:,\d+)?$/.test(value)) {
                                                setAcademicScoreError('Use numbers and comma, e.g. 99,5');
                                                return;
                                            }
                                            const numericValue = parseFloat(value.replace(',', '.'));
                                            if (!Number.isNaN(numericValue) && numericValue > 99) {
                                                setAcademicScoreError('Maximum value is 99,0');
                                                return;
                                            }
                                            setAcademicScoreError('');
                                        }}
                                        className="flex-1"
                                    />
                                </div>
                                {scoreTypeError && (
                                    <p className="text-sm text-crm-danger-400">{scoreTypeError}</p>
                                )}
                                {academicScoreError && (
                                    <p className="text-sm text-crm-danger-400">{academicScoreError}</p>
                                )}
                                {errors.academic_score && (
                                    <p className="text-sm text-crm-danger-400">{errors.academic_score}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={handleClose}
                                disabled={processing}
                                className="text-crm-primary-normal hover:bg-crm-selected-table hover:text-crm-primary-normal"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Saving...' : 'Update Changes'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
