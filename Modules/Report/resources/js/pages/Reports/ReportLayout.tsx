import IndexLayout from '@/components/index-layout';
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
    return (
        <IndexLayout
            title={title}
            breadcrumbs={[
                { label: 'Reports', icon: FileText },
                { label: title },
            ]}
        >
            <div className="space-y-3">
                {children}
            </div>
        </IndexLayout>
    );
}
