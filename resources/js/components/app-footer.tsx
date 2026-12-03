import { usePage } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import type { SharedData } from '@/types/shared-data';

export function AppFooter() {
    const props = usePage<SharedData>().props;
    const { t } = useTranslation();
    const { name, app_author, applicationSettings } = props;
    const settings = (applicationSettings as Record<string, any>) || {};
    const currentYear = new Date().getFullYear();
    const siteTotal = settings?.site_total ?? null;

    return (
        <footer className="shrink-0 border-t border-sidebar-border bg-sidebar px-4 py-3 text-[13px] text-sidebar-foreground md:px-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <span className="min-w-0 font-medium">{name}</span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {siteTotal !== null && siteTotal !== undefined && (
                        <span className="flex items-center gap-1.5 text-xs text-sidebar-foreground">
                            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {t('Total Site Visits:')}{' '}
                            <strong className="font-mono font-semibold text-sidebar-foreground">
                                {Number(siteTotal).toLocaleString()}
                            </strong>
                        </span>
                    )}
                    <span>
                        &copy; {currentYear}{' '}
                        {app_author ||
                            'Roads Directorate · Government of Lesotho'}
                    </span>
                </div>
            </div>
        </footer>
    );
}
