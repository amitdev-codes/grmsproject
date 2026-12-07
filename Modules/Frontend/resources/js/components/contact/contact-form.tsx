import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';
import React, { useState } from 'react';
import { useI18n } from '@modules/Frontend/pages/site-shared';
import type { ContactFormState } from '@modules/Frontend/types/contact';

export function ContactForm() {
    const { t } = useI18n();
    const [form, setForm] = useState<ContactFormState>({
        name: '',
        email: '',
        mobile: '',
        subject: '',
        message: '',
        website: '',
    });
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const update =
        (key: keyof ContactFormState) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((f) => ({ ...f, [key]: e.target.value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        const token = document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content');

        try {
            const response = await fetch('/api/v1/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': token ?? '',
                },
                body: JSON.stringify(form),
            });
            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                const messages = Object.values(payload.errors ?? {}).flat();
                setError(
                    (messages[0] as string | undefined) ??
                        'Unable to send your message. Please try again.',
                );

                return;
            }

            setSubmitted(true);
        } catch {
            setError('Unable to send your message. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const reset = () => {
        setForm({
            name: '',
            email: '',
            mobile: '',
            subject: '',
            message: '',
            website: '',
        });
        setError(null);
        setSubmitted(false);
    };

    if (submitted) {
        return (
            <div
                className="rounded-md border p-8 text-center"
                style={{
                    borderColor: 'var(--resolved)',
                    background: 'var(--resolved-bg)',
                }}
            >
                <p className="text-sm" style={{ color: 'var(--resolved)' }}>
                    {t.contactPage.submitted}
                </p>
                <Button
                    type="button"
                    variant="outline"
                    className="mt-4"
                    onClick={reset}
                    style={{ borderColor: 'var(--border)' }}
                >
                    Send another message
                </Button>
            </div>
        );
    }

    return (
        <div
            className="rounded-md border p-6"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-raised)',
            }}
        >
            <h3 className="mb-6 font-display text-lg font-semibold">
                {t.contactPage.formHeading}
            </h3>
            {error && (
                <p
                    className="mb-4 rounded-md p-3 text-sm"
                    style={{
                        background: 'var(--resolved-bg)',
                        color: 'var(--resolved)',
                    }}
                >
                    {error}
                </p>
            )}
            <div
                className="absolute top-auto left-[-10000px] h-0 w-0 overflow-hidden"
                aria-hidden="true"
            >
                <label htmlFor="contact-website">{t.contactPage.website}</label>
                <input
                    id="contact-website"
                    type="text"
                    value={form.website}
                    onChange={update('website')}
                    tabIndex={-1}
                    autoComplete="off"
                />
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        className="mb-1 block text-xs font-medium"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.contactPage.fields.name}
                    </label>
                    <input
                        type="text"
                        required
                        value={form.name}
                        onChange={update('name')}
                    />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            className="mb-1 block text-xs font-medium"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {t.contactPage.fields.email}
                        </label>
                        <input
                            type="email"
                            required
                            value={form.email}
                            onChange={update('email')}
                        />
                    </div>
                    <div>
                        <label
                            className="mb-1 block text-xs font-medium"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {t.contactPage.fields.mobile}
                        </label>
                        <input
                            type="tel"
                            required
                            value={form.mobile}
                            onChange={update('mobile')}
                        />
                    </div>
                </div>
                <div>
                    <label
                        className="mb-1 block text-xs font-medium"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.contactPage.fields.subject}
                    </label>
                    <input
                        type="text"
                        required
                        value={form.subject}
                        onChange={update('subject')}
                    />
                </div>
                <div>
                    <label
                        className="mb-1 block text-xs font-medium"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.contactPage.fields.message}
                    </label>
                    <textarea
                        required
                        rows={5}
                        value={form.message}
                        onChange={update('message')}
                    />
                </div>
                <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting}
                    style={{ background: 'var(--accent)', color: '#FFFFFF' }}
                >
                    {submitting ? t.contactPage.sending : t.contactPage.submit}{' '}
                    <Send className="ml-1 h-4 w-4" />
                </Button>
            </form>
        </div>
    );
}
