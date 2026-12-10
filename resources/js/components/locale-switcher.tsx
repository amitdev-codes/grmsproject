import { router } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { route } from 'ziggy-js';

export function LocaleSwitcher() {
    const { locale, t } = useTranslation();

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
            aria-label={t('Language')}
            className="flex h-9 shrink-0 items-center rounded-full border border-white/30 p-0.5 3xl:h-11 3xl:p-1"
        >
            <button
                type="button"
                aria-label={t('Switch language to English')}
                aria-pressed={locale === 'en'}
                onClick={() => switchLocale('en')}
                className={cn(
                    'flex h-full items-center gap-1 rounded-full px-1.5 text-[11px] font-semibold tracking-wide transition-colors sm:px-2 3xl:px-3 3xl:text-sm',
                    locale === 'en'
                        ? 'bg-white text-primary'
                        : 'text-white hover:bg-white/15',
                )}
            >
                <img
                    src="/images/flags/en.svg"
                    alt=""
                    aria-hidden="true"
                    className="h-3.5 w-5 rounded-[2px] object-cover 3xl:h-4 3xl:w-6"
                />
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
                aria-label={t('Switch language to Sesotho')}
                aria-pressed={locale === 'st'}
                onClick={() => switchLocale('st')}
                className={cn(
                    'flex h-full items-center gap-1 rounded-full px-1.5 text-[11px] font-semibold tracking-wide transition-colors sm:px-2 3xl:px-3 3xl:text-sm',
                    locale === 'st'
                        ? 'bg-white text-primary'
                        : 'text-white hover:bg-white/15',
                )}
            >
                <img
                    src="/images/flags/st.svg"
                    alt=""
                    aria-hidden="true"
                    className="h-3.5 w-5 rounded-[2px] object-cover 3xl:h-4 3xl:w-6"
                />
                <span className="hidden sm:inline">ST</span>
            </button>
        </div>
    );
}
