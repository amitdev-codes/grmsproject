export function Panel({
    title,
    description,
    actions,
    children,
    className = '',
    compact = false,
}: {
    title?: React.ReactNode;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    compact?: boolean;
}) {
    return (
        <section className={`rounded-lg border bg-background ${className}`}>
            {(title || actions) && (
                <header
                    className={`flex flex-wrap items-start justify-between gap-2 border-b ${
                        compact ? 'px-3 py-2' : 'px-4 py-3'
                    }`}
                >
                    <div className="min-w-0">
                        {title && <h3 className="font-semibold">{title}</h3>}
                        {description && (
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {actions}
                </header>
            )}
            <div className={compact ? 'space-y-3 p-3' : 'space-y-5 p-4'}>
                {children}
            </div>
        </section>
    );
}
