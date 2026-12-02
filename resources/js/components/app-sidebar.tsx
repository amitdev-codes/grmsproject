import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    CheckCircle2,
    ClipboardList,
    FileText,
    Mic,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { SidebarUserProfile } from '@/components/sidebar-user-profile';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
    primaryNavItems,
    modulesNavItems,
    masterNavItems,
    reportsNavItems,
    logsNavItems,
    settingsNavItems,
} from '@/config/navigation';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';
export function AppSidebar() {
    const page = usePage();
    const auth = page.props.auth as
        { user?: { role_names?: string; permissions?: string[] } } | undefined;
    const roleNames =
        auth?.user?.role_names?.split(',').map((role) => role.trim()) ?? [];
    const isAdminListUser = roleNames.some((role) =>
        ['Admin', 'Super Admin'].includes(role),
    );
    const isDirector = roleNames.includes('Director');
    const canViewGrievances =
        auth?.user?.permissions?.includes('grievances.view') ?? false;
    const canCreateGrievance =
        !roleNames.some((role) =>
            [
                'Director',
                'Division Director',
                'Section Manager',
                'Helpdesk Officer',
            ].includes(role),
        ) &&
        (auth?.user?.permissions?.includes('grievances.create') ?? false);
    const pendingGrievances = page.props.pendingGrievances as
        { visible?: boolean } | undefined;
    const canManageDelay =
        auth?.user?.permissions?.includes('grievance_delay_notices.manage') ??
        false;
    const grievanceListItems: NavItem[] = isAdminListUser
        ? [
              {
                  title: 'Grievance register',
                  href: '#',
                  icon: ClipboardList,
                  items: [
                      {
                          title: 'Pending grievances',
                          href: '/grievances?list=pending',
                          icon: ClipboardList,
                      },
                      {
                          title: 'Resolved grievances',
                          href: '/grievances?list=resolved',
                          icon: CheckCircle2,
                      },
                      {
                          title: 'Rejected grievance',
                          href: '/grievances?list=rejected',
                          icon: FileText,
                      },
                      {
                          title: 'Voice grievance',
                          href: '/voice-grievances',
                          icon: Mic,
                      },
                      ...(canManageDelay
                          ? [
                                {
                                    title: 'Delay forms (A5)',
                                    href: '/grievances/delay-notices',
                                    icon: FileText,
                                },
                            ]
                          : []),
                  ],
              },
          ]
        : isDirector
          ? [
                {
                    title: 'Grievance Register',
                    href: '#',
                    icon: ClipboardList,
                    items: [
                        ...(canCreateGrievance
                            ? [
                                  {
                                      title: 'New grievance',
                                      href: '/grievances/create',
                                      icon: FileText,
                                  },
                              ]
                            : []),
                        ...(pendingGrievances?.visible
                            ? [
                                  {
                                      title: 'Incoming grievances',
                                      href: '/grievances?pending=1',
                                      icon: ClipboardList,
                                  },
                              ]
                            : []),
                        {
                            title: 'Resolved grievances',
                            href: '/grievances?list=resolved',
                            icon: CheckCircle2,
                        },
                        {
                            title: 'Voice grievance',
                            href: '/voice-grievances',
                            icon: Mic,
                        },
                    ],
                },
            ]
          : [
                {
                    title: 'Grievance Register',
                    href: '#',
                    icon: ClipboardList,
                    items: [
                        ...(canCreateGrievance
                            ? [
                                  {
                                      title: 'New grievance',
                                      href: '/grievances/create',
                                      icon: FileText,
                                  },
                              ]
                            : []),
                        ...(pendingGrievances?.visible
                            ? [
                                  {
                                      title: 'Incoming grievances',
                                      href: '/grievances?pending=1',
                                      icon: ClipboardList,
                                  },
                              ]
                            : []),
                        {
                            title: 'Forwarded grievance',
                            href: '/grievances?list=forwarded',
                            icon: ArrowUpRight,
                        },
                        {
                            title: 'Resolved grievances',
                            href: '/grievances?list=resolved',
                            icon: CheckCircle2,
                        },
                        {
                            title: 'Voice grievance',
                            href: '/voice-grievances',
                            icon: Mic,
                        },
                        ...(canManageDelay
                            ? [
                                  {
                                      title: 'Delay forms (A5)',
                                      href: '/grievances/delay-notices',
                                      icon: FileText,
                                  },
                              ]
                            : []),
                    ],
                },
            ];
    const visibleReportsNavItems = reportsNavItems
        .map((item) => ({
            ...item,
            items: item.items?.filter(
                (child) =>
                    !child.permission ||
                    auth?.user?.permissions?.includes(child.permission),
            ),
        }))
        .filter((item) => !item.items || item.items.length > 0);

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="app-sidebar-below-header"
        >
            <SidebarHeader className="border-b border-sidebar-border/70 pb-0">
                <SidebarMenu className="border-b border-sidebar-border/70 pb-3">
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <SidebarUserProfile />
            </SidebarHeader>
            <SidebarContent className="py-3">
                <NavMain items={primaryNavItems} />
                <NavMain items={modulesNavItems} label="Modules" />
                {canViewGrievances && <NavMain items={grievanceListItems} />}
                <NavMain items={masterNavItems} label="Master" />
                <NavMain items={settingsNavItems} label="Settings" />
                <NavMain items={visibleReportsNavItems} label="Reports" />
                <NavMain items={logsNavItems} label="Logs" />
            </SidebarContent>
            {/*<SidebarFooter>*/}
            {/*    <NavUser />*/}
            {/*</SidebarFooter>*/}
        </Sidebar>
    );
}
