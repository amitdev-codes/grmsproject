import { Badge } from '@/components/ui/badge';
import React from 'react';
import { RoadWatermark, useI18n } from '@modules/Frontend/pages/site-shared';

export function ContactHeader() {
    const { t } = useI18n();

    return (
        <section
            className="relative overflow-hidden border-b"
            style={{ borderColor: 'var(--border)' }}
        >
            <RoadWatermark />
            <div className="relative mx-auto max-w-3xl px-6 pt-16 pb-14 text-center">
                <Badge
                    variant="outline"
                    className="mb-4 font-mono text-xs"
                    style={{
                        borderColor: 'var(--accent)',
                        color: 'var(--accent-dark)',
                        background: 'var(--bg-raised)',
                    }}
                >
                    {t.contactPage.eyebrow}
                </Badge>
                <h1 className="mb-4 font-display text-4xl font-semibold">
                    {t.contactPage.title}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    {t.contactPage.sub}
                </p>
            </div>
        </section>
    );
}
