import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { AlertTriangle, Loader2, MapPin } from 'lucide-react';
import { useCallback } from 'react';
import { DANGER } from '@modules/Frontend/constants/grievance';
import { useGrievanceMeta } from '@modules/Frontend/context/grievance-meta';
import { useGeolocation } from '@modules/Frontend/hooks/use-geolocation';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import type {
    StepProps,
    SubmitFields,
} from '@modules/Frontend/types/grievance-form';
import { GisLocationPicker } from '../gis-location-picker';
import { RequiredMark } from './required-mark';

export function CategoryStep({
    form,
    setField,
    setFields,
}: StepProps & { setFields: (patch: Partial<SubmitFields>) => void }) {
    const gp = useGrievanceText();
    const { categories, districts } = useGrievanceMeta();
    const category = categories.find((c) => c.id === form.category_id) ?? null;
    const setCoords = useCallback(
        (latitude: string, longitude: string) =>
            setFields({ latitude, longitude }),
        [setFields],
    );
    const setCurrentLocation = useCallback(
        async (latitude: string, longitude: string) => {
            setCoords(latitude, longitude);

            const query = new URLSearchParams({ latitude, longitude });
            const response = await fetch(
                `/grievances/district-from-location?${query}`,
                { headers: { Accept: 'application/json' } },
            );

            if (!response.ok) {
                const result = (await response.json().catch(() => null)) as {
                    message?: string;
                } | null;

                throw new Error(
                    result?.message ??
                        'Coordinates were saved, but the district could not be identified. Please select it manually.',
                );
            }

            const result = (await response.json()) as {
                data?: { district_id?: number };
            };

            if (result.data?.district_id) {
                setField('district_id', result.data.district_id);
            }
        },
        [setCoords, setField],
    );
    const geo = useGeolocation(setCurrentLocation);

    return (
        <div className="space-y-6">
            <div>
                <Label className="mb-2 block text-sm font-semibold">
                    {gp.category}<RequiredMark />
                </Label>
                <Select
                    value={
                        form.category_id === null
                            ? ''
                            : String(form.category_id)
                    }
                    onValueChange={(v) =>
                        setField('category_id', v ? Number(v) : null)
                    }
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder={gp.selectAbout} />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>
                                <div className="flex w-full items-center justify-between gap-2">
                                    <span>
                                        {c.name}
                                        {c.name_st ? ` (${c.name_st})` : ''}
                                    </span>
                                    {c.is_sensitive && (
                                        <Badge
                                            variant="outline"
                                            className="ml-2 font-mono text-[10px]"
                                            style={{
                                                borderColor: DANGER,
                                                color: DANGER,
                                            }}
                                        >
                                            {gp.sensitive}
                                        </Badge>
                                    )}
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <p
                    className="mt-1.5 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {gp.manualCategoryHelp}
                </p>
                {category && (
                    <p
                        className="mt-1.5 text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {gp.selectedCategory}{' '}
                        <span className="font-medium">{category.name}</span>
                        {category.name_st && ` (${category.name_st})`}
                        {category.is_sensitive && ' — Sensitive case'}
                    </p>
                )}
            </div>

            <div
                className="space-y-4 rounded-md border p-4"
                style={{ borderColor: 'var(--border)' }}
            >
                <div className="flex items-center justify-between gap-3">
                    <Label className="flex items-center gap-1.5 text-sm font-semibold">
                        <MapPin
                            className="h-4 w-4"
                            style={{ color: 'var(--accent-dark)' }}
                        />
                        {gp.where}
                    </Label>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={geo.locate}
                        disabled={geo.locating}
                        className="shrink-0 gap-1.5 text-xs"
                    >
                        {geo.locating ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <MapPin
                                className="h-3.5 w-3.5"
                                style={{ color: 'var(--accent-dark)' }}
                            />
                        )}
                        {gp.currentLocation}
                    </Button>
                </div>
                <div>
                    <Label
                        className="mb-2 block text-xs font-medium"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {gp.district}<RequiredMark />
                    </Label>
                    <div className="flex flex-wrap gap-2">
                        {districts.map((d) => {
                            const selected = d.id === form.district_id;

                            return (
                                <button
                                    key={d.id}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() =>
                                        setField('district_id', d.id)
                                    }
                                    className="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors"
                                    style={{
                                        borderColor: selected
                                            ? 'var(--accent)'
                                            : 'var(--border)',
                                        background: selected
                                            ? 'var(--accent)'
                                            : 'var(--bg-raised)',
                                        color: selected
                                            ? '#FFFFFF'
                                            : 'var(--text-primary)',
                                    }}
                                >
                                    {d.name}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {geo.error && (
                    <Alert
                        style={{
                            borderColor: DANGER,
                            background: 'rgba(179,38,30,0.06)',
                        }}
                    >
                        <AlertTriangle
                            className="h-4 w-4"
                            style={{ color: DANGER }}
                        />
                        <AlertDescription
                            style={{ color: DANGER }}
                            className="text-xs"
                        >
                            {geo.error}
                        </AlertDescription>
                    </Alert>
                )}

                <div>
                    <Label className="mb-1.5 block text-xs font-medium">
                        {gp.locationManual}
                    </Label>
                    <Input
                        value={form.location_description}
                        onChange={(event) =>
                            setField('location_description', event.target.value)
                        }
                        placeholder={gp.locationExample}
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <Label className="mb-1 block text-xs text-muted-foreground">
                            {gp.latitude}
                        </Label>
                        <Input
                            value={form.latitude}
                            onChange={(event) =>
                                setField('latitude', event.target.value)
                            }
                            placeholder="-29.316700"
                            className="font-mono text-xs"
                        />
                    </div>
                    <div>
                        <Label className="mb-1 block text-xs text-muted-foreground">
                            {gp.longitude}
                        </Label>
                        <Input
                            value={form.longitude}
                            onChange={(event) =>
                                setField('longitude', event.target.value)
                            }
                            placeholder="27.483300"
                            className="font-mono text-xs"
                        />
                    </div>
                </div>

                <div className="pt-2">
                    <Label className="mb-2 block text-xs font-medium">
                        {gp.gisPicker}
                    </Label>
                    <GisLocationPicker
                        latitude={form.latitude}
                        longitude={form.longitude}
                        onLocationSelect={setCoords}
                    />
                </div>
            </div>
        </div>
    );
}
