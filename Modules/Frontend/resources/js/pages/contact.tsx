// resources/js/pages/contact.tsx
import { AddressAndMap } from '../components/contact/address-and-map';
import { ContactForm } from '../components/contact/contact-form';
import { ContactHeader } from '../components/contact/contact-header';
import { PageShell, NavBar, Footer } from './site-shared';

export default function ContactPage() {
    return (
        <PageShell>
            <NavBar />
            <main id="main-content" tabIndex={-1}>
                <ContactHeader />
                <section className="mx-auto max-w-6xl px-6 py-16">
                    <div className="grid gap-10 md:grid-cols-2">
                        <AddressAndMap />
                        <ContactForm />
                    </div>
                </section>
            </main>
            <Footer />
        </PageShell>
    );
}
