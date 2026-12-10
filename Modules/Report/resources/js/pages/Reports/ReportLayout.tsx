import IndexLayout from '@/components/index-layout';
import { useTranslation } from '@/hooks/use-translation';
import { FileText } from 'lucide-react';
import type { ReactNode } from 'react';

export function ReportLayout({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <IndexLayout
            title={title}
            breadcrumbs={[
                { label: t('menu.reports'), icon: FileText },
                { label: title },
            ]}
        >
            <div className="space-y-3">{children}</div>
        </IndexLayout>
    );
}
