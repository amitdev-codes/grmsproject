import { TextareaField, TextField } from '@/components/form-fields';
import { FormLayout } from '@/components/form-layout';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import { router, useForm } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import type { FormEvent } from 'react';
import { route } from 'ziggy-js';

interface GrievanceDelayData {
    id: number;
    reference_no: string;
    complainant_name: string | null;
    complaint_lodged_at: string | null;
    investigating_officer_name: string | null;
    acknowledgement_date: string | null;
    previous_due_at: string | null;
}

interface DelayNoticeRecord {
    id: number;
    investigating_officer_name: string;
    acknowledgement_date: string | null;
    reason: string;
    previous_due_at: string | null;
    revised_due_at: string;
    communicated_at: string | null;
    created_by: string | null;
    created_at: string | null;
}

export default function DelayNotice({
    grievance,
    delayNotices,
}: {
    grievance: GrievanceDelayData;
    delayNotices: DelayNoticeRecord[];
}) {
    const { t } = useTranslation();
    const form = useForm({
        investigating_officer_name: grievance.investigating_officer_name ?? '',
        acknowledgement_date: grievance.acknowledgement_date ?? '',
        reason: '',
        revised_due_at: '',
        communicated_at: '',
    });
    const errors = form.errors as Record<string, string | undefined>;
    const today = new Date().toISOString().slice(0, 10);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(route('grievances.delay-notices.store', grievance.id), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <FormLayout
                title={t('Appendix 5 (A5) Delay Form')}
                description={t(
                    'Record why the investigation is delayed, its revised due date, and when the complainant and responsible manager were informed.',
                )}
                breadcrumbs={[
                    { label: t('Grievance register'), href: '/grievances' },
                    {
                        label: t('Delay forms (A5)'),
                        href: '/grievances/delay-notices',
                    },
                    { label: grievance.reference_no, icon: FileText },
                ]}
                onSubmit={submit}
                processing={form.processing}
                submitLabel={t('Save delay form')}
                onCancel={() => router.visit('/grievances/delay-notices')}
            >
                <TextField
                    id="reference_no"
                    label={t('Reference number')}
                    value={grievance.reference_no}
                    onChange={() => undefined}
                    readOnly
                />
                <TextField
                    id="complainant_name"
                    label={t('Complainant')}
                    value={grievance.complainant_name ?? t('Anonymous')}
                    onChange={() => undefined}
                    readOnly
                />
                <TextField
                    id="complaint_lodged_at"
                    label={t('Date complaint was lodged')}
                    value={grievance.complaint_lodged_at ?? ''}
                    onChange={() => undefined}
                    readOnly
                />
                <TextField
                    id="investigating_officer_name"
                    label={t('Name of investigating officer')}
                    value={form.data.investigating_officer_name}
                    onChange={(value) =>
                        form.setData('investigating_officer_name', value)
                    }
                    error={errors.investigating_officer_name}
                    required
                />
                <TextField
                    id="acknowledgement_date"
                    type="date"
                    label={t('Acknowledgement date')}
                    value={form.data.acknowledgement_date}
                    onChange={(value) =>
                        form.setData('acknowledgement_date', value)
                    }
                    max={today}
                    error={errors.acknowledgement_date}
                    required
                />
                <TextField
                    id="previous_due_at"
                    label={t('Current due date')}
                    value={grievance.previous_due_at ?? t('Not set')}
                    onChange={() => undefined}
                    readOnly
                />
                <TextField
                    id="revised_due_at"
                    type="date"
                    label={t('Revised due date')}
                    value={form.data.revised_due_at}
                    onChange={(value) => form.setData('revised_due_at', value)}
                    min={today}
                    error={errors.revised_due_at}
                    required
                />
                <TextField
                    id="communicated_at"
                    type="date"
                    label={t(
                        'Date complainant and responsible manager were informed',
                    )}
                    value={form.data.communicated_at}
                    onChange={(value) => form.setData('communicated_at', value)}
                    max={today}
                    error={errors.communicated_at}
                    required
                />
                <TextareaField
                    id="reason"
                    label={t('Reason for delay')}
                    rows={5}
                    value={form.data.reason}
                    onChange={(value) => form.setData('reason', value)}
                    error={errors.reason}
                    required
                />
            </FormLayout>

            <Card className="mx-3 mb-3 sm:mx-4 lg:mx-6">
                <CardHeader>
                    <CardTitle>{t('Previous delay forms')}</CardTitle>
                    <CardDescription>
                        {t('Previous delay forms recorded for this grievance.')}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {delayNotices.length === 0 ? (
                        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                            {t(
                                'No delay forms have been recorded for this grievance.',
                            )}
                        </p>
                    ) : (
                        delayNotices.map((notice) => (
                            <article
                                key={notice.id}
                                className="space-y-2 rounded-lg border bg-card p-4"
                            >
                                <div className="flex flex-wrap justify-between gap-2 text-sm">
                                    <strong>
                                        {notice.investigating_officer_name}
                                    </strong>
                                    <span className="text-muted-foreground">
                                        {t('Revised due date')}:{' '}
                                        {notice.revised_due_at}
                                    </span>
                                </div>
                                <p className="text-sm whitespace-pre-wrap">
                                    {notice.reason}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {t('Communicated')}:{' '}
                                    {notice.communicated_at ?? '—'}
                                    {' · '}
                                    {t('Recorded by')}:{' '}
                                    {notice.created_by ?? '—'}
                                </p>
                            </article>
                        ))
                    )}
                </CardContent>
            </Card>
        </>
    );
}
