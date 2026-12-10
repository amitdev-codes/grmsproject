import { Link, router, useForm } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { NumberField } from '@/components/form-fields';
import { FormLayout } from '@/components/form-layout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useTranslation } from '@/hooks/use-translation';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface Settings {
    force_password_change_on_first_login: boolean;
    password_expiry_days: number;
    login_throttle_limit_per_minute: number;
    failed_login_attempt_limit: number;
}

interface LockedUser {
    id: number;
    name: string;
    email: string;
    username: string | null;
    failed_login_attempts: number;
    locked_at: string;
}

interface PaginatedUsers {
    data: LockedUser[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface Props {
    settings: Settings;
    lockedUsers: PaginatedUsers;
}

interface FormValues {
    force_password_change_on_first_login: boolean;
    password_expiry_days: string;
    login_throttle_limit_per_minute: string;
    failed_login_attempt_limit: string;
}

export default function AuthenticationSecuritySettings({
    settings,
    lockedUsers,
}: Props) {
    const { t } = useTranslation();
    const { data, setData, put, processing, errors } = useForm<FormValues>({
        force_password_change_on_first_login:
            settings.force_password_change_on_first_login,
        password_expiry_days: String(settings.password_expiry_days),
        login_throttle_limit_per_minute: String(
            settings.login_throttle_limit_per_minute,
        ),
        failed_login_attempt_limit: String(settings.failed_login_attempt_limit),
    });

    const submit = (event: React.SyntheticEvent) => {
        event.preventDefault();
        put(route('settings.account-security.update'), {
            preserveScroll: true,
        });
    };

    return (
        <FormLayout
            title={t('Account security')}
            description={t(
                'Manage password rotation, login throttling, and locked accounts.',
            )}
            breadcrumbs={[
                { label: t('menu.settings') },
                { label: t('menu.account_security') },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel={t('Save security settings')}
            contentClassName="grid-cols-1 sm:grid-cols-2"
        >
            <div className="flex items-center justify-between gap-4 rounded-lg border p-4 sm:col-span-2">
                <div className="space-y-1">
                    <Label htmlFor="force_password_change_on_first_login">
                        {t('Require password change on first login')}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'Applies to new accounts and existing users marked for a password change. Super Admin accounts are exempt.',
                        )}
                    </p>
                </div>
                <Switch
                    id="force_password_change_on_first_login"
                    checked={data.force_password_change_on_first_login}
                    onCheckedChange={(checked) =>
                        setData('force_password_change_on_first_login', checked)
                    }
                />
            </div>

            <NumberField
                id="password_expiry_days"
                label={t('Password expiry (days)')}
                required
                min={1}
                max={3650}
                value={data.password_expiry_days}
                onChange={(value) => setData('password_expiry_days', value)}
                error={errors.password_expiry_days}
            />
            <NumberField
                id="login_throttle_limit_per_minute"
                label={t('Login attempts per minute')}
                required
                min={1}
                max={120}
                value={data.login_throttle_limit_per_minute}
                onChange={(value) =>
                    setData('login_throttle_limit_per_minute', value)
                }
                error={errors.login_throttle_limit_per_minute}
            />
            <NumberField
                id="failed_login_attempt_limit"
                label={t('Failed attempts before account lock')}
                required
                min={1}
                max={20}
                value={data.failed_login_attempt_limit}
                onChange={(value) =>
                    setData('failed_login_attempt_limit', value)
                }
                error={errors.failed_login_attempt_limit}
            />

            <section className="space-y-4 rounded-lg border p-4 sm:col-span-2">
                <div>
                    <h2 className="font-semibold">{t('Locked accounts')}</h2>
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'Locked users cannot sign in until a Super Admin unlocks the account.',
                        )}
                    </p>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t('User')}</TableHead>
                            <TableHead>{t('Failed attempts')}</TableHead>
                            <TableHead>{t('Locked at')}</TableHead>
                            <TableHead className="text-right">
                                {t('Action')}
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {lockedUsers.data.length > 0 ? (
                            lockedUsers.data.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="font-medium">
                                            {user.name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {user.email}
                                            {user.username
                                                ? ` · ${user.username}`
                                                : ''}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {user.failed_login_attempts}
                                    </TableCell>
                                    <TableCell>{user.locked_at}</TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                router.post(
                                                    route(
                                                        'settings.account-security.unlock',
                                                        user.id,
                                                    ),
                                                    {},
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            {t('Unlock')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="py-8 text-center text-muted-foreground"
                                >
                                    {t('No locked accounts.')}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                {(lockedUsers.prev_page_url || lockedUsers.next_page_url) && (
                    <div className="flex justify-end gap-2">
                        {lockedUsers.prev_page_url && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={lockedUsers.prev_page_url}>
                                    {t('Previous')}
                                </Link>
                            </Button>
                        )}
                        {lockedUsers.next_page_url && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={lockedUsers.next_page_url}>
                                    {t('Next')}
                                </Link>
                            </Button>
                        )}
                    </div>
                )}
            </section>
        </FormLayout>
    );
}
