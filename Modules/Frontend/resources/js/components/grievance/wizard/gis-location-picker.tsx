import { Loader2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { getLeaflet, useLeaflet } from '@modules/Frontend/hooks/use-leaflet';

const DEFAULT_CENTER: [number, number] = [-29.61, 28.23];

const MARKER_HTML = `<div style="background-color: #B3261E; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2px solid #ffffff; box-shadow: 0 2px 5px rgba(0,0,0,0.4); margin-left: -12px; margin-top: -24px;"></div>`;

interface GisLocationPickerTranslations {
    mapLoadError: string;
    mapLoading: string;
    compactLocation: (latitude: string, longitude: string) => string;
    selectedLocation: (latitude: string, longitude: string) => string;
    clickToAdjust: string;
    selectLocation: string;
    noCoordinates: string;
}

export function GisLocationPicker({
    latitude,
    longitude,
    onLocationSelect,
    interactive = true,
    compact = false,
    translations,
}: {
    latitude: string;
    longitude: string;
    onLocationSelect: (lat: string, lng: string) => void;
    interactive?: boolean;
    compact?: boolean;
    translations?: GisLocationPickerTranslations;
}) {
    const { isLoaded, hasError } = useLeaflet();
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any>(null);
    const markerRef = useRef<any>(null);
    const labels = translations ?? {
        mapLoadError:
            'The map could not be loaded. You can still enter the coordinates manually.',
        mapLoading: 'Loading Interactive GIS Map...',
        compactLocation: (lat: string, lng: string) =>
            `Location: ${lat}, ${lng}`,
        selectedLocation: (lat: string, lng: string) =>
            `Selected Location: Lat ${lat}, Lng ${lng}`,
        clickToAdjust: 'Click map to adjust',
        selectLocation: 'Click anywhere on map to select location coordinates',
        noCoordinates: 'No map coordinates provided',
    };
    // Keep the latest callback without re-running the map effect on every render.
    const onSelectRef = useRef(onLocationSelect);

    useEffect(() => {
        onSelectRef.current = onLocationSelect;
    }, [onLocationSelect]);

    // Create the map once; destroy it on unmount.
    useEffect(() => {
        const L = getLeaflet();

        if (!isLoaded || !L || !containerRef.current || mapRef.current) {
            return;
        }

        const map = L.map(containerRef.current).setView(DEFAULT_CENTER, 8);

        if (!interactive) {
            map.dragging.disable();
            map.touchZoom.disable();
            map.doubleClickZoom.disable();
            map.scrollWheelZoom.disable();
            map.boxZoom.disable();
            map.keyboard.disable();
            map.zoomControl.remove();
        }

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(map);

        if (interactive) {
            map.on('click', (e: any) => {
                onSelectRef.current(
                    e.latlng.lat.toFixed(6),
                    e.latlng.lng.toFixed(6),
                );
            });
        }

        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
        };
    }, [interactive, isLoaded]);

    // Sync marker + view with the coordinates.
    useEffect(() => {
        const L = getLeaflet();
        const map = mapRef.current;

        if (!isLoaded || !L || !map) {
            return;
        }

        const hasCoords =
            Boolean(latitude && longitude) &&
            !isNaN(Number(latitude)) &&
            !isNaN(Number(longitude));

        if (!hasCoords) {
            if (markerRef.current) {
                map.removeLayer(markerRef.current);
                markerRef.current = null;
            }

            return;
        }

        const point: [number, number] = [Number(latitude), Number(longitude)];

        if (markerRef.current) {
            markerRef.current.setLatLng(point);
        } else {
            markerRef.current = L.marker(point, {
                icon: L.divIcon({
                    className: 'custom-leaflet-marker',
                    html: MARKER_HTML,
                    iconSize: [24, 24],
                    iconAnchor: [12, 24],
                }),
            }).addTo(map);
        }

        map.setView(point, Math.max(map.getZoom(), 13));
    }, [isLoaded, latitude, longitude]);

    return (
        <div
            className="relative z-0 overflow-hidden rounded-md border"
            style={{ borderColor: 'var(--border)' }}
        >
            <div
                ref={containerRef}
                className={`${compact ? 'h-36' : 'h-64'} w-full bg-slate-100 dark:bg-slate-800`}
            />
            {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 text-xs text-muted-foreground">
                    {hasError ? (
                        labels.mapLoadError
                    ) : (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{' '}
                            {labels.mapLoading}
                        </>
                    )}
                </div>
            )}
            <div className="border-t border-border bg-background/90 p-2 text-center text-[11px] text-muted-foreground">
                {latitude && longitude
                    ? compact
                        ? labels.compactLocation(latitude, longitude)
                        : labels.selectedLocation(latitude, longitude) +
                          (interactive ? ` (${labels.clickToAdjust})` : '')
                    : interactive
                      ? labels.selectLocation
                      : labels.noCoordinates}
            </div>
        </div>
    );
}
