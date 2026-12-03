import { FormLayout } from '@/components/form-layout';
import { SelectField } from '@/components/form-fields';
import { useForm } from '@inertiajs/react';
import { Mail } from 'lucide-react';
import type { SyntheticEvent } from 'react';
import { route } from 'ziggy-js';
import type { ContactMessage } from './columns';

export default function ContactMessageEdit({
    contactMessage,
}: {
    contactMessage: ContactMessage;
}) {
    const { data, setData, put, processing, errors } = useForm({
        status: contactMessage.status,
    });

    const submit = (event: SyntheticEvent) => {
        event.preventDefault();
        put(route('contact-messages.update', contactMessage.id), {
            preserveScroll: true,
        });
    };

    return (
        <FormLayout
            title="Update contact message"
            description="Review the message and update its handling status."
            breadcrumbs={[
                { label: 'Grievance Setup' },
                { label: 'Contact messages', href: route('contact-messages.index') },
                { label: 'Update status', icon: Mail },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel="Save status"
            contentClassName="grid-cols-1"
        >
            <div className="grid gap-4 rounded-md border bg-muted/30 p-4 sm:grid-cols-2">
                <div>
                    <p className="text-xs font-medium text-muted-foreground">Subject</p>
                    <p className="mt-1 text-sm">{contactMessage.subject || 'No subject'}</p>
                </div>
                <div>
                    <p className="text-xs font-medium text-muted-foreground">Sender</p>
                    <p className="mt-1 text-sm">
                        {contactMessage.is_anonymous
                            ? 'Anonymous'
                            : contactMessage.name || contactMessage.email || '—'}
                    </p>
                </div>
                <div>
                    <p className="text-xs font-medium text-muted-foreground">Email</p>
                    <p className="mt-1 break-words text-sm">{contactMessage.email || '—'}</p>
                </div>
                <div>
                    <p className="text-xs font-medium text-muted-foreground">Mobile</p>
                    <p className="mt-1 text-sm">{contactMessage.mobile || '—'}</p>
                </div>
                <div className="sm:col-span-2">
                    <p className="text-xs font-medium text-muted-foreground">Message</p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
                        {contactMessage.message}
                    </p>
                </div>
            </div>
            <SelectField
                id="status"
                label="Status"
                value={data.status}
                onChange={(status) => setData('status', status as typeof data.status)}
                options={[
                    { label: 'New', value: 'new' },
                    { label: 'Read', value: 'read' },
                    { label: 'Responded', value: 'responded' },
                ]}
                error={errors.status}
                required
            />
        </FormLayout>
    );
}
