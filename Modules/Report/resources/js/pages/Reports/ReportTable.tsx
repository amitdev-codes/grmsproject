import { useTranslation } from '@/hooks/use-translation';

export interface ReportColumn {
    key: string;
    label: string;
    align?: 'left' | 'right';
}

export type ReportRow = Record<string, string | number | null>;

export function ReportTable({
    title,
    columns,
    rows = [],
    emptyMessage = 'No report data is available.',
}: {
    title: string;
    columns: ReportColumn[];
    rows: ReportRow[];
    emptyMessage?: string;
}) {
    const { t } = useTranslation();

    return (
        <section className="overflow-hidden rounded-lg border bg-card">
            <div className="border-b bg-muted/20 px-4 py-3">
                <h2 className="text-sm font-semibold text-foreground">
                    {title}
                </h2>
            </div>
            <div className="dt-table-wrapper rounded-none border-0">
                <div className="dt-table-scroll max-h-none">
                    <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="dt-thead">
                            <tr className="dt-thead-row">
                                {columns.map((column) => (
                                    <th
                                        key={column.key}
                                        scope="col"
                                        className={`dt-th h-9 px-4 py-2 text-[11px] font-semibold tracking-wide uppercase ${
                                            column.align === 'right'
                                                ? 'text-right'
                                                : 'text-left'
                                        }`}
                                    >
                                        {column.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.length ? (
                                rows.map((row, index) => (
                                    <tr
                                        key={`${title}-${index}`}
                                        className="dt-row"
                                    >
                                        {columns.map((column) => (
                                            <td
                                                key={column.key}
                                                className={`dt-td px-4 py-2.5 text-sm ${
                                                    column.align === 'right'
                                                        ? 'text-right tabular-nums'
                                                        : ''
                                                }`}
                                            >
                                                {row[column.key] ?? '—'}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={columns.length}
                                        className="px-4 py-10 text-center text-sm text-muted-foreground"
                                    >
                                        {t(emptyMessage)}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
