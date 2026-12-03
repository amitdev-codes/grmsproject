import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    MetaErrorState,
    MetaLoadingState,
} from '@modules/Frontend/components/grievance/shared/meta-states';
import { SectionHeader } from '@modules/Frontend/components/grievance/shared/section-header';
import { TrackGrievancePanel } from '@modules/Frontend/components/grievance/track/track-panel';
import { FileGrievanceWizard } from '@modules/Frontend/components/grievance/wizard/file-grievance-wizard';
import {
    GrievanceMetaProvider,
    useGrievanceMeta,
} from '@modules/Frontend/context/grievance-meta';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import { PageShell, NavBar, Footer, useI18n } from './site-shared';

type Tab = 'file' | 'track';

function GrievanceHubContent({ initialTab = 'file' }: { initialTab?: Tab }) {
    const { loading, error } = useGrievanceMeta();
    const { t } = useI18n();
    const gp = useGrievanceText();
    const [tab, setTab] = useState<Tab>(initialTab);
    const [prefillRef, setPrefillRef] = useState<string | null>(null);
    const [prefillContact, setPrefillContact] = useState('');

    useEffect(() => {
        const url = new URL(window.location.href);

        if (tab === 'file') {
            url.searchParams.delete('tab');
        } else {
            url.searchParams.set('tab', tab);
        }

        window.history.replaceState(
            window.history.state,
            '',
            `${url.pathname}${url.search}${url.hash}`,
        );
    }, [tab]);

    return (
        <section className="relative">
            <div className="grms-soft mx-auto max-w-5xl px-4 py-10">
                <SectionHeader
                    eyebrow={gp.eyebrow}
                    title={gp.title}
                    sub={
                        tab === 'file'
                            ? gp.sub
                            : t.track.intro
                    }
                />

                {error ? (
                    <MetaErrorState message={error} />
                ) : loading ? (
                    <MetaLoadingState />
                ) : (
                    <Tabs
                        value={tab}
                        onValueChange={(v) => setTab(v as Tab)}
                        className="w-full"
                    >
                        <TabsList
                            className="mx-auto mb-5 grid max-w-xs grid-cols-2"
                            style={{ background: 'var(--bg-raised)' }}
                        >
                            <TabsTrigger value="file" className="text-sm">
                                {gp.title}
                            </TabsTrigger>
                            <TabsTrigger value="track" className="text-sm">
                                {t.nav.trackGrievance}
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="file">
                            <FileGrievanceWizard
                                onFiled={(ref, contact) => {
                                    setPrefillRef(ref);
                                    setPrefillContact(contact);
                                    setTab('track');
                                }}
                            />
                        </TabsContent>

                        <TabsContent value="track">
                            <TrackGrievancePanel
                                key={prefillRef ?? 'manual'}
                                prefillRef={prefillRef}
                                prefillContact={prefillContact}
                            />
                        </TabsContent>
                    </Tabs>
                )}

                <div
                    className="mt-10 flex items-center justify-center gap-2 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t.track.privacy}
                </div>
            </div>
        </section>
    );
}

export default function FileGrievancePage({
    initialTab,
}: {
    initialTab?: Tab;
}) {
    return (
        <PageShell>
            <NavBar />
            <main id="main-content" tabIndex={-1}>
                <GrievanceMetaProvider>
                    <GrievanceHubContent initialTab={initialTab} />
                </GrievanceMetaProvider>
            </main>
            <Footer />
        </PageShell>
    );
}
