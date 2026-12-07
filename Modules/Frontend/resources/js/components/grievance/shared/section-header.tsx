import { Badge } from '@/components/ui/badge';

export function SectionHeader({
    eyebrow,
    title,
    sub,
}: {
    eyebrow: string;
    title: string;
    sub: string;
}) {
    return (
        <div className="mb-8 text-center">
            <Badge
                variant="outline"
                className="mb-4 font-mono text-xs"
                style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent-dark)',
                    background: 'var(--bg-raised)',
                }}
            >
                {eyebrow}
            </Badge>
            <h1 className="mb-2 font-display text-3xl font-semibold md:text-4xl">
                {title}
            </h1>
            <p
                className="mx-auto max-w-lg text-sm leading-relaxed font-semibold"
                style={{ color: 'var(--text-primary)' }}
            >
                {sub}
            </p>
        </div>
    );
}
