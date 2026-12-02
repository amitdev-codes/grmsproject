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
        <div className="app-brand-lockup flex min-w-0 items-center gap-2.5">
            <img
                src={configuredLogo ?? '/images/rd-logo.png'}
                alt={applicationSettings?.short_name ?? projectName}
                className={`rd-brand-logo rd-brand-logo--compact ${configuredLogo ? 'rd-brand-logo--dark-backplate' : 'rd-brand-logo--dark-variant'} shrink-0 rounded-md object-contain`}
                loading="eager"
            />
            <div className="min-w-0 text-left leading-tight">
                <span className="block whitespace-nowrap text-sm font-semibold tracking-tight" title={projectName}>
                    {firstLine}
                </span>
                {secondLine && (
                    <span className="block whitespace-nowrap text-xs font-semibold tracking-tight">
                        {secondLine}
                    </span>
                )}
                <span className="mt-0.5 block whitespace-nowrap text-[10px] font-medium opacity-80">
                    {applicationSettings?.tagline ??
                        'Roads Directorate · Government of Lesotho'}
                </span>
            </div>
        </div>
    );
}
