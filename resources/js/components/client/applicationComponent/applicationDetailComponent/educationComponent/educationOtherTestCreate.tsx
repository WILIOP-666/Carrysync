import React from 'react';
import { useForm } from '@inertiajs/react';
import { IconAssets } from '@/components/icon-assets';
import { Button } from '@/components/ui/button';
import { NumberInput } from '@/components/ui/number-input';
import { Label } from '@/components/ui/label';
import { useNotification } from '@/contexts/NotificationContext';

interface ScoreEntry {
    other_test_id: number;
    test_name: string;
    score: string | number;
}

interface FormState {
    client_id: number;
    scores: ScoreEntry[];
}

interface OtherTestMaster {
    id: number;
    name: string;
}

interface ExistingOtherScore {
    other_test_id: number;
    score?: string | number | null;
}

interface Props {
    clientId: number;
    master_other_tests: OtherTestMaster[];
    existing_scores: ExistingOtherScore[];
    onClose: () => void;
}

const MAX_OTHER_SCORE = 2147483647;
const MAX_OTHER_SCORE_DIGITS = 10;

function sanitizeOtherScore(value: string): string {
    if (value === '') {
        return '';
    }

    const digitsOnly = value.replace(/\D/g, '').slice(0, MAX_OTHER_SCORE_DIGITS);

    if (digitsOnly === '') {
        return '';
    }

    const numericValue = Number(digitsOnly);

    if (numericValue > MAX_OTHER_SCORE) {
        return String(MAX_OTHER_SCORE);
    }

    return digitsOnly;
}

function preventInvalidIntegerKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (['-', '+', 'e', 'E', '.', ','].includes(event.key)) {
        event.preventDefault();
    }
}

export default function OtherScoreEdit({
    clientId,
    master_other_tests,
    existing_scores,
    onClose,
}: Props) {
    const { showNotification } = useNotification();
    const [scoreErrors, setScoreErrors] = React.useState<Record<number, string>>({});

    const { data, setData, post, processing, errors } = useForm<FormState>({
        client_id: clientId,
        scores: (master_other_tests || []).map((master) => {
            const current = existing_scores.find(
                (s) => Number(s.other_test_id) === Number(master.id),
            );

            return {
                other_test_id: master.id,
                test_name: master.name,
                score: current?.score ?? '',
            };
        }),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (Object.keys(scoreErrors).length > 0) {
            showNotification('error', 'Please fix score errors before saving.');
            return;
        }
        post('/education/other-score/update', {
            preserveScroll: true,
            onSuccess: () => {
                showNotification('success', 'Other test scores updated successfully');
                onClose();
            },
            onError: (err) => {
                const firstError = Object.values(err)[0];
                showNotification(
                    'error',
                    typeof firstError === 'string'
                        ? firstError
                        : 'Failed to update other test scores',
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
                            Edit Other Test Scores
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
                        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5">
                            {data.scores.map((score, index) => (
                                <div key={score.other_test_id} className="space-y-1.5">
                                    <Label className="text-sm font-medium uppercase text-crm-grey-h2">
                                        {score.test_name}
                                    </Label>

                                    <NumberInput
                                        type="text"
                                        step="0.01"
                                        value={score.score}
                                        placeholder="00"
                                        inputMode="decimal"
                                        maxLength={8}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            const newScores = [...data.scores];
                                            newScores[index] = {
                                                ...newScores[index],
                                                score: value,
                                            };
                                            setData('scores', newScores);

                                            if (!value) {
                                                const nextErrors = { ...scoreErrors };
                                                delete nextErrors[score.other_test_id];
                                                setScoreErrors(nextErrors);
                                                return;
                                            }
                                            if (value.length > 8) {
                                                setScoreErrors({
                                                    ...scoreErrors,
                                                    [score.other_test_id]: 'Maksimal 8 karakter.',
                                                });
                                                return;
                                            }
                                            if (!/^\d+(?:,\d+)?$/.test(value)) {
                                                setScoreErrors({
                                                    ...scoreErrors,
                                                    [score.other_test_id]: 'Use numbers and comma, e.g. 99,5',
                                                });
                                                return;
                                            }
                                            const numericValue = parseFloat(value.replace(',', '.'));
                                            if (!Number.isNaN(numericValue) && numericValue > 99) {
                                                setScoreErrors({
                                                    ...scoreErrors,
                                                    [score.other_test_id]: 'Maximum value is 99,0',
                                                });
                                                return;
                                            }
                                            const nextErrors = { ...scoreErrors };
                                            delete nextErrors[score.other_test_id];
                                            setScoreErrors(nextErrors);
                                        }}
                                    />
                                    {scoreErrors[score.other_test_id] && (
                                        <p className="text-xs text-crm-danger-400">
                                            {scoreErrors[score.other_test_id]}
                                        </p>
                                    )}
                                    {errors?.[`scores.${index}.score`] && (
                                        <p className="text-xs text-crm-danger-400">
                                            {errors[`scores.${index}.score`]}
                                        </p>
                                    )}
                                </div>
                            ))}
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
