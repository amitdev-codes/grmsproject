import { AppContent } from '@/components/app-content';
import { AppFooter } from '@/components/app-footer';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppTopMenu } from '@/components/app-top-menu';
import { AppTopNavigation } from '@/components/app-top-navigation';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children
}: AppLayoutProps) {
    return (
        <AppShell>
            <AppTopNavigation />
            <div className="md:hidden">
                <AppSidebar />
            </div>
            <AppTopMenu />
            <AppContent variant="sidebar" className="flex min-w-0 flex-col overflow-x-hidden">
                <div className="app-page-container flex-1">{children}</div>
                <AppFooter />
            </AppContent>
        </AppShell>
    );
}
