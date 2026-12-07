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
    contactMessagesNavItems,
    masterNavItems,
    reportsNavItems,
    logsNavItems,
    settingsNavItems,
} from '@/config/navigation';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

function filterNavItems(items: NavItem[], permissions: string[]): NavItem[] {
    return items
        .map((item) => ({
            ...item,
            ...(item.items
                ? { items: filterNavItems(item.items, permissions) }
                : {}),
        }))
        .filter(
            (item) =>
                (!item.permission || permissions.includes(item.permission)) &&
                (!item.items || item.items.length > 0 || item.href !== '#'),
        );
}

export function AppSidebar() {
    const page = usePage();
    const auth = page.props.auth as
        { user?: { role_names?: string; permissions?: string[] } } | undefined;
    const roleNames =
        auth?.user?.role_names?.split(',').map((role) => role.trim()) ?? [];
    const permissions = auth?.user?.permissions ?? [];
    const isPrivileged = roleNames.some((role) =>
        ['Super Admin', 'IT Admin', 'Admin', 'Developer'].includes(role),
    );
    const isSuperAdmin = roleNames.includes('Super Admin');
    const canManageTranslations = roleNames.some((role) =>
        ['Super Admin', 'Admin', 'IT Admin'].includes(role),
    );
    const isAdminListUser = roleNames.some((role) =>
        ['Admin', 'IT Admin', 'Super Admin'].includes(role),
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
        | {
              count: number;
              href: string;
              label: string;
              visible: boolean;
          }
        | undefined;
    const canManageDelay =
        auth?.user?.permissions?.includes('grievance_delay_notices.manage') ??
        false;
    const grievanceListItems: NavItem[] = isAdminListUser
        ? [
              {
                  title: 'Grievance register',
                  href: '#',
                  icon: ClipboardList,
                  permission: 'grievances.view',
                  items: [
                      {
                          title: 'Pending grievances',
                          href: '/grievances?list=pending',
                          icon: ClipboardList,
                          permission: 'grievances.view',
                      },
                      {
                          title: 'Resolved grievances',
                          href: '/grievances?list=resolved',
                          icon: CheckCircle2,
                          permission: 'grievances.view',
                      },
                      {
                          title: 'Voice grievance',
                          href: '/voice-grievances',
                          icon: Mic,
                          permission: 'grievances.view',
                      },
                      ...(canManageDelay
                          ? [
                                {
                                    title: 'Delay forms (A5)',
                                    href: '/grievances/delay-notices',
                                    icon: FileText,
                                    permission:
                                        'grievance_delay_notices.manage',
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
                    permission: 'grievances.view',
                    items: [
                        ...(canCreateGrievance
                            ? [
                                  {
                                      title: 'New grievance',
                                      href: '/grievances/create',
                                      icon: FileText,
                                      permission: 'grievances.create',
                                  },
                              ]
                            : []),
                        {
                            title: 'Resolved grievances',
                            href: '/grievances?list=resolved',
                            icon: CheckCircle2,
                            permission: 'grievances.view',
                        },
                        {
                            title: 'Voice grievance',
                            href: '/voice-grievances',
                            icon: Mic,
                            permission: 'grievances.view',
                        },
                        ...(canManageDelay
                            ? [
                                  {
                                      title: 'Delay forms (A5)',
                                      href: '/grievances/delay-notices',
                                      icon: FileText,
                                      permission:
                                          'grievance_delay_notices.manage',
                                  },
                              ]
                            : []),
                    ],
                },
            ]
          : [
                {
                    title: 'Grievance Register',
                    href: '#',
                    icon: ClipboardList,
                    permission: 'grievances.view',
                    items: [
                        ...(canCreateGrievance
                            ? [
                                  {
                                      title: 'New grievance',
                                      href: '/grievances/create',
                                      icon: FileText,
                                      permission: 'grievances.create',
                                  },
                              ]
                            : []),
                        {
                            title: 'Forwarded grievance',
                            href: '/grievances?list=forwarded',
                            icon: ArrowUpRight,
                            permission: 'grievances.view',
                        },
                        {
                            title: 'Voice grievance',
                            href: '/voice-grievances',
                            icon: Mic,
                            permission: 'grievances.view',
                        },
                        ...(canManageDelay
                            ? [
                                  {
                                      title: 'Delay forms (A5)',
                                      href: '/grievances/delay-notices',
                                      icon: FileText,
                                      permission:
                                          'grievance_delay_notices.manage',
                                  },
                              ]
                            : []),
                    ],
                },
            ];
    const visibleGrievanceListItems = filterNavItems(
        grievanceListItems,
        permissions,
    );
    const visiblePendingGrievanceItems =
        pendingGrievances?.visible && !isAdminListUser
            ? filterNavItems(
                  [
                      {
                          title: pendingGrievances.label,
                          href: pendingGrievances.href,
                          icon: ClipboardList,
                          permission: 'grievances.view',
                      },
                  ],
                  permissions,
              )
            : [];
    const visiblePrimaryNavItems = filterNavItems(
        primaryNavItems.filter(
            (item) =>
                item.title !== 'menu.user_management' || isPrivileged,
        ),
        permissions,
    );
    const visibleModulesNavItems = isPrivileged
        ? filterNavItems(modulesNavItems, permissions)
        : [];
    const visibleContactMessagesNavItems =
        isPrivileged && canViewGrievances
            ? filterNavItems(contactMessagesNavItems, permissions)
            : [];
    const visibleMasterNavItems = isPrivileged
        ? filterNavItems(masterNavItems, permissions)
        : [];
    const visibleSettingsNavItems = filterNavItems(
        settingsNavItems.map((group) => ({
            ...group,
            items: group.items?.filter(
                (item) =>
                    item.href === '/edit-profile' ||
                    (item.href === '/settings/translations'
                        ? canManageTranslations
                        : isSuperAdmin),
            ),
        })),
        permissions,
    );
    const visibleReportsNavItems =
        isPrivileged || permissions.includes('investigation_reports.view')
            ? filterNavItems(reportsNavItems, permissions)
            : [];
    const visibleLogsNavItems =
        isPrivileged && permissions.includes('audit_logs.view')
            ? filterNavItems(logsNavItems, permissions)
            : [];

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="app-sidebar-below-header md:hidden"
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
                <NavMain items={visiblePrimaryNavItems} />
                {visibleModulesNavItems.length > 0 && (
                    <NavMain items={visibleModulesNavItems} label="Modules" />
                )}
                {visibleGrievanceListItems.length > 0 && (
                    <NavMain items={visibleGrievanceListItems} />
                )}
                {visiblePendingGrievanceItems.length > 0 && (
                    <NavMain items={visiblePendingGrievanceItems} />
                )}
                {visibleContactMessagesNavItems.length > 0 && (
                    <NavMain
                        items={visibleContactMessagesNavItems}
                        label="menu.grievances_setup"
                    />
                )}
                {visibleMasterNavItems.length > 0 && (
                    <NavMain items={visibleMasterNavItems} label="Master" />
                )}
                {visibleSettingsNavItems.length > 0 && (
                    <NavMain
                        items={visibleSettingsNavItems}
                        label="Settings"
                    />
                )}
                {visibleReportsNavItems.length > 0 && (
                    <NavMain items={visibleReportsNavItems} label="Reports" />
                )}
                {visibleLogsNavItems.length > 0 && (
                    <NavMain items={visibleLogsNavItems} label="Logs" />
                )}
            </SidebarContent>
            {/*<SidebarFooter>*/}
            {/*    <NavUser />*/}
            {/*</SidebarFooter>*/}
        </Sidebar>
    );
}
