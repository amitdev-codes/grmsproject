import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
    Download,
    ChevronDown,
    FileSpreadsheet,
    Image as ImageIcon,
    FileImage,
} from 'lucide-react';
import React from 'react';
import { useI18n } from '../../../pages/site-shared';
import { downloadCsv, exportChartImage } from '../../../utils/landing-page/export-chart';

export function ChartCard({
    title,
    data,
    fileName,
    children,
}: {
    title: string;
    data?: unknown[];
    fileName?: string;
    children: React.ReactNode;
}) {
    const { t } = useI18n();
    const contentRef = React.useRef<HTMLDivElement>(null);
    const baseName = fileName ?? 'chart';
    const hasData = Boolean(data && data.length > 0);

    return (
        <div
            className="grms-chart-card rounded-xl border p-5"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-page)',
            }}
        >
            <div
                className="mb-4 flex items-center justify-between gap-3 border-b pb-3 3xl:mb-6 3xl:pb-5"
                style={{ borderColor: 'var(--border)' }}
            >
                <h3 className="text-sm font-semibold 3xl:text-base">{title}</h3>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        className="flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                        style={{
                            borderColor: 'var(--border)',
                            color: 'var(--text-secondary)',
                            background: 'var(--bg-raised)',
                        }}
                    >
                        <Download className="h-3.5 w-3.5" />
                        {t.chart.download}
                        <ChevronDown className="h-3.5 w-3.5" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                        {hasData && (
                            <DropdownMenuItem
                                onClick={() =>
                                    downloadCsv(baseName, data as unknown[])
                                }
                            >
                                <FileSpreadsheet className="mr-2 h-4 w-4" />
                                {t.chart.csv}
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                            onClick={() =>
                                exportChartImage(
                                    contentRef.current,
                                    'png',
                                    baseName,
                                )
                            }
                        >
                            <ImageIcon className="mr-2 h-4 w-4" />
                            {t.chart.png}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() =>
                                exportChartImage(
                                    contentRef.current,
                                    'jpeg',
                                    baseName,
                                )
                            }
                        >
                            <FileImage className="mr-2 h-4 w-4" />
                            {t.chart.jpeg}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <div ref={contentRef}>{children}</div>
        </div>
    );
}
