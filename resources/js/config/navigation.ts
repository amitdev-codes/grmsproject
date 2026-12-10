import {
    FileText,
    LayoutGrid,
    MessageSquareWarning,
    FolderKanban,
    TrendingUp,
    GitBranch,
    MessageSquareText,
    Mail,
    History,
    CheckCircle2,
    ScrollText,
    Settings,
    ShieldCheck,
    UserCog,
    Users,
    UsersRound,
    Globe,
    Database,
    MapPinned,
    Network,
    LayoutList,
    BriefcaseBusiness,
    Building2,
    Timer,
    ArrowUpRight,
    List,
    ClipboardCheck,
    Server,
    Languages,
    KeyRound,
} from 'lucide-react';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

export const primaryNavItems: NavItem[] = [
    {
        title: 'menu.dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'menu.user_management',
        href: '#',
        icon: UsersRound,
        permission: 'users.view',
        items: [
            {
                title: 'menu.permissions',
                href: '/permissions',
                icon: ShieldCheck,
                permission: 'permissions.view',
            },
            {
                title: 'menu.roles',
                href: '/roles',
                icon: UserCog,
                permission: 'roles.view',
            },
            {
                title: 'menu.users',
                href: '/users',
                icon: Users,
                permission: 'users.view',
            },
        ],
    },
];

export const modulesNavItems: NavItem[] = [
    {
        title: 'menu.grievances',
        href: '#',
        icon: MessageSquareWarning,
        permission: 'grievances.view',
        items: [
            {
                title: 'menu.grievance-categories',
                href: '/grievance-categories',
                icon: FolderKanban,
                permission: 'grievances.view',
            },
            {
                title: 'menu.grievance-channels',
                href: '/grievance-channels',
                icon: FolderKanban,
                permission: 'grievances.view',
            },
            {
                title: 'menu.grievance-escalations',
                href: '/grievance-escalations',
                icon: TrendingUp,
                permission: 'grievances.escalate',
            },
            {
                title: 'menu.grievance-workflow-steps',
                href: '/grievance-workflow-steps',
                icon: GitBranch,
                permission: 'grievance_workflow_steps.view',
            },
            {
                title: 'menu.grievance-messages',
                href: '/grievance-messages',
                icon: MessageSquareText,
                permission: 'grievances.view',
            },
            {
                title: 'menu.grievance-status-history',
                href: '/grievance-status-histories',
                icon: History,
                permission: 'grievances.view',
            },
            {
                title: 'menu.resolutions',
                href: '/resolutions',
                icon: CheckCircle2,
                permission: 'grievances.resolve',
            },
            {
                title: 'menu.grievance-guide',
                href: '/api/grievance-docs',
                icon: FileText,
                permission: 'grievances.view',
            },
        ],
    },
];

export const contactMessagesNavItems: NavItem[] = [
    {
        title: 'menu.contact_messages',
        href: '/contact-messages',
        icon: Mail,
        permission: 'contacts.view',
    },
];

export const masterNavItems: NavItem[] = [
    {
        title: 'menu.master',
        href: '#',
        icon: Database, // Best for Master Data
        permission: 'districts.view',
        items: [
            {
                title: 'menu.districts',
                href: '/districts',
                icon: MapPinned, // Good for District / Location
                permission: 'districts.view',
            },
            {
                title: 'menu.divisions',
                href: '/divisions',
                icon: Network, // Represents Divisions / Structure
                permission: 'divisions.view',
            },
            {
                title: 'menu.sections',
                href: '/sections',
                icon: LayoutList, // Clean for Sections / Lists
                permission: 'sections.view',
            },
            {
                title: 'menu.project_types',
                href: '/project-types',
                icon: FolderKanban,
                permission: 'projects.view',
            },
            {
                title: 'menu.service_providers',
                href: '/service-providers',
                icon: Building2,
                permission: 'projects.view',
            },
            {
                title: 'menu.projects',
                href: '/projects',
                icon: BriefcaseBusiness,
                permission: 'projects.view',
            },
            {
                title: 'menu.sla_policies',
                href: '/grievance-sla-policies',
                icon: Timer,
                permission: 'grievances.view',
            },
            {
                title: 'menu.escalation_rules',
                href: '/grievance-escalation-rules',
                icon: ArrowUpRight,
                permission: 'grievances.escalate',
            },
        ],
    },
];

export const settingsNavItems: NavItem[] = [
    {
        title: 'menu.settings',
        href: '#',
        icon: Settings,
        items: [
            {
                title: 'menu.profile_settings',
                href: '/edit-profile',
                icon: UserCog,
            },
            {
                title: 'menu.application_settings',
                href: '/settings/application',
                icon: Globe,
            },
            {
                title: 'menu.email_settings',
                href: '/settings/email',
                icon: Mail,
            },
            {
                title: 'menu.sms_settings',
                href: '/settings/sms',
                icon: MessageSquareText,
            },
            {
                title: 'menu.security_settings',
                href: '/settings/security',
                icon: ShieldCheck,
            },
            {
                title: 'menu.account_security',
                href: '/settings/account-security',
                icon: KeyRound,
            },
            {
                title: 'menu.optimize_app',
                href: '/settings/optimize',
                icon: Settings,
            },
            {
                title: 'menu.language-translations',
                href: '/settings/translations',
                icon: Languages,
            },
        ],
    },
];

export const reportsNavItems: NavItem[] = [
    {
        title: 'menu.reports',
        href: '#',
        icon: FileText,
        items: [
            {
                title: 'menu.report_summary',
                href: '/reports/summary',
                icon: FileText,
                permission: 'reports.view',
            },
            {
                title: 'menu.report_annex',
                href: '/reports/annex',
                icon: FileText,
                permission: 'reports.view',
            },
            {
                title: 'menu.report_detailed',
                href: '/reports/detailed',
                icon: FileText,
                permission: 'reports.view',
            },
            {
                title: 'menu.investigation_reports',
                href: '/investigation-reports',
                icon: FileText,
                permission: 'investigation_reports.view',
            },
        ],
    },
];

export const logsNavItems: NavItem[] = [
    {
        title: 'menu.logs',
        href: '#',
        icon: ScrollText,
        items: [
            {
                title: 'menu.activity_logs',
                href: '/logs/activity-logs',
                icon: List,
            },
            {
                title: 'menu.audit_logs',
                href: '/logs/audit-logs',
                icon: ClipboardCheck,
            },
            {
                title: 'menu.system_logs',
                href: '/logs/system-logs',
                icon: Server,
            },
        ],
        permission: 'audit_logs.view',
    },
];
