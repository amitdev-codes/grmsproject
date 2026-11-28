import { useCallback, useState } from 'react';

export function useGeolocation(
    onFound: (lat: string, lng: string) => void | Promise<void>,
) {
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const locate = useCallback(() => {
        if (!('geolocation' in navigator)) {
            setError('Geolocation is not supported by your browser.');

            return;
        }

        setLocating(true);
        setError(null);

        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                try {
                    await onFound(
                        pos.coords.latitude.toFixed(6),
                        pos.coords.longitude.toFixed(6),
                    );
                } catch (error) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'Coordinates were saved, but the district could not be identified. Please select it manually.',
                    );
                } finally {
                    setLocating(false);
                }
            },
            (err) => {
                setError(
                    err.code === err.PERMISSION_DENIED
                        ? 'Location permission denied. Please allow location access.'
                        : err.code === err.TIMEOUT
                          ? 'Location request timed out.'
                          : 'Unable to retrieve location.',
                );
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
        );
    }, [onFound]);

    return { locating, error, locate };
}
