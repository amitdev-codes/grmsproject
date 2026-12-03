// components/review/tabs/action-tab.tsx
import { FileDropzone } from '@/components/file-dropzone';
import { FormSection } from '@/components/form-fields/form-section';
import { TextareaField } from '@/components/form-fields/textarea-field';
import { Panel } from '@/components/layout/panel';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { usePage } from '@inertiajs/react';
import { GitBranch, MessageSquareText } from 'lucide-react';
import { WORKFLOW_FILE_ACCEPT } from '@modules/Grievance/constants/workflow';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import type { WorkflowDecision } from '../../../types/grievance';
import { NextActionSelect } from '../next-action-select';
import { NextLevelAssignmentFields } from '../steps/next-level-assignment-fields';
import { StepFields } from '../steps/step-fields';
import { SectionHeading } from './section-heading';

export function ActionTab() {
    const { t } = useTranslation();
    const page = usePage();
    const { workflowStep, canSubmitWorkflow, form, submitAction, submitting } =
        useWorkflowForm();
    const { data, setData, errors, processing } = form;
    const isReject = data.workflow_decision === 'reject';
    const busy = processing || submitting;
    const readOnly = Boolean((page.props as { readOnly?: boolean }).readOnly);

    return (
        <TabsContent value="action" className="mt-3">
            <Panel
                title={
                    <SectionHeading icon={GitBranch}>
                        {t('Workflow action')}
                    </SectionHeading>
                }
                description={
                    workflowStep?.description ??
                    t('Review the workflow record and action history.')
                }
                compact
                className="grievance-review-surface-blue"
            >
                {page.props.errors?.workflow && (
                    <p role="alert" className="text-sm text-destructive">
                        {page.props.errors.workflow}
                    </p>
                )}

                {!canSubmitWorkflow ? (
                    <p className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
                        {t(
                            readOnly
                                ? 'This grievance is resolved. Its record and workflow history are available for review.'
                                : 'This grievance is waiting for the authorized workflow officer. You can review the case details and documents in the other tabs.',
                        )}
                    </p>
                ) : (
                    <>
                        <StepFields />

                        {workflowStep?.action_type === 'investigation' && (
                            <NextLevelAssignmentFields />
                        )}

                        {workflowStep?.action_type !== 'investigation' && (
                            <FormSection
                                title={
                                    <span className="inline-flex items-center gap-1.5">
                                        <MessageSquareText className="size-4 text-primary" />
                                        {t('Remarks')}
                                    </span>
                                }
                                columns={false}
                            >
                                <TextareaField
                                    id="remarks"
                                    rows={3}
                                    maxLength={5000}
                                    required={isReject}
                                    value={data.remarks}
                                    onChange={(v) => setData('remarks', v)}
                                    placeholder={
                                        isReject
                                            ? t(
                                                  'Explain why this grievance is being rejected or returned.',
                                              )
                                            : t(
                                                  'Add your review or handover remarks.',
                                              )
                                    }
                                    error={errors.remarks}
                                />
                            </FormSection>
                        )}

                        <FormSection
                            title={t('Supporting documents')}
                            columns={false}
                        >
                            <FileDropzone
                                multiple
                                maxFiles={10}
                                maxSizeMB={20}
                                accept={WORKFLOW_FILE_ACCEPT}
                                value={data.documents}
                                onChange={(files) =>
                                    setData('documents', files)
                                }
                                helperText={t(
                                    'Up to ten private files, 20 MB each. Files are added to this workflow step and remain visible to authorized officers.',
                                )}
                            />
                            {errors.documents && (
                                <p
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {errors.documents}
                                </p>
                            )}
                        </FormSection>

                        <FormSection title={t('Next action')} columns={false}>
                            <NextActionSelect
                                value={data.workflow_decision}
                                onChange={(v: WorkflowDecision) =>
                                    setData('workflow_decision', v)
                                }
                            />
                        </FormSection>

                        <div className="sticky bottom-0 z-10 -mx-3 -mb-3 flex flex-wrap justify-end gap-2 border-t bg-background/95 px-3 py-2 backdrop-blur">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => window.history.back()}
                            >
                                {t('Cancel')}
                            </Button>
                            <Button
                                type="button"
                                disabled={busy}
                                onClick={submitAction}
                            >
                                {busy
                                    ? t('Submitting…')
                                    : data.workflow_decision ===
                                        'record_finding'
                                      ? t('Save investigation finding')
                                      : t('Submit workflow action')}
                            </Button>
                        </div>
                    </>
                )}
            </Panel>
        </TabsContent>
    );
}
