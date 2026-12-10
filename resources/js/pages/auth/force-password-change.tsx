import { Head, useForm } from '@inertiajs/react';
import { route } from 'ziggy-js';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

interface Props {
    passwordRules: string;
}

export default function ForcePasswordChange({ passwordRules }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (event: React.SyntheticEvent) => {
        event.preventDefault();
        put(route('user-password.update'), {
            onSuccess: () => {
                setData({
                    current_password: '',
                    password: '',
                    password_confirmation: '',
                });
            },
        });
    };

    return (
        <>
            <Head title="Change your password" />
            <form onSubmit={submit} className="grid gap-6">
                <p className="text-sm text-muted-foreground">
                    Your password must be updated before you can continue.
                </p>

                <div className="grid gap-2">
                    <Label htmlFor="current_password">Current password</Label>
                    <PasswordInput
                        id="current_password"
                        autoComplete="current-password"
                        value={data.current_password}
                        onChange={(event) =>
                            setData('current_password', event.target.value)
                        }
                        autoFocus
                    />
                    <InputError message={errors.current_password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password">New password</Label>
                    <PasswordInput
                        id="password"
                        autoComplete="new-password"
                        passwordrules={passwordRules}
                        value={data.password}
                        onChange={(event) =>
                            setData('password', event.target.value)
                        }
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">
                        Confirm new password
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                        value={data.password_confirmation}
                        onChange={(event) =>
                            setData('password_confirmation', event.target.value)
                        }
                    />
                    <InputError message={errors.password_confirmation} />
                </div>

                <Button type="submit" disabled={processing} className="w-full">
                    {processing && <Spinner />}
                    Update password
                </Button>
            </form>
        </>
    );
}

ForcePasswordChange.layout = {
    title: 'Change your password',
    description: 'Set a new password to continue to your account.',
};
