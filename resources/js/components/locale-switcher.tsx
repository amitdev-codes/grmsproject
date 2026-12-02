import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

export function LocaleSwitcher() {
    const { locale } = useTranslation();

    const switchLocale = (nextLocale: string) => {
        if (nextLocale === locale) {
            return;
        }

        window.location.assign(`/lang/${nextLocale}`);
    };

    return (
        <div
            role="group"
            aria-label="Language"
            className="flex h-9 items-center rounded-full border border-white/30 p-0.5"
        >
            <button
                type="button"
                aria-label="Switch language to English"
                aria-pressed={locale === 'en'}
                onClick={() => switchLocale('en')}
                className={cn(
                    'flex h-full items-center gap-1 rounded-full px-2 text-[11px] font-semibold tracking-wide transition-colors',
                    locale === 'en'
                        ? 'bg-white text-primary'
                        : 'text-white hover:bg-white/15',
                )}
            >
                <span aria-hidden="true" className="text-sm leading-none">🇬🇧</span>
                EN
            </button>
            <span aria-hidden="true" className="px-1 text-xs text-white/60">
                |
            </span>
            <button
                type="button"
                aria-label="Switch language to Sesotho"
                aria-pressed={locale === 'st'}
                onClick={() => switchLocale('st')}
                className={cn(
                    'flex h-full items-center gap-1 rounded-full px-2 text-[11px] font-semibold tracking-wide transition-colors',
                    locale === 'st'
                        ? 'bg-white text-primary'
                        : 'text-white hover:bg-white/15',
                )}
            >
                <span aria-hidden="true" className="text-sm leading-none">🇱🇸</span>
                LS
            </button>
        </div>
    );
}
