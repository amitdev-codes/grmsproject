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
        <div className={wide ? 'sm:col-span-2' : ''}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm wrap-break-word whitespace-pre-wrap">
                {children || '—'}
            </dd>
        </div>
    );
}
