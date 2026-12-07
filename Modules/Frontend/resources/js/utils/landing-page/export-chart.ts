export function downloadCsv(fileName: string, rows: unknown[]) {
    if (!rows || rows.length === 0) {
        return;
    }

    const records = rows as Record<string, unknown>[];
    const headers = Object.keys(records[0]);
    const escape = (value: unknown): string => {
        const str = value === null || value === undefined ? '' : String(value);

        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };

    const csv = [
        headers.join(','),
        ...records.map((row) =>
            headers.map((header) => escape(row[header])).join(','),
        ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = `${fileName}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
}

export function exportChartImage(
    container: HTMLElement | null,
    format: 'png' | 'jpeg',
    fileName: string,
) {
    const svg = container?.querySelector('svg');

    if (!container || !svg) {
        return;
    }

    const clone = svg.cloneNode(true) as SVGSVGElement;
    const viewBox = svg.viewBox?.baseVal;
    const width = viewBox && viewBox.width ? viewBox.width : svg.clientWidth;
    const height =
        viewBox && viewBox.height ? viewBox.height : svg.clientHeight;

    if (!width || !height) {
        return;
    }

    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(width));
    clone.setAttribute('height', String(height));

    const rootEl = container.closest('.grms-root') as HTMLElement | null;
    const rootStyle = getComputedStyle(rootEl ?? document.body);
    const resolveVars = (input: string): string =>
        input.replace(/var\((--[a-z0-9-]+)\)/gi, (_, name: string) => {
            const value = rootStyle.getPropertyValue(name).trim();

            return value || '#000000';
        });

    const xml = resolveVars(new XMLSerializer().serializeToString(clone));
    const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();

    image.onload = () => {
        const scale = 2;
        const canvas = document.createElement('canvas');

        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);

        const ctx = canvas.getContext('2d');

        if (!ctx) {
            URL.revokeObjectURL(url);

            return;
        }

        ctx.scale(scale, scale);
        ctx.fillStyle =
            format === 'jpeg'
                ? '#ffffff'
                : rootStyle.getPropertyValue('--bg-page').trim() || '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(image, 0, 0, width, height);
        URL.revokeObjectURL(url);

        const dataUrl = canvas.toDataURL(
            format === 'jpeg' ? 'image/jpeg' : 'image/png',
            0.92,
        );
        const anchor = document.createElement('a');

        anchor.href = dataUrl;
        anchor.download = `${fileName}.${format === 'jpeg' ? 'jpg' : 'png'}`;
        anchor.click();
    };
    image.onerror = () => URL.revokeObjectURL(url);
    image.src = url;
}
