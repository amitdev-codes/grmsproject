import type { ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import type { StepProps } from '@modules/Frontend/types/grievance-form';
import { RequiredMark } from './required-mark';

function YesNoQuestion({
    question,
    value,
    onChange,
    children,
}: {
    question: string;
    value: boolean | null;
    onChange: (value: boolean) => void;
    children?: ReactNode;
}) {
    const gp = useGrievanceText();

    return (
        <div
            className="space-y-3 rounded-md border p-4"
            style={{ borderColor: 'var(--border)' }}
        >
            <Label className="block text-sm font-semibold">
                {question}
                <RequiredMark />
            </Label>
            <RadioGroup
                value={value === null ? '' : value ? 'yes' : 'no'}
                onValueChange={(v) => onChange(v === 'yes')}
                className="flex gap-5"
            >
                <label className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value="yes" />
                    {gp.yes}
                </label>
                <label className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value="no" />
                    {gp.no}
                </label>
            </RadioGroup>
            {value ? children : null}
        </div>
    );
}

export function PriorActionsStep({ form, setField }: StepProps) {
    const gp = useGrievanceText();

    return (
        <div className="space-y-5">
            <YesNoQuestion
                question={gp.informalResolutionQuestion}
                value={form.informal_resolution_attempted}
                onChange={(v) => setField('informal_resolution_attempted', v)}
            >
                <div>
                    <Label
                        htmlFor="informalResolutionDetails"
                        className="mb-2 block text-sm"
                    >
                        {gp.informalResolutionDetails}
                        <RequiredMark />
                    </Label>
                    <Textarea
                        id="informalResolutionDetails"
                        value={form.informal_resolution_details}
                        onChange={(e) =>
                            setField(
                                'informal_resolution_details',
                                e.target.value,
                            )
                        }
                        placeholder={gp.informalDetailsPlaceholder}
                        className="min-h-20"
                        maxLength={500}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                        Maximum 500 characters.
                    </p>
                </div>
            </YesNoQuestion>

            <YesNoQuestion
                question={gp.previousGrievanceQuestion}
                value={form.is_previously_lodged}
                onChange={(v) => {
                    setField('is_previously_lodged', v);

                    if (!v) {
                        setField('previous_grievance_details', '');
                        setField('source_grievance_reference', '');
                    }
                }}
            >
                <div className="space-y-3">
                    <div>
                        <Label
                            htmlFor="previousGrievanceDetails"
                            className="mb-2 block text-sm"
                        >
                            {gp.previousGrievanceDetails}
                            <RequiredMark />
                        </Label>
                        <Textarea
                            id="previousGrievanceDetails"
                            value={form.previous_grievance_details}
                            onChange={(e) =>
                                setField(
                                    'previous_grievance_details',
                                    e.target.value,
                                )
                            }
                            placeholder={gp.previousDetailsPlaceholder}
                            className="min-h-20"
                            maxLength={500}
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                            Maximum 500 characters.
                        </p>
                    </div>
                    <div>
                        <Label
                            htmlFor="sourceGrievanceReference"
                            className="mb-2 block text-sm"
                        >
                            {gp.grievanceReference}
                            <RequiredMark />
                        </Label>
                        <Input
                            id="sourceGrievanceReference"
                            value={form.source_grievance_reference}
                            onChange={(e) =>
                                setField(
                                    'source_grievance_reference',
                                    e.target.value,
                                )
                            }
                            placeholder={gp.earlierReferencePlaceholder}
                            maxLength={20}
                            required
                        />
                    </div>
                </div>
            </YesNoQuestion>

            <YesNoQuestion
                question={gp.otherAgencyQuestion}
                value={form.lodged_with_other_agency}
                onChange={(v) => {
                    setField('lodged_with_other_agency', v);

                    if (!v) {
                        setField('other_agency_name', '');
                    }
                }}
            >
                <div>
                    <Label
                        htmlFor="otherAgencyName"
                        className="mb-2 block text-sm"
                    >
                        {gp.otherAgencyDetails}
                        <RequiredMark />
                    </Label>
                    <Input
                        id="otherAgencyName"
                        value={form.other_agency_name}
                        onChange={(e) =>
                            setField('other_agency_name', e.target.value)
                        }
                        placeholder={gp.otherAgencyPlaceholder}
                        maxLength={50}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                        Maximum 50 characters.
                    </p>
                </div>
            </YesNoQuestion>

            <div>
                <Label
                    htmlFor="requestedResolution"
                    className="mb-2 block text-sm font-semibold"
                >
                    {gp.requestedResolution}
                </Label>
                <Textarea
                    id="requestedResolution"
                    value={form.requested_resolution}
                    onChange={(e) =>
                        setField(
                            'requested_resolution',
                            e.target.value.slice(0, 500),
                        )
                    }
                    placeholder={gp.requestedResolutionPlaceholder}
                    className="min-h-20"
                    maxLength={500}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                    Maximum 500 characters.
                </p>
            </div>
        </div>
    );
}
