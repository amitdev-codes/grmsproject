import { usePage } from '@inertiajs/react';
import type { SharedData } from '@/types/shared-data';

export default function AppLogo() {
    const { applicationSettings } = usePage<SharedData>().props;
    const configuredName = applicationSettings?.project_name?.trim();
    const projectName =
        !configuredName || configuredName.toLowerCase() === 'grms'
            ? 'Grievance Redressal Management System'
            : configuredName;
    const titleLines = /^(.*?)\s+(Management System)$/i.exec(projectName);
    const firstLine = titleLines?.[1] ?? projectName;
    const secondLine = titleLines?.[2];
    const configuredLogo = applicationSettings?.logo_url;

    return (
        <div className="app-brand-lockup flex min-w-0 items-center gap-2">
            <img
                src={configuredLogo ?? '/images/rd-logo.png'}
                alt={applicationSettings?.short_name ?? projectName}
                className={`rd-brand-logo rd-brand-logo--compact ${configuredLogo ? 'rd-brand-logo--dark-backplate' : 'rd-brand-logo--dark-variant'} h-8 w-8 shrink-0 rounded-md object-contain sm:h-9 sm:w-9`}
                loading="eager"
            />
            <div className="min-w-0 text-left leading-tight">
                <span
                    className="line-clamp-2 whitespace-normal break-words text-xs font-semibold tracking-tight sm:line-clamp-1 sm:truncate sm:text-sm"
                    title={projectName}
                >
                    {firstLine}
                </span>
                {secondLine && (
                    <span className="block truncate text-xs font-semibold tracking-tight">
                        {secondLine}
                    </span>
                )}
                <span className="mt-0.5 hidden truncate text-[10px] font-medium opacity-80 md:block">
                    {applicationSettings?.tagline ??
                        'Roads Directorate · Government of Lesotho'}
                </span>
            </div>
        </div>
    );
}
