import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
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
import { useTabQueryParam } from '@modules/Frontend/hooks/use-tab-query-param';
import { PageShell, NavBar, Footer, useI18n } from './site-shared';

type Tab = 'file' | 'track';

function GrievanceHubContent({ initialTab = 'file' }: { initialTab?: Tab }) {
    const { loading, error } = useGrievanceMeta();
    const { t } = useI18n();
    const gp = useGrievanceText();
    const [tab, setTab] = useTabQueryParam<Tab>(initialTab, 'file');
    const [prefillRef, setPrefillRef] = useState<string | null>(null);
    const [prefillContact, setPrefillContact] = useState('');

    return (
        <section className="relative">
            <div className="grms-soft mx-auto max-w-5xl px-4 py-10 3xl:px-8 3xl:py-16">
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
                            className="mx-auto mb-5 grid max-w-xs grid-cols-2 3xl:mb-8 3xl:max-w-md"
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
                    className="mt-10 flex items-center justify-center gap-2 text-xs 3xl:mt-14 3xl:gap-3"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    <ShieldCheck className="h-3.5 w-3.5 3xl:h-5 3xl:w-5" />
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
