import { DataTable } from '@/components/data-table/data-table';
import IndexLayout from '@/components/index-layout';
import type {
    DataTableFilterField,
    DataTableRoutes,
    PaginationMeta,
} from '@/types/data-table';
import { Mail } from 'lucide-react';
import { columns } from './columns';
import type { ContactMessage } from './columns';

const routes: DataTableRoutes = {
    index: 'contact-messages.index',
    view: 'contact-messages.show',
    edit: 'contact-messages.edit',
};

const filterFields: DataTableFilterField[] = [
    {
        id: 'status',
        title: 'Status',
        options: [
            { label: 'New', value: 'new' },
            { label: 'Read', value: 'read' },
            { label: 'Responded', value: 'responded' },
        ],
    },
];

export default function ContactMessagesIndex({
    data,
    meta,
}: {
    data: ContactMessage[];
    meta: PaginationMeta;
}) {
    return (
        <IndexLayout
            title="Contact messages"
            breadcrumbs={[
                { label: 'Grievance Setup' },
                { label: 'Contact messages', icon: Mail },
            ]}
        >
            <DataTable<ContactMessage, unknown>
                columns={columns}
                data={data}
                meta={meta}
                routes={routes}
                filterFields={filterFields}
                title="Contact messages"
                description="Review messages submitted through the public contact form."
                searchPlaceholder="Search sender, subject or message…"
                defaultSort="created_at"
                defaultOrder="desc"
                getRowLabel={(row) => row.subject || row.email || `Message ${row.id}`}
            />
        </IndexLayout>
    );
}
