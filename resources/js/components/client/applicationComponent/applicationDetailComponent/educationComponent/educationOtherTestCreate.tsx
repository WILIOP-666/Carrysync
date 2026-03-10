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

interface Props {
    clientId: number;
    master_other_tests: any[];
    existing_scores: any[];
    onClose: () => void;
}

export default function OtherScoreEdit({
    clientId,
    master_other_tests,
    existing_scores,
    onClose,
}: Props) {
    const { showNotification } = useNotification();

    const { data, setData, post, processing } = useForm<FormState>({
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
        post('/education/other-score/update', {
            preserveScroll: true,
            onSuccess: () => {
                showNotification('success', 'Other test scores updated successfully');
                onClose();
            },
            onError: () => {
                showNotification('error', 'Failed to update other test scores');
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
                                        step="0.01"
                                        value={score.score}
                                        placeholder="0.00"
                                        onChange={(e) => {
                                            const newScores = [...data.scores];
                                            newScores[index] = {
                                                ...newScores[index],
                                                score: e.target.value,
                                            };
                                            setData('scores', newScores);
                                        }}
                                    />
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
