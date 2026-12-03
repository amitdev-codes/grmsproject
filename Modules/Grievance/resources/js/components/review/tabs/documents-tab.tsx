// components/review/tabs/documents-tab.tsx
import { Panel } from '@/components/layout/panel';
import { TabsContent } from '@/components/ui/tabs';
import { FileText } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { AttachmentCard } from '../attachment-card';
import { SectionHeading } from './section-heading';

export function DocumentsTab() {
    const { t } = useTranslation();
    const { grievance } = useWorkflowForm();
    const attachments = grievance.attachments ?? [];

    return (
        <TabsContent value="documents" className="mt-4">
            <Panel
                title={
                    <SectionHeading icon={FileText}>
                        {t('Original Documents & Evidence')}
                    </SectionHeading>
                }
                className="grievance-review-surface-violet"
            >
                {attachments.length === 0 ? (
                    <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                        {t('No original documents were attached.')}
                    </p>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {attachments.map((attachment) => (
                            <AttachmentCard
                                key={attachment.id}
                                attachment={attachment}
                            />
                        ))}
                    </div>
                )}
            </Panel>
        </TabsContent>
    );
}
