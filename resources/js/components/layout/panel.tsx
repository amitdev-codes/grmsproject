export function Panel({
    title,
    description,
    actions,
    children,
    className = '',
}: {
    title?: string;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section className={`rounded-lg border bg-background ${className}`}>
            {(title || actions) && (
                <header className="flex flex-wrap items-start justify-between gap-2 border-b px-4 py-3">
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
            <div className="space-y-5 p-4">{children}</div>
        </section>
    );
}
