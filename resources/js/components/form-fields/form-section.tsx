export function FormSection({
    title,
    children,
    columns = true,
    compact = false,
}: {
    title?: React.ReactNode;
    children: React.ReactNode;
    columns?: boolean;
    compact?: boolean;
}) {
    return (
        <div
            className={
                compact
                    ? 'space-y-2 border-t pt-3 first:border-t-0 first:pt-0'
                    : 'space-y-3 border-t pt-5 first:border-t-0 first:pt-0'
            }
        >
            {title && (
                <h4 className="text-sm font-semibold text-muted-foreground">
                    {title}
                </h4>
            )}
            <div
                className={
                    columns
                        ? 'grid gap-4 sm:grid-cols-2'
                        : compact
                          ? 'space-y-2'
                          : 'space-y-3'
                }
            >
                {children}
            </div>
        </div>
    );
}
