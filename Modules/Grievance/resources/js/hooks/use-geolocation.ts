// hooks/use-geolocation.ts
import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';

export function useGeolocation(onCapture: (lat: string, lng: string) => void) {
    const { t } = useTranslation();
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const capture = () => {
        if (!('geolocation' in navigator)) {
            setError(t('Geolocation is not supported by your browser.'));
            return;
        }

        setLocating(true);
        setError(null);

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                onCapture(
                    pos.coords.latitude.toFixed(6),
                    pos.coords.longitude.toFixed(6),
                );
                setLocating(false);
            },
            (err) => {
                setError(
                    err.code === err.PERMISSION_DENIED
                        ? t(
                              'Location permission denied. Please enable it in your browser settings.',
                          )
                        : err.code === err.TIMEOUT
                          ? t('Location request timed out. Please try again.')
                          : t('Unable to retrieve location. Please try again.'),
                );
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
        );
    };

    return { locating, error, capture };
}
