import {
    Select2Field,
    SelectField,
    TextareaField,
    TextField,
} from '@/components/form-fields';
import { FormLayout } from '@/components/form-layout';
import { useTranslation } from '@/hooks/use-translation';
import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { route } from 'ziggy-js';

interface ReportCaseOption {
    id: number;
    reference_no: string;
    complainant_name: string | null;
    details: string;
    investigator: string | null;
}

interface InvestigationReportData {
    id: number;
    grievance_id: number;
    reference_no: string;
    complainant_name: string | null;
    investigating_officer_name: string;
    report_date: string;
    grievance_details: string;
    investigation_process: string;
    review_details: string;
    finding: 'upheld' | 'partially_upheld' | 'rejected';
    proposed_resolution: string | null;
}

export default function InvestigationReportForm({
    report,
    grievances,
}: {
    report: InvestigationReportData | null;
    grievances: ReportCaseOption[];
}) {
    const { t } = useTranslation();
    const form = useForm({
        grievance_id: report ? String(report.grievance_id) : '',
        investigating_officer_name: report?.investigating_officer_name ?? '',
        report_date:
            report?.report_date ?? new Date().toISOString().slice(0, 10),
        grievance_details: report?.grievance_details ?? '',
        investigation_process: report?.investigation_process ?? '',
        review_details: report?.review_details ?? '',
        finding: report?.finding ?? '',
        proposed_resolution: report?.proposed_resolution ?? '',
    });
    const errors = form.errors as Record<string, string | undefined>;
    const selectedCase = grievances.find(
        (item) => String(item.id) === form.data.grievance_id,
    );
    const grievanceOptions = grievances.map((item) => ({
        value: String(item.id),
        label: `${item.reference_no} — ${item.complainant_name ?? t('Anonymous')}`,
    }));
    const isEdit = report !== null;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (report) {
            form.put(route('investigation-reports.update', report.id));
        } else {
            form.post(route('investigation-reports.store'));
        }
    };

    return (
        <FormLayout
            title={t(
                isEdit
                    ? 'Edit investigation report'
                    : 'New investigation report',
            )}
            description={t(
                'Document the investigation, reasoned finding and proposed resolution.',
            )}
            breadcrumbs={[
                { label: t('Reports'), href: '/reports' },
                {
                    label: t('Investigation reports (A6)'),
                    href: '/investigation-reports',
                },
                { label: t(isEdit ? 'Edit' : 'Create') },
            ]}
            onSubmit={submit}
            processing={form.processing}
            submitLabel={t(isEdit ? 'Save changes' : 'Create report')}
        >
            <Select2Field
                id="grievance_id"
                label={t('Registered grievance')}
                value={form.data.grievance_id}
                onChange={(value) => {
                    const item = grievances.find(
                        (row) => String(row.id) === value,
                    );
                    form.setData((current) => ({
                        ...current,
                        grievance_id: value,
                        investigating_officer_name:
                            item?.investigator ??
                            current.investigating_officer_name,
                        grievance_details:
                            item?.details ?? current.grievance_details,
                    }));
                }}
                options={grievanceOptions}
                placeholder={t('Select a formally registered grievance')}
                error={errors.grievance_id}
                required
            />
            {report && (
                <TextField
                    id="reference_no"
                    label={t('Reference number')}
                    value={report.reference_no}
                    onChange={() => undefined}
                    readOnly
                />
            )}
            {selectedCase && (
                <div className="rounded-md border bg-muted/30 px-3 py-2 text-sm sm:col-span-2">
                    <span className="font-medium">
                        {selectedCase.reference_no}
                    </span>
                    <span className="ml-2 text-muted-foreground">
                        {selectedCase.complainant_name ?? t('Anonymous')}
                    </span>
                </div>
            )}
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
                id="report_date"
                type="date"
                label={t('Report date')}
                value={form.data.report_date}
                onChange={(value) => form.setData('report_date', value)}
                error={errors.report_date}
                required
            />
            <ReportTextarea
                id="grievance_details"
                label={t('Details of grievance / summary')}
                value={form.data.grievance_details}
                onChange={(value) => form.setData('grievance_details', value)}
                error={errors.grievance_details}
            />
            <ReportTextarea
                id="investigation_process"
                label={t('Investigation process')}
                hint={t(
                    'Describe the documents collected, people interviewed, and steps taken.',
                )}
                value={form.data.investigation_process}
                onChange={(value) =>
                    form.setData('investigation_process', value)
                }
                error={errors.investigation_process}
            />
            <ReportTextarea
                id="review_details"
                label={t('Review of grievance and reasoning')}
                hint={t(
                    'Respond to each issue and explain the finding with reference to the evidence.',
                )}
                value={form.data.review_details}
                onChange={(value) => form.setData('review_details', value)}
                error={errors.review_details}
            />
            <SelectField
                id="finding"
                label={t('Overall finding')}
                value={form.data.finding}
                onChange={(value) => form.setData('finding', value)}
                options={[
                    { value: 'upheld', label: t('Upheld') },
                    {
                        value: 'partially_upheld',
                        label: t('Partially upheld'),
                    },
                    { value: 'rejected', label: t('Rejected') },
                ]}
                placeholder={t('Select finding')}
                error={errors.finding}
                required
            />
            <ReportTextarea
                id="proposed_resolution"
                label={t('Proposed resolution')}
                hint={t(
                    'Required when the grievance is upheld or partially upheld.',
                )}
                value={form.data.proposed_resolution}
                onChange={(value) => form.setData('proposed_resolution', value)}
                error={errors.proposed_resolution}
            />
        </FormLayout>
    );
}

function ReportTextarea({
    id,
    label,
    hint,
    value,
    onChange,
    error,
}: {
    id: string;
    label: string;
    hint?: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <div className="space-y-1.5 sm:col-span-2">
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            <TextareaField
                id={id}
                label={label}
                rows={5}
                value={value}
                onChange={onChange}
                error={error}
                required={id !== 'proposed_resolution'}
            />
        </div>
    );
}
