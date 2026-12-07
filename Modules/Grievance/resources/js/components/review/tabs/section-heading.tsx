import type { LucideIcon } from 'lucide-react';

export function SectionHeading({
    icon: Icon,
    children,
}: {
    icon: LucideIcon;
    children: React.ReactNode;
}) {
    return (
        <span className="inline-flex min-w-0 items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-md border border-primary/15 bg-primary/10 text-primary">
                <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="truncate">{children}</span>
        </span>
    );
}
