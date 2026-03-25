import React from 'react';
import { useForm } from '@inertiajs/react';
import { IconAssets } from '@/components/icon-assets';
import { Button } from '@/components/ui/button';
import { NumberInput } from '@/components/ui/number-input';
import { useNotification } from '@/contexts/NotificationContext';

interface EnglishScoreItem {
    english_test_id: number;
    test_name: string;
    listening: string | number;
    reading: string | number;
    writing: string | number;
    speaking: string | number;
    overall_score: string | number;
}

interface FormState {
    client_id: number;
    scores: EnglishScoreItem[];
}

interface EnglishTestMaster {
    id: number;
    name: string;
}

interface ExistingEnglishScore {
    english_test_id: number;
    listening?: string | number | null;
    reading?: string | number | null;
    writing?: string | number | null;
    speaking?: string | number | null;
    overall_score?: string | number | null;
}

interface Props {
    clientId: number;
    master_english_tests: EnglishTestMaster[];
    existing_scores: ExistingEnglishScore[];
    onClose: () => void;
}

const MAX_ENGLISH_SCORE = 999999.99;
const MAX_INTEGER_DIGITS = 6;
const MAX_DECIMAL_DIGITS = 2;

function sanitizeScoreValue(value: string): string {
    if (value === '') {
        return '';
    }

    const normalized = value.replace(/[^\d.]/g, '');

    if (normalized === '') {
        return '';
    }

    const hasTrailingDot = normalized.endsWith('.');
    const [rawIntegerPart = '', ...decimalParts] = normalized.split('.');
    const integerPart = rawIntegerPart.slice(0, MAX_INTEGER_DIGITS);
    const decimalPart = decimalParts.join('').slice(0, MAX_DECIMAL_DIGITS);

    if (decimalParts.length > 0 || hasTrailingDot) {
        return `${integerPart || '0'}${hasTrailingDot && decimalPart === '' ? '.' : `.${decimalPart}`}`;
    }

    return integerPart;
}

function preventInvalidNumberKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (['-', '+', 'e', 'E'].includes(event.key)) {
        event.preventDefault();
    }
}

export default function EnglishScoreEdit({
    clientId,
    master_english_tests,
    existing_scores,
    onClose,
}: Props) {
    const { showNotification } = useNotification();
    const [scoreErrors, setScoreErrors] = React.useState<Record<string, string>>({});

    const scoreFields = [
        { key: 'speaking', label: 'Speaking' },
        { key: 'listening', label: 'Listening' },
        { key: 'reading', label: 'Reading' },
        { key: 'writing', label: 'Writing' },
        { key: 'overall_score', label: 'Overall' },
    ] as const;

    const { data, setData, post, processing, errors } = useForm<FormState>({
        client_id: clientId,
        scores: master_english_tests.map((master) => {
            const existing = existing_scores.find(
                (score) => Number(score.english_test_id) === Number(master.id),
            );

            return {
                english_test_id: master.id,
                test_name: master.name,
                listening: existing?.listening ?? '',
                reading: existing?.reading ?? '',
                writing: existing?.writing ?? '',
                speaking: existing?.speaking ?? '',
                overall_score: existing?.overall_score ?? '',
            };
        }),
    });

    const handleChange = (
        index: number,
        field: keyof EnglishScoreItem,
        value: string,
    ) => {
        const nextScores = [...data.scores];
        nextScores[index] = {
            ...nextScores[index],
            [field]: value,
        };
        setData('scores', nextScores);

        if (!value) {
            const nextErrors = { ...scoreErrors };
            delete nextErrors[`${index}-${field}`];
            setScoreErrors(nextErrors);
            return;
        }
        if (value.length > 8) {
            setScoreErrors({
                ...scoreErrors,
                [`${index}-${field}`]: 'Maksimal 8 karakter.',
            });
            return;
        }
        if (!/^\d+(?:,\d+)?$/.test(value)) {
            setScoreErrors({
                ...scoreErrors,
                [`${index}-${field}`]: 'Use numbers and comma, e.g. 99,5',
            });
            return;
        }
        const numericValue = parseFloat(value.replace(',', '.'));
        if (!Number.isNaN(numericValue) && numericValue > 99) {
            setScoreErrors({
                ...scoreErrors,
                [`${index}-${field}`]: 'Maximum value is 99,0',
            });
            return;
        }
        const nextErrors = { ...scoreErrors };
        delete nextErrors[`${index}-${field}`];
        setScoreErrors(nextErrors);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (Object.keys(scoreErrors).length > 0) {
            showNotification('error', 'Please fix score errors before saving.');
            return;
        }
        post('/education/english-score/update', {
            preserveScroll: true,
            onSuccess: () => {
                showNotification('success', 'English test scores updated successfully');
                onClose();
            },
            onError: (err) => {
                console.error(err);
                const firstError = Object.values(err)[0];
                showNotification(
                    'error',
                    typeof firstError === 'string'
                        ? firstError
                        : 'Failed to update English test scores',
                );
            },
        });
    };

    return (
        <>
            <div
                className="fixed inset-0 z-40 bg-crm-backdrop-60/70 transition-opacity duration-300"
                onClick={onClose}
            />
            <div className="fixed top-2 right-2 bottom-2 z-50 flex h-[calc(100vh-16px)] w-full max-w-160 rounded-lg bg-crm-main-fill-bg p-4 shadow-2xl animate-in slide-in-from-right duration-300">
                <div className="flex h-full w-full flex-col rounded-lg bg-white">
                    <div className="flex items-center justify-between border-b border-crm-stroke-light px-5 py-4">
                        <h2 className="text-sm font-semibold text-crm-grey-h1">
                            Edit English Test Scores
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-crm-grey-h4 transition-colors hover:bg-crm-main-fill-bg"
                            aria-label="Close"
                        >
                            <IconAssets name="Round close" />
                        </button>
                    </div>

                    <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
                        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-5">
                            <div className="rounded-lg">
                                <div
                                    className="grid gap-2"
                                    style={{
                                        gridTemplateColumns: `140px repeat(${Math.max(1, data.scores.length)}, minmax(0, 1fr))`,
                                    }}
                                >
                                    <div className="px-4 py-3" />
                                    {data.scores.map((score) => (
                                        <div
                                            key={score.english_test_id}
                                            className="rounded-md px-3 py-3 text-center text-sm font-semibold uppercase text-crm-grey-h3"
                                        >
                                            {score.test_name}
                                        </div>
                                    ))}

                                    {scoreFields.map((scoreField) => (
                                        <React.Fragment key={scoreField.key}>
                                            <div className="flex items-center px-4 py-3 text-sm font-medium text-crm-grey-h2">
                                                {scoreField.label}
                                            </div>
                                            {data.scores.map((score, index) => (
                                                <div key={`${score.english_test_id}-${scoreField.key}`} className="px-1 py-2">
                                                    <NumberInput
                                                        type="text"
                                                        step="0.1"
                                                        value={score[scoreField.key]}
                                                        placeholder="00"
                                                        inputMode="decimal"
                                                        maxLength={8}
                                                        onChange={(e) =>
                                                            handleChange(index, scoreField.key, e.target.value)
                                                        }
                                                        className="h-10 w-full text-center"
                                                    />
                                                    {scoreErrors[`${index}-${scoreField.key}`] && (
                                                        <p className="mt-1 text-xs text-crm-danger-400">
                                                            {scoreErrors[`${index}-${scoreField.key}`]}
                                                        </p>
                                                    )}
                                                    {errors?.[`scores.${index}.${scoreField.key}`] && (
                                                        <p className="mt-1 text-xs text-crm-danger-400">
                                                            {errors[`scores.${index}.${scoreField.key}`]}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 border-t border-crm-stroke-light px-5 py-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={onClose}
                                disabled={processing}
                                className="text-crm-primary-normal hover:bg-crm-selected-table hover:text-crm-primary-normal"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Saving...' : 'Save'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
