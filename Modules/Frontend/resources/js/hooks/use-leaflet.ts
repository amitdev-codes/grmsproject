import { useEffect, useState } from 'react';

const CSS_ID = 'leaflet-css';
const JS_ID = 'leaflet-js';
const CSS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const JS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

type LeafletWindow = Window & { L?: any };

export const getLeaflet = (): any =>
    typeof window === 'undefined' ? undefined : (window as LeafletWindow).L;

let loadPromise: Promise<void> | null = null;

function loadLeaflet(): Promise<void> {
    if (getLeaflet()) {
        return Promise.resolve();
    }

    if (loadPromise) {
        return loadPromise;
    }

    if (!document.getElementById(CSS_ID)) {
        const link = document.createElement('link');
        link.id = CSS_ID;
        link.rel = 'stylesheet';
        link.href = CSS_URL;
        document.head.appendChild(link);
    }

    loadPromise = new Promise<void>((resolve, reject) => {
        let script = document.getElementById(JS_ID) as HTMLScriptElement | null;

        if (!script) {
            script = document.createElement('script');
            script.id = JS_ID;
            script.src = JS_URL;
            document.body.appendChild(script);
        }

        script.addEventListener('load', () => resolve());
        script.addEventListener('error', () => {
            loadPromise = null; // allow a retry on next mount
            reject(new Error('Failed to load Leaflet'));
        });
    });

    return loadPromise;
}

export function useLeaflet() {
    const [isLoaded, setIsLoaded] = useState<boolean>(() =>
        Boolean(getLeaflet()),
    );
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        if (isLoaded) {
            return;
        }

        let cancelled = false;

        loadLeaflet()
            .then(() => !cancelled && setIsLoaded(true))
            .catch(() => !cancelled && setHasError(true));

        return () => {
            cancelled = true;
        };
    }, [isLoaded]);

    return { isLoaded, hasError };
}
