import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    useCaptchaConfig,
    useTurnstile,
} from '@modules/Frontend/hooks/use-turnstile';

export function CaptchaWidget({
    onToken,
}: {
    onToken: (token: string) => void;
}) {
    const { provider, siteKey, question } = useCaptchaConfig();
    const isTurnstile = provider === 'cloudflare_turnstile';
    const containerRef = useTurnstile(isTurnstile, siteKey, onToken);

    if (isTurnstile) {
        return (
            <div
                ref={containerRef}
                aria-label="Cloudflare security verification"
            />
        );
    }

    return (
        <div className="flex items-center gap-3">
            <Label htmlFor="captcha-answer" className="text-sm">
                {question}
            </Label>
            <Input
                id="captcha-answer"
                inputMode="numeric"
                autoComplete="off"
                className="w-24"
                onChange={(e) => onToken(e.target.value)}
                aria-label="Security verification answer"
            />
        </div>
    );
}
