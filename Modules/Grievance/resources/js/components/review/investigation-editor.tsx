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
import type { InvestigationActivity } from '../../types/grievance';
import { todayIso } from '../../utils/dates';
import { WfText, WfTextarea } from './wf-fields';

/** Investigation activities and their audit history. */
export function InvestigationEditor() {
    return (
        <>
            <InvestigatorSection />
            <ActivitiesSection />
        </>
    );
}

export function InvestigationOutcomeFields() {
    const { t } = useTranslation();
    const { form } = useWorkflowForm();
    const outcome = form.data.workflow_data.investigation_outcome ?? '';

    return (
        <FormSection title={t('Investigation outcome')} columns={false}>
            <div className="space-y-2">
                <label
                    htmlFor="investigation_outcome"
                    className="text-sm font-medium"
                >
                    {t('Is the grievance resolved?')}
                </label>
                <select
                    id="investigation_outcome"
                    required
                    value={outcome}
                    onChange={(event) =>
                        form.setData((current) => ({
                            ...current,
                            officer_id: '',
                            officer_role: '',
                            office_id: '',
                            workflow_data: {
                                ...current.workflow_data,
                                investigation_outcome: event.target.value,
                                not_resolved_reason: '',
                            },
                        }))
                    }
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                >
                    <option value="">{t('Select outcome')}</option>
                    <option value="resolved">{t('Resolved')}</option>
                    <option value="not_resolved">{t('Not resolved')}</option>
                </select>
                {form.errors['workflow_data.investigation_outcome'] && (
                    <p className="text-sm text-destructive">
                        {form.errors['workflow_data.investigation_outcome']}
                    </p>
                )}
            </div>
            {outcome === 'not_resolved' && (
                <WfTextarea
                    name="not_resolved_reason"
                    rows={4}
                    required
                    label={t('Why is it not resolved?')}
                />
            )}
        </FormSection>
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
    const { form, saveInvestigationActivities, submitting } = useWorkflowForm();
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
        <section className="space-y-3 rounded-lg border border-sky-200 bg-sky-50/60 p-3 dark:border-sky-900 dark:bg-sky-950/20">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-sm font-semibold">
                        {t('Key investigation activities')}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {t('Record dated activities and supporting evidence.')}
                    </p>
                </div>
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
            </div>

            {activities.map((activity, index) => (
                <article
                    key={index}
                    className="grid gap-2 rounded-md border border-sky-200/80 bg-background p-3 shadow-sm sm:grid-cols-2 dark:border-sky-900"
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
                        max={todayIso()}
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
            {errors.investigation_activities && (
                <p role="alert" className="text-sm text-destructive">
                    {errors.investigation_activities}
                </p>
            )}
            <div className="flex justify-end">
                <Button
                    type="button"
                    disabled={submitting || activities.length === 0}
                    onClick={saveInvestigationActivities}
                >
                    {submitting
                        ? t('Saving…')
                        : t('Save investigation activities')}
                </Button>
            </div>
        </section>
    );
}

export function ResolutionDraftProposal() {
    const { t } = useTranslation();
    const { form, workflowStep } = useWorkflowForm();

    if (
        (workflowStep?.step_number !== 4 &&
            form.data.workflow_data.investigation_outcome !== 'resolved') ||
        form.data.workflow_decision !== 'approve'
    ) {
        return null;
    }

    return (
        <FormSection
            title={t('Resolution proposal for Grievance Manager')}
            columns={false}
        >
            <RichTextEditor
                id="resolution_html"
                label={t('Proposed resolution and action')}
                value={form.data.resolution_html}
                onChange={(value) => form.setData('resolution_html', value)}
                error={form.errors.resolution_html}
            />
        </FormSection>
    );
}
