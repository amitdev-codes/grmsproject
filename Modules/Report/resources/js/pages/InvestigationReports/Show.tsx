import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { Link, router } from '@inertiajs/react';
import { ArrowLeft, FileText } from 'lucide-react';
import { route } from 'ziggy-js';
import IndexLayout from '../../../../../../resources/js/components/index-layout';

interface ReportDetail {
    id: number;
    reference_no: string;
    complainant_name: string | null;
    investigating_officer_name: string;
    report_date: string;
    grievance_details: string;
    investigation_process: string;
    review_details: string;
    finding: string;
    proposed_resolution: string | null;
    created_at: string;
}

export default function InvestigationReportShow({
    report,
    permissions,
}: {
    report: ReportDetail;
    permissions: { edit: boolean; delete: boolean };
}) {
    const { t } = useTranslation();
    const sections = [
        ['Details of grievance', report.grievance_details],
        ['Investigation process', report.investigation_process],
        ['Review of grievance and reasoning', report.review_details],
        ['Proposed resolution', report.proposed_resolution ?? '—'],
    ];

    return (
        <IndexLayout
            title={t('Investigation report :ref.', {
                ref: report.reference_no,
            })}
            breadcrumbs={[
                { label: t('Reports'), href: '/reports' },
                {
                    label: t('Investigation reports (A6)'),
                    href: '/investigation-reports',
                },
                { label: report.reference_no, icon: FileText },
            ]}
        >
            <div className="mx-auto w-full max-w-4xl space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button asChild variant="ghost" className="-ml-3">
                        <Link href={route('investigation-reports.index')}>
                            <ArrowLeft /> {t('Back to reports')}
                        </Link>
                    </Button>
                    <div className="flex gap-2">
                        {permissions.edit && (
                            <Button asChild variant="outline">
                                <Link
                                    href={route(
                                        'investigation-reports.edit',
                                        report.id,
                                    )}
                                >
                                    {t('Edit')}
                                </Link>
                            </Button>
                        )}
                        {permissions.delete && (
                            <Button
                                variant="destructive"
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            t(
                                                'Delete this investigation report?',
                                            ),
                                        )
                                    ) {
                                        router.delete(
                                            route(
                                                'investigation-reports.destroy',
                                                report.id,
                                            ),
                                        );
                                    }
                                }}
                            >
                                {t('Delete')}
                            </Button>
                        )}
                    </div>
                </div>
                <article className="space-y-5 rounded-lg border bg-card p-5 text-card-foreground shadow-sm">
                    <div>
                        <h1 className="text-xl font-semibold">
                            {t('Appendix 6 (A6) Investigation Report')}
                        </h1>
                        <p className="mt-1 font-mono text-sm text-muted-foreground">
                            {report.reference_no}
                        </p>
                    </div>
                    <div className="grid gap-4 border-y py-4 sm:grid-cols-2">
                        <Detail
                            label={t('Name of complainant')}
                            value={report.complainant_name ?? t('Anonymous')}
                        />
                        <Detail
                            label={t('Name of investigating officer')}
                            value={report.investigating_officer_name}
                        />
                        <Detail
                            label={t('Report date')}
                            value={report.report_date}
                        />
                        <Detail
                            label={t('Overall finding')}
                            value={t(
                                report.finding
                                    .replaceAll('_', ' ')
                                    .replace(/^./, (letter) =>
                                        letter.toUpperCase(),
                                    ),
                            )}
                        />
                    </div>
                    {sections.map(([title, content]) => (
                        <section key={title}>
                            <h2 className="font-semibold">{t(title)}</h2>
                            <ReportContent content={content} />
                        </section>
                    ))}
                </article>
            </div>
        </IndexLayout>
    );
}

function ReportContent({ content }: { content: string | null }) {
    if (!content || content === '—') {
        return <p className="mt-2 text-sm">—</p>;
    }

    return (
        <div
            className="mt-2 text-sm leading-relaxed whitespace-pre-wrap [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: content }}
        />
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs font-medium text-muted-foreground uppercase">
                {label}
            </p>
            <p className="mt-1 text-sm">{value}</p>
        </div>
    );
}
