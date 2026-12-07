import { FormSection } from '@/components/form-fields/form-section';
import { Panel } from '@/components/layout/panel';
import { RichTextEditor } from '@/components/rich-text-editor';
import { TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { usePage } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import {
    InvestigationOutcomeFields,
    ResolutionDraftProposal,
} from '../investigation-editor';
import { PrepareResolutionStep } from '../steps/prepare-resolution-step';
import { SectionHeading } from './section-heading';

const APPROVAL_STAGES = [
    'final_approval',
    'decision_approval',
    'closure',
    'escalation',
    'monitoring',
];

export function ResolutionTab() {
    const { t } = useTranslation();
    const { workflowStep, canSubmitWorkflow, resolutionDraft } =
        useWorkflowForm();
    const page = usePage();
    const readOnly = Boolean((page.props as { readOnly?: boolean }).readOnly);
    const actionType = workflowStep?.action_type;

    return (
        <TabsContent value="resolution" className="mt-3">
            <Panel
                title={
                    <SectionHeading icon={ShieldCheck}>
                        {t('Resolution')}
                    </SectionHeading>
                }
                compact
                className="grievance-review-surface-violet"
            >
                {readOnly && resolutionDraft ? (
                    <ResolutionPreview
                        title={t('Approved resolution')}
                        text={resolutionDraft.resolution_text}
                    />
                ) : canSubmitWorkflow && actionType === 'prepare_resolution' ? (
                    <PrepareResolutionStep />
                ) : canSubmitWorkflow && actionType === 'investigation' ? (
                    <div className="space-y-3">
                        <InvestigationOutcomeFields />
                        <ResolutionDraftProposal />
                    </div>
                ) : resolutionDraft &&
                  (readOnly || APPROVAL_STAGES.includes(actionType ?? '')) ? (
                    <ResolutionPreview
                        title={t('Resolution draft submitted for approval')}
                        text={resolutionDraft.resolution_text}
                    />
                ) : (
                    <p className="rounded-md border border-dashed bg-muted/20 p-3 text-sm text-muted-foreground">
                        {t(
                            readOnly
                                ? 'No approved resolution is available for this grievance.'
                                : 'A resolution will appear here when the case reaches the resolution stage.',
                        )}
                    </p>
                )}
            </Panel>
        </TabsContent>
    );
}

function ResolutionPreview({ title, text }: { title: string; text: string }) {
    return (
        <FormSection title={title} columns={false} compact>
            <RichTextEditor
                id="read_only_resolution"
                label={title}
                value={text}
                onChange={() => undefined}
                disabled
            />
        </FormSection>
    );
}
