export function InfoItem({
    label,
    children,
    wide = false,
}: {
    label: string;
    children?: React.ReactNode;
    wide?: boolean;
}) {
    return (
        <div
            className={
                wide
                    ? 'min-w-0 rounded-md border bg-muted/20 p-2.5 sm:col-span-2'
                    : 'min-w-0 rounded-md border bg-muted/20 p-2.5'
            }
        >
            <dt className="mb-0.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="wrap-break-word text-sm font-medium whitespace-pre-wrap">
                {children || '—'}
            </dd>
        </div>
    );
}