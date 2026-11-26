// components/review/investigation-editor.tsx
import { FileDropzone } from '@/components/file-dropzone';
import { TextField } from '@/components/form-fields';
import { FormSection } from '@/components/form-fields/form-section';
import { InfoItem } from '@/components/layout/info-item';
import { RichTextEditor } from '@/components/rich-text-editor';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { WORKFLOW_FILE_ACCEPT } from '@modules/Grievance/constants/workflow';
import { useWorkflowForm } from '../../context/workflow-form-context';
import { useGrievanceOptions } from '../../hooks/use-grievance-options';
import type { InvestigationActivity } from '../../types/grievance';
import { todayIso } from '../../utils/dates';
import { WfCheckbox, WfRadio, WfText, WfTextarea } from './wf-fields';

/** Everything shown in the Investigation tab while the officer is working the case. */
export function InvestigationEditor() {
    return (
        <>
            <InvestigatorSection />
            <ActivitiesSection />
            <OutcomeSection />
            <RecommendationSection />
        </>
    );
}

function InvestigatorSection() {
    const { t } = useTranslation();
    const { grievance } = useWorkflowForm();

    return (
        <FormSection title={t('Investigator')}>
            <dl className="contents">
                <InfoItem label={t('Investigation officer')}>
                    {grievance.assigned_officer?.name}
                </InfoItem>
                <InfoItem label={t('Designation')}>
                    {grievance.assigned_officer?.designation}
                </InfoItem>
            </dl>
            <WfText
                name="assignment_date"
                type="date"
                label={t('Assignment date')}
            />
        </FormSection>
    );
}

export function ActivitiesSection() {
    const { t } = useTranslation();
    const { form } = useWorkflowForm();
    const { data, errors, setData } = form;
    const activities = data.investigation_activities;

    const update = (index: number, patch: Partial<InvestigationActivity>) =>
        setData(
            'investigation_activities',
            activities.map((item, i) =>
                i === index ? { ...item, ...patch } : item,
            ),
        );

    const uploaded = activities.reduce(
        (n, a) => n + (a.supporting_files?.length ?? 0),
        0,
    );
    const remainingSlots = Math.max(0, 10 - data.documents.length - uploaded);

    return (
        <FormSection
            title={t('Key investigation activities')}
            columns={false}
            compact
        >
            <div className="flex justify-end">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                        setData('investigation_activities', [
                            ...activities,
                            {
                                description: '',
                                date: todayIso(),
                                persons_involved: '',
                                findings: '',
                                document_indexes: [],
                                supporting_files: [],
                            },
                        ])
                    }
                >
                    {t('Add activity')}
                </Button>
            </div>

            {activities.map((activity, index) => (
                <article
                    key={index}
                    className="grid gap-2 rounded-md bg-muted/30 p-2 sm:grid-cols-2"
                >
                    <div className="col-span-full flex items-center justify-between">
                        <span className="text-sm font-medium">
                            {t('Activity :number', { number: index + 1 })}
                        </span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                                setData(
                                    'investigation_activities',
                                    activities.filter((_, i) => i !== index),
                                )
                            }
                        >
                            {t('Remove')}
                        </Button>
                    </div>

                    <TextField
                        id={`activity_date_${index}`}
                        type="date"
                        label={t('Activity date')}
                        value={activity.date}
                        onChange={(date) => update(index, { date })}
                        error={
                            errors[
                                `investigation_activities.${index}.date` as keyof typeof errors
                            ]
                        }
                    />
                    <TextField
                        id={`activity_people_${index}`}
                        label={t('Person(s) involved')}
                        value={activity.persons_involved}
                        onChange={(persons_involved) =>
                            update(index, { persons_involved })
                        }
                        error={
                            errors[
                                `investigation_activities.${index}.persons_involved` as keyof typeof errors
                            ]
                        }
                    />

                    {/* RichTextEditor already renders its own label, so no extra <p> here */}
                    <div className="sm:col-span-2">
                        <RichTextEditor
                            id={`activity_description_${index}`}
                            label={t(
                                'Activity description / findings / observations',
                            )}
                            value={activity.description}
                            onChange={(description) =>
                                update(index, { description })
                            }
                            error={
                                errors[
                                    `investigation_activities.${index}.description` as keyof typeof errors
                                ]
                            }
                        />
                    </div>

                    <div className="col-span-full">
                        <FileDropzone
                            multiple
                            maxFiles={
                                (activity.supporting_files?.length ?? 0) +
                                remainingSlots
                            }
                            maxSizeMB={20}
                            accept={WORKFLOW_FILE_ACCEPT}
                            value={activity.supporting_files ?? []}
                            onChange={(supporting_files) =>
                                update(index, { supporting_files })
                            }
                            label={t('Supporting documents for this activity')}
                            helperText={t(
                                'PDF, Word, spreadsheet, CSV, and image files; up to 10 files total across activities, 20 MB each.',
                            )}
                        />
                    </div>
                </article>
            ))}

            {errors.documents && (
                <p role="alert" className="text-sm text-destructive">
                    {errors.documents}
                </p>
            )}
        </FormSection>
    );
}

function OutcomeSection() {
    const { t } = useTranslation();
    const { wd, form } = useWorkflowForm();

    // Outcome is only asked when finishing the level, not when saving a dated finding.
    if (form.data.workflow_decision !== 'approve') return null;

    return (
        <FormSection title={t('Investigation outcome')} columns={false}>
            <WfRadio
                name="investigation_outcome"
                legend={t('Investigation outcome')}
                options={[
                    { value: 'resolved', label: t('Resolved') },
                    {
                        value: 'not_resolved',
                        label: t(
                            'Not resolved — escalate to next workflow level',
                        ),
                    },
                ]}
            />
            {wd.investigation_outcome === 'resolved' && (
                <WfTextarea
                    name="resolution_description"
                    rows={4}
                    label={t('Resolution description')}
                />
            )}
            {wd.investigation_outcome === 'not_resolved' && (
                <WfTextarea
                    name="not_resolved_reason"
                    rows={4}
                    label={t(
                        'Reason for not resolving — this will be escalated',
                    )}
                />
            )}
        </FormSection>
    );
}

function RecommendationSection() {
    const { t } = useTranslation();
    const { wd } = useWorkflowForm();
    const { recommendation } = useGrievanceOptions();

    return (
        <FormSection title={t('Recommendation')}>
            <WfCheckbox
                name="recommendations"
                legend={t('Recommendation (select all that apply)')}
                options={recommendation}
            />
            {wd.recommendations.split(',').includes('other') && (
                <WfText
                    name="recommendation_other"
                    label={t('Specify other recommendation')}
                />
            )}
            <WfTextarea
                name="recommendation_description"
                label={t('Description of recommendation')}
            />
        </FormSection>
    );
}
