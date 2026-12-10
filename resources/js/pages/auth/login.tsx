import { Form, Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { route } from 'ziggy-js';

import {
    LanguageContext,
    translations,
    useI18n,
    LanguageToggle,
    getInitialLanguage,
    persist,
    SYSTEM_FULL_NAME_EN,
    useApplicationSettings,
} from '@modules/Frontend/pages/site-shared';
import type { Lang } from '@modules/Frontend/pages/site-shared';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

function LoginContent({ status, canResetPassword }: Props) {
    const { t } = useI18n();
    const settings = useApplicationSettings();
    const configuredProjectName = settings.project_name?.trim();
    const projectName =
        !configuredProjectName || configuredProjectName.toLowerCase() === 'grms'
            ? SYSTEM_FULL_NAME_EN
            : configuredProjectName;

    return (
        <>
            <Head title={t.auth.login.headTitle} />

            <div className="relative">
                <div className="absolute top-0 right-0">
                    <LanguageToggle />
                </div>

                <div className="flex flex-col items-center gap-2">
                    <div className="flex flex-col items-center gap-2 text-center">
                        <img
                            src={settings.logo_url ?? '/logo.png'}
                            alt={projectName}
                            className="h-19.5 w-26.5 rounded-lg bg-white p-1.5 object-contain"
                        />
                        <span className="max-w-full font-display text-center text-xl font-semibold tracking-tight text-foreground">
                            {projectName}
                        </span>
                    </div>
                </div>

                <div className="mt-4 space-y-1 text-center">
                    <h1 className="text-card-title font-semibold text-foreground">
                        {t.auth.login.title}
                    </h1>
                    <p className="text-card-description text-muted-foreground">
                        {t.auth.login.subtitle}
                    </p>
                </div>
            </div>

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="mt-6 flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="login">
                                    {t.auth.login.emailLabel}
                                </Label>
                                <Input
                                    id="login"
                                    type="text"
                                    name="login"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="username"
                                    placeholder={t.auth.login.emailLabel}
                                />
                                <InputError message={errors.login} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">
                                        {t.auth.login.passwordLabel}
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-sm"
                                            tabIndex={5}
                                        >
                                            {t.auth.login.forgotPassword}
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder={t.auth.login.passwordLabel}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                />
                                <Label htmlFor="remember">
                                    {t.auth.login.rememberMe}
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-4 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                {t.auth.login.submit}
                            </Button>
                        </div>

                        {/*<div className="text-center text-sm text-muted-foreground">*/}
                        {/*    {t.auth.login.noAccount}{' '}*/}
                        {/*    <TextLink href={register()} tabIndex={5}>*/}
                        {/*        {t.auth.login.signUp}*/}
                        {/*    </TextLink>*/}
                        {/*</div>*/}
                    </>
                )}
            </Form>

            {status && (
                <div
                    className="mt-4 text-center text-sm font-medium"
                    style={{ color: 'var(--success)' }}
                >
                    {status}
                </div>
            )}
        </>
    );
}

export default function Login(props: Props) {
    const page = usePage();
    const [lang, setLang] = useState<Lang>(() =>
        getInitialLanguage(page.props.locale),
    );

    const langValue = {
        lang,
        t: translations[lang],
        toggle: () => {
            const next: Lang = lang === 'en' ? 'st' : 'en';
            setLang(next);
            persist('locale', next);
            router.get(
                route('locale.update', { locale: next }),
                {},
                { preserveScroll: true, preserveState: true },
            );
        },
    };

    return (
        <LanguageContext.Provider value={langValue}>
            <LoginContent {...props} />
        </LanguageContext.Provider>
    );
}
