import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import React from 'react';
import {
    useApplicationSettings,
    useI18n,
} from '@modules/Frontend/pages/site-shared';

export function AddressAndMap() {
    const { t } = useI18n();
    const settings = useApplicationSettings();
    const latitude = Number(settings.latitude ?? -29.3167);
    const longitude = Number(settings.longitude ?? 27.4833);
    const mapSrc = `https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`;
    const addressLines = settings.address_line
        ? settings.address_line.split(/\r?\n/).filter(Boolean)
        : t.contactPage.addressLines;

    return (
        <div>
            <div
                className="mb-6 overflow-hidden rounded-md border"
                style={{ borderColor: 'var(--border)' }}
            >
                <iframe
                    title="Roads Directorate office location"
                    src={mapSrc}
                    width="100%"
                    height="300"
                    style={{ border: 0, display: 'block' }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                />
            </div>

            <div
                className="space-y-5 rounded-md border p-6"
                style={{
                    borderColor: 'var(--border)',
                    background: 'var(--bg-raised)',
                }}
            >
                <h3 className="font-display text-lg font-semibold">
                    {t.contactPage.addressTitle}
                </h3>

                <div className="flex gap-3">
                    <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                    />
                    <div
                        className="text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {addressLines.map((line) => (
                            <p key={line}>{line}</p>
                        ))}
                    </div>
                </div>

                <div className="flex gap-3">
                    <Phone
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                    />
                    <div
                        className="text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        <p
                            className="font-medium"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            {t.contactPage.phoneLabel}
                        </p>
                        <p>{settings.phone ?? t.contactPage.phone}</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <Mail
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                    />
                    <div
                        className="text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        <p
                            className="font-medium"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            {t.contactPage.emailLabel}
                        </p>
                        <p>{settings.email ?? t.contactPage.email}</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <Clock
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                    />
                    <div
                        className="text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        <p
                            className="font-medium"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            {t.contactPage.hoursLabel}
                        </p>
                        <p>{settings.support_hours ?? t.contactPage.hours}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
