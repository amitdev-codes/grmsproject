import { HeroSection } from '../components/landing-page/hero-section';
import { HowItWorksSection } from '../components/landing-page/how-it-works-section';
import { ReportsSection } from '../components/landing-page/reports/reports-section';
import { RoadsSlider } from '../components/landing-page/roads-slider';
import { NavBar, Footer, PageShell } from '../pages/site-shared';

function LandingContent() {
    return (
        <>
            <NavBar />
            <main id="main-content" tabIndex={-1}>
                <HeroSection />
                <RoadsSlider />
                <ReportsSection />
                <HowItWorksSection />
            </main>
            <Footer />
        </>
    );
}

export default function LandingPage() {
    return (
        <PageShell>
            <LandingContent />
        </PageShell>
    );
}
