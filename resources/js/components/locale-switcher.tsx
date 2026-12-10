import { router } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { route } from 'ziggy-js';

export function LocaleSwitcher() {
    const { locale } = useTranslation();

    const switchLocale = (nextLocale: string) => {
        if (nextLocale === locale) {
            return;
        }

        router.get(
            route('locale.update', { locale: nextLocale }),
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    return (
        <div
            role="group"
            aria-label="Language"
            className="flex h-9 shrink-0 items-center rounded-full border border-white/30 p-0.5"
        >
            <button
                type="button"
                aria-label="Switch language to English"
                aria-pressed={locale === 'en'}
                onClick={() => switchLocale('en')}
                className={cn(
                    'flex h-full items-center gap-1 rounded-full px-1.5 text-[11px] font-semibold tracking-wide transition-colors sm:px-2',
                    locale === 'en'
                        ? 'bg-white text-primary'
                        : 'text-white hover:bg-white/15',
                )}
            >
                <span aria-hidden="true" className="text-sm leading-none">
                    🇬🇧
                </span>
                <span className="hidden sm:inline">EN</span>
            </button>
            <span
                aria-hidden="true"
                className="hidden px-1 text-xs text-white/60 sm:inline"
            >
                |
            </span>
            <button
                type="button"
                aria-label="Switch language to Sesotho"
                aria-pressed={locale === 'st'}
                onClick={() => switchLocale('st')}
                className={cn(
                    'flex h-full items-center gap-1 rounded-full px-1.5 text-[11px] font-semibold tracking-wide transition-colors sm:px-2',
                    locale === 'st'
                        ? 'bg-white text-primary'
                        : 'text-white hover:bg-white/15',
                )}
            >
                <span aria-hidden="true" className="text-sm leading-none">
                    🇱🇸
                </span>
                <span className="hidden sm:inline">LS</span>
            </button>
        </div>
    );
}
