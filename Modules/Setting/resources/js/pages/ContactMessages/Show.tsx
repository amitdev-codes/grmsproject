import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Mail, Pencil } from 'lucide-react';
import type { ReactNode } from 'react';
import { route } from 'ziggy-js';
import IndexLayout from '@/components/index-layout';
import type { ContactMessage } from './columns';

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="space-y-1">
            <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
            <dd className="break-words text-sm">{children || '—'}</dd>
        </div>
    );
}

export default function ContactMessageShow({
    contactMessage,
}: {
    contactMessage: ContactMessage;
}) {
    return (
        <IndexLayout
            title="Contact message"
            breadcrumbs={[
                { label: 'Grievance Setup' },
                { label: 'Contact messages', href: route('contact-messages.index') },
                { label: contactMessage.subject || `Message ${contactMessage.id}`, icon: Mail },
            ]}
        >
            <div className="mx-auto w-full max-w-4xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button asChild variant="outline">
                        <Link href={route('contact-messages.index')}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to messages
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href={route('contact-messages.edit', contactMessage.id)}>
                            <Pencil className="mr-2 h-4 w-4" /> Update status
                        </Link>
                    </Button>
                </div>

                <article className="space-y-6 rounded-lg border bg-card p-5 text-card-foreground shadow-sm sm:p-7">
                    <header className="space-y-2 border-b pb-4">
                        <h1 className="text-xl font-semibold">
                            {contactMessage.subject || 'Contact message'}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Received {new Date(contactMessage.created_at).toLocaleString()}
                        </p>
                    </header>
                    <dl className="grid gap-5 sm:grid-cols-2">
                        <Detail label="Sender">
                            {contactMessage.is_anonymous
                                ? 'Anonymous'
                                : contactMessage.name}
                        </Detail>
                        <Detail label="Email">{contactMessage.email}</Detail>
                        <Detail label="Mobile">{contactMessage.mobile}</Detail>
                        <Detail label="Status">
                            <span className="capitalize">{contactMessage.status}</span>
                        </Detail>
                    </dl>
                    <section className="space-y-2">
                        <h2 className="text-sm font-medium text-muted-foreground">Message</h2>
                        <p className="whitespace-pre-wrap break-words rounded-md bg-muted/50 p-4 text-sm leading-6">
                            {contactMessage.message}
                        </p>
                    </section>
                </article>
            </div>
        </IndexLayout>
    );
}
