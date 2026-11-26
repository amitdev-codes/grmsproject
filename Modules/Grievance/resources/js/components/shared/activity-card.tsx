// components/shared/activity-card.tsx
import type { ReactNode } from 'react';
import { RichTextEditor } from '@/components/rich-text-editor';
import { useTranslation } from '@/hooks/use-translation';
import type { InvestigationActivity } from '../../types/grievance';

const noop = () => undefined;

interface Props {
    idPrefix: string;
    activity: Pick<
        InvestigationActivity,
        'description' | 'persons_involved' | 'findings' | 'supporting_documents'
    >;
    header: ReactNode;
    documentsLabel?: string;
}

export function ActivityCard({
    idPrefix,
    activity,
    header,
    documentsLabel,
}: Props) {
    const { t } = useTranslation();

    return (
        <article className="space-y-1 py-3 text-sm first:pt-0 last:pb-0">
            {header}
            <RichTextEditor
                id={`${idPrefix}_description`}
                label={t('Activity description')}
                value={activity.description}
                onChange={noop}
                disabled
            />
            {activity.persons_involved && (
                <p>
                    <span className="font-medium">
                        {t('Persons involved')}:{' '}
                    </span>
                    {activity.persons_involved}
                </p>
            )}
            {activity.findings && (
                <div>
                    <p className="mb-1 font-medium">
                        {t('Findings / observations')}:
                    </p>
                    <RichTextEditor
                        id={`${idPrefix}_findings`}
                        label={t('Findings / observations')}
                        value={activity.findings}
                        onChange={noop}
                        disabled
                    />
                </div>
            )}
            {!!activity.supporting_documents?.length && (
                <div>
                    {documentsLabel && (
                        <p className="mb-1 font-medium">{documentsLabel}:</p>
                    )}
                    {activity.supporting_documents.map((doc) => (
                        <a
                            key={doc.download_url}
                            href={doc.download_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mr-3 inline-block text-primary underline"
                        >
                            {doc.original_name}
                        </a>
                    ))}
                </div>
            )}
        </article>
    );
}
