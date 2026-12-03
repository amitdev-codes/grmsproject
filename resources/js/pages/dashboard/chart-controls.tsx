import { Download, Minus, Plus } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type ExportFormat = 'png' | 'csv' | 'jpeg';

function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(value: unknown): string {
    const text = value == null ? '' : String(value);

    return `"${text.replaceAll('"', '""')}"`;
}

async function exportChartImage(
    svg: SVGSVGElement,
    format: 'png' | 'jpeg',
    filename: string,
) {
    const bounds = svg.getBoundingClientRect();
    const width = Number(svg.getAttribute('width')) || bounds.width;
    const height = Number(svg.getAttribute('height')) || bounds.height;

    if (!width || !height) {
        throw new Error('Chart dimensions are unavailable.');
    }

    const copy = svg.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', String(width));
    copy.setAttribute('height', String(height));

    const svgUrl = URL.createObjectURL(
        new Blob([new XMLSerializer().serializeToString(copy)], {
            type: 'image/svg+xml;charset=utf-8',
        }),
    );

    try {
        const image = new Image();
        await new Promise<void>((resolve, reject) => {
            image.onload = () => resolve();
            image.onerror = () =>
                reject(new Error('The chart image could not be prepared.'));
            image.src = svgUrl;
        });

        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(width);
        canvas.height = Math.ceil(height);
        const context = canvas.getContext('2d');

        if (!context) {
            throw new Error('Canvas is unavailable for chart export.');
        }

        if (format === 'jpeg') {
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, canvas.width, canvas.height);
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, `image/${format}`),
        );

        if (!blob) {
            throw new Error('The chart image could not be exported.');
        }

        downloadBlob(blob, filename);
    } finally {
        URL.revokeObjectURL(svgUrl);
    }
}

function makeDownloadHandler(
    title: string,
    data: readonly object[],
    getSvg: () => SVGSVGElement | null,
) {
    const filename =
        title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') || 'dashboard-chart';

    return async (format: ExportFormat) => {
        try {
            if (format === 'csv') {
                const headers = data.length ? Object.keys(data[0]) : [];
                const rows = data.map((record) =>
                    Object.values(record).map(csvCell),
                );
                const contents = [
                    headers.map(csvCell).join(','),
                    ...rows.map((row) => row.join(',')),
                ].join('\r\n');
                downloadBlob(
                    new Blob([`\uFEFF${contents}`], {
                        type: 'text/csv;charset=utf-8',
                    }),
                    `${filename}.csv`,
                );

                return;
            }

            const svg = getSvg();
            if (!svg) {
                throw new Error('The chart is not available for export.');
            }

            await exportChartImage(
                svg,
                format,
                `${filename}.${format === 'jpeg' ? 'jpg' : 'png'}`,
            );
        } catch (error) {
            window.alert(
                error instanceof Error
                    ? error.message
                    : 'The chart could not be exported.',
            );
        }
    };
}

export function ChartDownload({
    title,
    data,
    chartId,
}: {
    title: string;
    data: readonly object[];
    chartId: string;
}) {
    const download = makeDownloadHandler(
        title,
        data,
        () => document.getElementById(chartId)?.querySelector('svg') ?? null,
    );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Download ${title}`}
                    title={`Download ${title}`}
                >
                    <Download />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => void download('png')}>
                    PNG
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => void download('csv')}>
                    CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => void download('jpeg')}>
                    JPEG
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function ChartControls({
    title,
    data,
    children,
    chartId,
    showToolbar = true,
}: {
    title: string;
    data: readonly object[];
    children: ReactNode;
    chartId?: string;
    showToolbar?: boolean;
}) {
    const chartRef = useRef<HTMLDivElement>(null);
    const [collapsed, setCollapsed] = useState(false);
    const generatedChartId = useId().replaceAll(':', '');
    const resolvedChartId = chartId ?? `dashboard-chart-${generatedChartId}`;
    const download = makeDownloadHandler(
        title,
        data,
        () => chartRef.current?.querySelector('svg') ?? null,
    );

    return (
        <div>
            {showToolbar && (
                <div className="mb-1 flex justify-end gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={
                            collapsed ? `Expand ${title}` : `Collapse ${title}`
                        }
                        title={collapsed ? 'Expand chart' : 'Collapse chart'}
                        onClick={() => setCollapsed((value) => !value)}
                    >
                        {collapsed ? <Plus /> : <Minus />}
                    </Button>
                    <ChartDownload
                        title={title}
                        data={data}
                        chartId={resolvedChartId}
                    />
                </div>
            )}
            <div
                id={resolvedChartId}
                ref={chartRef}
                hidden={showToolbar && collapsed}
            >
                {children}
            </div>
        </div>
    );
}
