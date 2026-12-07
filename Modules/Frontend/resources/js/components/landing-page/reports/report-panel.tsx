import {
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from '@/components/ui/accordion';
import type React from 'react';

export function ReportPanel({
    value,
    title,
    children,
}: {
    value: string;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <AccordionItem
            value={value}
            className="rounded-md border px-5"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-page)',
            }}
        >
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                {title}
            </AccordionTrigger>
            <AccordionContent>{children}</AccordionContent>
        </AccordionItem>
    );
}
