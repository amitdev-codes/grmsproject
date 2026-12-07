import { useEffect, useRef, useState } from 'react';
import { fetchCaptchaConfig } from '@modules/Frontend/lib/grievance/api';

const SCRIPT_SRC =
    'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SCRIPT_SELECTOR =
    'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]';

interface CaptchaState {
    provider: 'local' | 'cloudflare_turnstile';
    siteKey: string;
    question: string;
}

/** Loads which captcha the backend wants (local math question or Turnstile). */
export function useCaptchaConfig(): CaptchaState {
    const [state, setState] = useState<CaptchaState>({
        provider: 'local',
        siteKey: '',
        question: 'Loading verification...',
    });

    useEffect(() => {
        let cancelled = false;

        fetchCaptchaConfig()
            .then((data) => {
                if (cancelled) {
                    return;
                }

                if (data.provider === 'cloudflare_turnstile' && data.site_key) {
                    setState({
                        provider: 'cloudflare_turnstile',
                        siteKey: data.site_key,
                        question: '',
                    });
                } else {
                    setState({
                        provider: 'local',
                        siteKey: '',
                        question:
                            data.question ?? 'Unable to load verification',
                    });
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setState((s) => ({
                        ...s,
                        question: 'Unable to load verification',
                    }));
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return state;
}

/**
 * Renders a Turnstile widget into the returned ref's element.
 * `onToken` is kept in a ref so a new callback identity doesn't re-render the widget.
 */
export function useTurnstile(
    enabled: boolean,
    siteKey: string,
    onToken: (token: string) => void,
) {
    const containerRef = useRef<HTMLDivElement>(null);
    const onTokenRef = useRef(onToken);

    useEffect(() => {
        onTokenRef.current = onToken;
    }, [onToken]);

    useEffect(() => {
        const container = containerRef.current;

        if (!enabled || !siteKey || !container) {
            return;
        }

        let widgetId: string | undefined;
        let cancelled = false;
        let script: HTMLScriptElement | null = null;

        const render = () => {
            if (cancelled || widgetId || !window.turnstile) {
                return;
            }

            widgetId = window.turnstile.render(container, {
                sitekey: siteKey,
                callback: (token) => onTokenRef.current(token),
                'expired-callback': () => onTokenRef.current(''),
                'error-callback': () => onTokenRef.current(''),
            });
        };

        if (window.turnstile) {
            render();
        } else {
            script = document.querySelector<HTMLScriptElement>(SCRIPT_SELECTOR);

            if (!script) {
                script = document.createElement('script');
                script.src = SCRIPT_SRC;
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }

            script.addEventListener('load', render);
        }

        return () => {
            cancelled = true;
            script?.removeEventListener('load', render);

            if (widgetId) {
                window.turnstile?.remove(widgetId);
            }
        };
    }, [enabled, siteKey]);

    return containerRef;
}
