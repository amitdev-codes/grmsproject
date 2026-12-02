import { usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

interface FlashProps {
    success?: string;
    error?: string;
    import_failures?: unknown;
}

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const { flash, applicationSettings, locale } = usePage().props as {
        flash?: FlashProps;
        applicationSettings?: { theme?: 'default' | 'roads' | 'lesotho-2' };
        locale?: string;
    };

    // Prevent the same flash message re-firing on unrelated re-renders
    const lastFlashKey = useRef<string | null>(null);

    useEffect(() => {
        if (locale) {
            document.documentElement.lang = locale;
        }
    }, [locale]);

    useEffect(() => {
        if (applicationSettings?.theme && applicationSettings.theme !== 'default') {
            document.documentElement.setAttribute('data-theme', applicationSettings.theme);
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
    }, [applicationSettings?.theme]);

    useEffect(() => {
        if (!flash) {
            return;
        }

        const key = JSON.stringify(flash);

        if (key === lastFlashKey.current) {
            return;
        }

        lastFlashKey.current = key;

        if (flash.success) {
            toast.success(flash.success);
        }

        if (flash.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            {children}
        </AppLayoutTemplate>
    );
}
