import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { ArrowRight, Mic } from 'lucide-react';
import {
    MountainRoadBackdrop,
    useI18n,
    FILE_GRIEVANCE_URL,
    VOICE_GRIEVANCE_URL,
    useApplicationSettings,
} from '../../pages/site-shared';
import { TicketMockup } from './ticket-mockup';

export function HeroSection() {
    const { t } = useI18n();
    const settings = useApplicationSettings();

    return (
        <section className="grms-bridge-pattern relative overflow-hidden">
            <MountainRoadBackdrop />
            <div className="relative mx-auto grid max-w-7xl min-w-0 items-center gap-6 px-4 py-8 md:grid-cols-2 md:gap-10 md:py-10 3xl:gap-16 3xl:px-8 3xl:py-16">
                <div className="min-w-0">
                    <Badge
                        variant="outline"
                        className="mb-3 max-w-full font-mono text-xs text-balance whitespace-normal"
                        style={{
                            borderColor: 'var(--accent)',
                            color: 'var(--accent-dark)',
                            background: 'var(--bg-raised)',
                        }}
                    >
                        {t.hero.eyebrow}
                    </Badge>
                    <h1 className="mb-4 font-display text-3xl leading-[1.1] font-semibold md:text-4xl 3xl:mb-5 3xl:text-6xl">
                        {settings.project_name ?? t.hero.headline[0]}
                    </h1>
                    <p
                        className="mb-5 max-w-lg text-base 3xl:mb-8 3xl:text-xl"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {settings.description ?? settings.tagline ?? t.hero.sub}
                    </p>
                    <div className="mb-5 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-3 3xl:gap-5">
                        <Button
                            asChild
                            size="lg"
                            className="w-full justify-center sm:w-auto 3xl:min-h-14 3xl:px-7 3xl:text-base"
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            <Link href={FILE_GRIEVANCE_URL}>
                                {t.hero.ctaPrimary}
                                <ArrowRight className="ml-1.5 h-4 w-4 shrink-0 3xl:h-5 3xl:w-5" />
                            </Link>
                        </Button>

                        <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="h-auto min-h-10 w-full justify-center whitespace-normal px-4 py-2 text-center sm:w-auto 3xl:min-h-14 3xl:px-7 3xl:text-base"
                        >
                            <Link href={VOICE_GRIEVANCE_URL} className="items-center gap-1.5 3xl:gap-2.5">
                                <Mic className="h-4 w-4 shrink-0 3xl:h-5 3xl:w-5" />
                                <span className="leading-tight">{t.voicePage.title}</span>
                            </Link>
                        </Button>
                    </div>
                </div>
                <div className="min-w-0">
                    <TicketMockup />
                </div>
            </div>
        </section>
    );
}
