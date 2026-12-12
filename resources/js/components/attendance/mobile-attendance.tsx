import { Link, useForm } from '@inertiajs/react';
import {
    CalendarCheck,
    Check,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileText,
    LoaderCircle,
    LogOut,
    Map,
    MapPin,
    RefreshCw,
    TriangleAlert,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
    absence,
    checkIn,
    checkOut,
    show as showUrl,
} from '@/actions/App/Http/Controllers/AttendanceController';
import { ApprovalStatus } from '@/components/approval-status';
import { EMOTION_INFO, PhotoCapture } from '@/components/photo-capture';
import type { EmotionKey } from '@/components/photo-capture';
import { Pagination } from '@/components/ui/pagination';
import { attendanceLabel, attendanceStyle } from '@/lib/attendance';
import {
    getAttendanceStatus,
    haversineMeters,
    requestCurrentLocation,
} from '@/lib/attendance-helpers';
import type {
    AttendanceIndustry,
    AttendanceRecord,
} from '@/lib/attendance-helpers';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

type Tab = 'today' | 'history';

function EmotionPill({ emotion }: { emotion: EmotionKey }) {
    const info = EMOTION_INFO[emotion];

    return (
        <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
            <span aria-hidden>{info.emoji}</span>
            <span>{info.label}</span>
        </span>
    );
}

function formatDistance(meters: number): string {
    if (meters >= 1000) {
        return `${(meters / 1000).toFixed(1)} km`;
    }

    return `${meters}m`;
}

function computeGeoState({
    latitude,
    longitude,
    industry,
    mode,
}: {
    latitude: string;
    longitude: string;
    industry: AttendanceIndustry | null;
    mode: 'wfo' | 'wfa';
}) {
    const hasLocation = latitude !== '' && longitude !== '';
    const distanceM =
        hasLocation &&
        industry?.latitude !== null &&
        industry?.latitude !== undefined &&
        industry?.longitude !== null &&
        industry?.longitude !== undefined
            ? haversineMeters(
                  industry.latitude,
                  industry.longitude,
                  Number(latitude),
                  Number(longitude),
              )
            : null;
    const withinRadius =
        distanceM !== null && industry ? distanceM <= industry.radius : null;
    const outOfRadiusWfo = mode === 'wfo' && withinRadius === false;

    return { hasLocation, distanceM, withinRadius, outOfRadiusWfo };
}

function GpsStatusCard({
    latitude,
    longitude,
    gpsAccuracy,
    loading,
    error,
    industry,
    mode,
    allowWfa = true,
    onRefresh,
}: {
    latitude: string;
    longitude: string;
    gpsAccuracy: string;
    loading: boolean;
    error: string | null;
    industry: AttendanceIndustry | null;
    mode: 'wfo' | 'wfa';
    allowWfa?: boolean;
    onRefresh: () => void;
}) {
    const { hasLocation, distanceM, outOfRadiusWfo } = computeGeoState({
        latitude,
        longitude,
        industry,
        mode,
    });
    const isWarn = Boolean(error) || outOfRadiusWfo;

    return (
        <div
            className={cn(
                'rounded-2xl border p-3 transition-colors',
                isWarn
                    ? 'border-amber-300 bg-amber-50'
                    : hasLocation
                      ? 'border-emerald-300 bg-emerald-50/80'
                      : 'border-line bg-surface',
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span
                        className={cn(
                            'grid size-8 shrink-0 place-items-center rounded-xl',
                            isWarn
                                ? 'bg-amber-100 text-amber-700'
                                : hasLocation
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-primary-soft text-primary',
                        )}
                    >
                        {loading ? (
                            <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                            <MapPin className="size-4" />
                        )}
                    </span>
                    <div className="min-w-0">
                        <p
                            className={cn(
                                'text-xs font-bold',
                                isWarn
                                    ? 'text-amber-950'
                                    : hasLocation
                                      ? 'text-emerald-950'
                                      : 'text-ink',
                            )}
                        >
                            {loading
                                ? 'Mencari lokasi GPS…'
                                : hasLocation
                                  ? mode === 'wfa'
                                      ? 'Mode WFA aktif (tanpa batas radius)'
                                      : outOfRadiusWfo
                                        ? `Di luar radius (${formatDistance(distanceM!)} / maks ${industry?.radius}m)`
                                        : distanceM !== null
                                          ? `Dalam radius (${formatDistance(distanceM)} / maks ${industry?.radius}m)`
                                          : 'Lokasi GPS terekam'
                                  : 'Lokasi belum terekam'}
                        </p>
                        <p
                            className={cn(
                                'truncate text-[11px]',
                                isWarn
                                    ? 'text-amber-800'
                                    : hasLocation
                                      ? 'text-emerald-700'
                                      : 'text-muted',
                            )}
                        >
                            {error
                                ? error
                                : hasLocation
                                  ? `${Number(latitude).toFixed(5)}, ${Number(longitude).toFixed(5)}${gpsAccuracy ? ` · ±${Math.round(Number(gpsAccuracy))}m` : ''}`
                                  : 'Aktifkan GPS untuk melanjutkan absen'}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={loading}
                    className={cn(
                        'inline-flex shrink-0 items-center gap-1 rounded-xl border bg-white px-2.5 py-1.5 text-xs font-semibold shadow-2xs transition-colors disabled:opacity-50',
                        isWarn
                            ? 'border-amber-300 text-amber-900 hover:bg-amber-100/60'
                            : 'border-line text-ink hover:bg-canvas',
                    )}
                >
                    <RefreshCw
                        className={cn('size-3.5', loading && 'animate-spin')}
                    />
                    {hasLocation ? 'Ulang' : 'Ambil'}
                </button>
            </div>
            {outOfRadiusWfo && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-amber-900">
                    <TriangleAlert className="size-3.5 shrink-0 text-amber-700" />
                    {allowWfa
                        ? 'Mendekat ke area industri atau pilih mode WFA.'
                        : 'Mendekat ke area industri untuk absen pulang.'}
                </p>
            )}
        </div>
    );
}

export function MobileAttendance({
    today,
    history,
    todayLabel,
    industry,
}: {
    today: AttendanceRecord | null;
    history: Paginated<AttendanceRecord>;
    todayLabel: string;
    industry: AttendanceIndustry | null;
}) {
    const [tab, setTab] = useState<Tab>('today');
    const isPresent =
        today !== null &&
        ['hadir', 'masuk'].includes((today.status ?? '').toLowerCase());
    const hasJam = Boolean(industry?.jam_masuk && industry?.jam_pulang);

    return (
        <div className="space-y-3.5 lg:hidden">
            {/* Sub-header ringkas industri & tanggal + Tab Switcher */}
            <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <p className="text-xs leading-relaxed text-muted">
                        {industry?.name ?? 'Belum ada penempatan'} ·{' '}
                        {todayLabel}
                    </p>
                    {hasJam && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                            <Clock className="size-3" />
                            {industry?.jam_masuk}–{industry?.jam_pulang}
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-1 rounded-2xl border border-line/70 bg-surface/60 p-1">
                    <button
                        type="button"
                        onClick={() => setTab('today')}
                        className={cn(
                            'rounded-xl py-2 text-xs font-semibold transition-all',
                            tab === 'today'
                                ? 'bg-surface text-primary shadow-xs'
                                : 'text-muted hover:text-ink',
                        )}
                    >
                        Hari Ini
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('history')}
                        className={cn(
                            'rounded-xl py-2 text-xs font-semibold transition-all',
                            tab === 'history'
                                ? 'bg-surface text-primary shadow-xs'
                                : 'text-muted hover:text-ink',
                        )}
                    >
                        Riwayat ({history.total})
                    </button>
                </div>
            </div>

            {tab === 'today' ? (
                today === null ? (
                    <MobileCheckIn industry={industry} />
                ) : isPresent ? (
                    <MobilePresentState today={today} industry={industry} />
                ) : (
                    <MobileAbsenceState today={today} />
                )
            ) : (
                <MobileHistoryList history={history} />
            )}
        </div>
    );
}

function MobileCheckIn({ industry }: { industry: AttendanceIndustry | null }) {
    const [geoLoading, setGeoLoading] = useState(true);
    const [geoError, setGeoError] = useState<string | null>(null);
    const [absenceOpen, setAbsenceOpen] = useState(false);

    const form = useForm<{
        image: File | null;
        latitude: string;
        longitude: string;
        gps_accuracy: string;
        mode: 'wfo' | 'wfa';
        description: string;
        emotion: string;
    }>({
        image: null,
        latitude: '',
        longitude: '',
        gps_accuracy: '',
        mode: 'wfo',
        description: '',
        emotion: '',
    });

    function fetchLocation() {
        setGeoLoading(true);
        setGeoError(null);
        requestCurrentLocation(
            (coords) => {
                form.setData((prev) => ({ ...prev, ...coords }));
                setGeoLoading(false);
            },
            (msg) => {
                setGeoError(msg);
                setGeoLoading(false);
            },
        );
    }

    useEffect(() => {
        let active = true;
        requestCurrentLocation(
            (coords) => {
                if (!active) {
                    return;
                }

                form.setData((prev) => ({ ...prev, ...coords }));
                setGeoLoading(false);
            },
            (msg) => {
                if (!active) {
                    return;
                }

                setGeoError(msg);
                setGeoLoading(false);
            },
        );

        return () => {
            active = false;
        };
    }, []);

    const { hasLocation, distanceM, outOfRadiusWfo } = computeGeoState({
        latitude: form.data.latitude,
        longitude: form.data.longitude,
        industry,
        mode: form.data.mode,
    });
    const hasPhoto = form.data.image !== null;

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post(checkIn.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <form onSubmit={submit} className="space-y-2.5 pb-28">
            {/* 1. Kamera Selfie ringkas agar radius langsung terlihat tanpa scroll */}
            <section className="space-y-2.5 rounded-3xl bg-surface p-3.5 shadow-xs">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-ink">
                        Foto Selfie Masuk
                    </p>
                    <span
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                            hasPhoto
                                ? 'bg-positive/15 text-positive'
                                : 'bg-primary-soft text-primary',
                        )}
                    >
                        <span
                            className={cn(
                                'size-1.5 rounded-full',
                                hasPhoto ? 'bg-positive' : 'bg-primary',
                            )}
                        />
                        {hasPhoto ? 'Foto siap' : 'Wajib foto'}
                    </span>
                </div>
                <PhotoCapture
                    compact
                    onCapture={(file, emotion) => {
                        form.setData('image', file);
                        form.setData('emotion', emotion ?? '');
                    }}
                    disabled={form.processing}
                />
                {form.errors.image && (
                    <p className="text-xs font-medium text-red-500">
                        {form.errors.image}
                    </p>
                )}
            </section>

            {/* 2. Gabungan Toggle Mode WFO/WFA + Kartu Status GPS */}
            <section className="space-y-2.5 rounded-3xl bg-surface p-3.5 shadow-xs">
                <div className="grid grid-cols-2 gap-1 rounded-2xl bg-canvas p-1">
                    <button
                        type="button"
                        onClick={() => form.setData('mode', 'wfo')}
                        className={cn(
                            'inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all',
                            form.data.mode === 'wfo'
                                ? 'bg-surface text-primary shadow-xs'
                                : 'text-muted',
                        )}
                    >
                        <Check className="size-3.5" />
                        WFO · Di Lokasi
                    </button>
                    <button
                        type="button"
                        onClick={() => form.setData('mode', 'wfa')}
                        className={cn(
                            'inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all',
                            form.data.mode === 'wfa'
                                ? 'bg-surface text-primary shadow-xs'
                                : 'text-muted',
                        )}
                    >
                        <Map className="size-3.5" />
                        WFA · Luar Lokasi
                    </button>
                </div>

                <GpsStatusCard
                    latitude={form.data.latitude}
                    longitude={form.data.longitude}
                    gpsAccuracy={form.data.gps_accuracy}
                    loading={geoLoading}
                    error={
                        geoError ??
                        form.errors.latitude ??
                        form.errors.longitude ??
                        null
                    }
                    industry={industry}
                    mode={form.data.mode}
                    onRefresh={fetchLocation}
                />
            </section>

            {/* Sticky Bottom Thumb-Zone Action Bar */}
            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.12)] backdrop-blur-md lg:hidden">
                <div className="mx-auto max-w-md space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted">
                        <span className="truncate">
                            Foto {hasPhoto ? '✓' : '○'} ·{' '}
                            {geoLoading ? (
                                'GPS…'
                            ) : !hasLocation ? (
                                'GPS ○'
                            ) : form.data.mode === 'wfa' ? (
                                <span className="font-semibold text-primary">
                                    WFA ✓
                                </span>
                            ) : outOfRadiusWfo ? (
                                <span className="font-semibold text-amber-700">
                                    Luar radius ({formatDistance(distanceM!)}) ⚠
                                </span>
                            ) : (
                                <span className="font-semibold text-emerald-700">
                                    Radius ✓
                                    {distanceM !== null
                                        ? ` (${formatDistance(distanceM)})`
                                        : ''}
                                </span>
                            )}
                        </span>
                        <button
                            type="button"
                            onClick={() => setAbsenceOpen(true)}
                            className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary"
                        >
                            <FileText className="size-3.5" />
                            Izin / Sakit
                        </button>
                    </div>
                    <button
                        type="submit"
                        disabled={form.processing || !hasPhoto || !hasLocation}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-bold text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] disabled:opacity-50"
                    >
                        {form.processing ? (
                            <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                            <Clock className="size-4" />
                        )}
                        Absen Masuk
                    </button>
                </div>
            </div>

            <MobileAbsenceSheet
                open={absenceOpen}
                onClose={() => setAbsenceOpen(false)}
            />
        </form>
    );
}

function MobilePresentState({
    today,
    industry,
}: {
    today: AttendanceRecord;
    industry: AttendanceIndustry | null;
}) {
    const done = today.departureTime !== null;

    if (!done) {
        return (
            <div className="space-y-2.5 pb-28">
                {/* Strip ringkas status masuk agar kamera & radius langsung terlihat tanpa scroll */}
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface p-3 shadow-xs">
                    <div className="flex min-w-0 items-center gap-2.5">
                        {today.image ? (
                            <img
                                src={today.image}
                                alt="Foto masuk"
                                className="size-10 shrink-0 rounded-xl border border-line object-cover"
                            />
                        ) : (
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-positive/15 text-positive">
                                <CheckCircle2 className="size-5" />
                            </span>
                        )}
                        <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-ink">
                                Sudah absen masuk · {today.arrivalTime}
                            </p>
                            <p className="truncate text-[11px] text-muted">
                                {today.mode === 'wfa' ? 'Mode WFA' : 'Mode WFO'}
                                {today.emotion
                                    ? ` · ${EMOTION_INFO[today.emotion].emoji} ${EMOTION_INFO[today.emotion].label}`
                                    : ''}
                            </p>
                        </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-positive/15 px-2.5 py-0.5 text-[11px] font-semibold text-positive">
                        Masuk ✓
                    </span>
                </div>

                <MobileCheckOut
                    industry={industry}
                    mode={today.mode === 'wfa' ? 'wfa' : 'wfo'}
                />
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-3xl bg-positive/10 p-4">
                <CheckCircle2 className="size-6 shrink-0 text-positive" />
                <div>
                    <p className="text-sm font-bold text-ink">
                        Absen hari ini selesai
                    </p>
                    <p className="text-xs text-muted">
                        Masuk {today.arrivalTime} · Pulang {today.departureTime}
                    </p>
                </div>
            </div>

            {today.mode === 'wfa' && today.approval && (
                <div className="space-y-2 rounded-3xl bg-surface p-4">
                    <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
                        Status Mode WFA
                    </p>
                    <ApprovalStatus approval={today.approval} canAct={false} />
                </div>
            )}

            {today.image && (
                <div className="grid grid-cols-2 gap-3 rounded-3xl bg-surface p-4">
                    <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
                            Foto Masuk
                        </p>
                        <div className="relative">
                            <img
                                src={today.image}
                                alt="Foto absen masuk"
                                className="aspect-4/3 w-full rounded-2xl border border-line object-cover"
                            />
                            {today.emotion && (
                                <EmotionPill emotion={today.emotion} />
                            )}
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
                            Foto Pulang
                        </p>
                        {today.departureImage ? (
                            <div className="relative">
                                <img
                                    src={today.departureImage}
                                    alt="Foto absen pulang"
                                    className="aspect-4/3 w-full rounded-2xl border border-line object-cover"
                                />
                                {today.departureEmotion && (
                                    <EmotionPill
                                        emotion={today.departureEmotion}
                                    />
                                )}
                            </div>
                        ) : (
                            <div className="flex aspect-4/3 w-full flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-line text-muted">
                                <LogOut className="size-4" />
                                <p className="text-[11px] font-medium">
                                    Belum pulang
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function MobileCheckOut({
    industry,
    mode,
}: {
    industry: AttendanceIndustry | null;
    mode: 'wfo' | 'wfa';
}) {
    const [geoLoading, setGeoLoading] = useState(true);
    const [geoError, setGeoError] = useState<string | null>(null);

    const form = useForm<{
        image: File | null;
        emotion: string;
        latitude: string;
        longitude: string;
        gps_accuracy: string;
    }>({
        image: null,
        emotion: '',
        latitude: '',
        longitude: '',
        gps_accuracy: '',
    });

    function fetchLocation() {
        setGeoLoading(true);
        setGeoError(null);
        requestCurrentLocation(
            (coords) => {
                form.setData((prev) => ({ ...prev, ...coords }));
                setGeoLoading(false);
            },
            (msg) => {
                setGeoError(msg);
                setGeoLoading(false);
            },
        );
    }

    useEffect(() => {
        let active = true;
        requestCurrentLocation(
            (coords) => {
                if (!active) {
                    return;
                }

                form.setData((prev) => ({ ...prev, ...coords }));
                setGeoLoading(false);
            },
            (msg) => {
                if (!active) {
                    return;
                }

                setGeoError(msg);
                setGeoLoading(false);
            },
        );

        return () => {
            active = false;
        };
    }, []);

    const { hasLocation, distanceM, outOfRadiusWfo } = computeGeoState({
        latitude: form.data.latitude,
        longitude: form.data.longitude,
        industry,
        mode,
    });
    const hasPhoto = form.data.image !== null;

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post(checkOut.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <form onSubmit={submit} className="space-y-2.5">
            <section className="space-y-2.5 rounded-3xl bg-surface p-3.5 shadow-xs">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-ink">
                        Foto Selfie Pulang
                    </p>
                    <span
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                            hasPhoto
                                ? 'bg-positive/15 text-positive'
                                : 'bg-primary-soft text-primary',
                        )}
                    >
                        <span
                            className={cn(
                                'size-1.5 rounded-full',
                                hasPhoto ? 'bg-positive' : 'bg-primary',
                            )}
                        />
                        {hasPhoto ? 'Foto siap' : 'Wajib foto'}
                    </span>
                </div>
                <PhotoCapture
                    compact
                    onCapture={(file, emotion) => {
                        form.setData('image', file);
                        form.setData('emotion', emotion ?? '');
                    }}
                    disabled={form.processing}
                />
                {form.errors.image && (
                    <p className="text-xs font-medium text-red-500">
                        {form.errors.image}
                    </p>
                )}
            </section>

            <section className="rounded-3xl bg-surface p-3.5 shadow-xs">
                <GpsStatusCard
                    latitude={form.data.latitude}
                    longitude={form.data.longitude}
                    gpsAccuracy={form.data.gps_accuracy}
                    loading={geoLoading}
                    error={
                        geoError ??
                        form.errors.latitude ??
                        form.errors.longitude ??
                        null
                    }
                    industry={industry}
                    mode={mode}
                    allowWfa={false}
                    onRefresh={fetchLocation}
                />
            </section>

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.12)] backdrop-blur-md lg:hidden">
                <div className="mx-auto max-w-md space-y-2">
                    <p className="truncate text-[11px] font-medium text-muted">
                        Foto {hasPhoto ? '✓' : '○'} ·{' '}
                        {geoLoading ? (
                            'GPS…'
                        ) : !hasLocation ? (
                            'GPS ○'
                        ) : mode === 'wfa' ? (
                            <span className="font-semibold text-primary">
                                WFA ✓
                            </span>
                        ) : outOfRadiusWfo ? (
                            <span className="font-semibold text-amber-700">
                                Luar radius ({formatDistance(distanceM!)}) ⚠
                            </span>
                        ) : (
                            <span className="font-semibold text-emerald-700">
                                Radius ✓
                                {distanceM !== null
                                    ? ` (${formatDistance(distanceM)})`
                                    : ''}
                            </span>
                        )}
                    </p>
                    <button
                        type="submit"
                        disabled={form.processing || !hasPhoto || !hasLocation}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-bold text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] disabled:opacity-50"
                    >
                        {form.processing ? (
                            <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                            <LogOut className="size-4" />
                        )}
                        Absen Pulang
                    </button>
                </div>
            </div>
        </form>
    );
}

function MobileAbsenceState({ today }: { today: AttendanceRecord }) {
    return (
        <section className="space-y-3 rounded-3xl bg-surface p-5">
            <span
                className={cn(
                    'inline-flex rounded-full px-3 py-1 text-xs font-semibold',
                    attendanceStyle(today.status),
                )}
            >
                {attendanceLabel(today.status)}
            </span>
            {today.absenceReason && (
                <p className="text-sm leading-relaxed text-ink/80">
                    {today.absenceReason}
                </p>
            )}
            <p className="text-xs text-muted">
                Pengajuan telah direkam untuk hari ini.
            </p>
        </section>
    );
}

function MobileHistoryList({
    history,
}: {
    history: Paginated<AttendanceRecord>;
}) {
    if (history.data.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-line bg-surface py-12 text-center">
                <CalendarCheck className="size-8 text-muted" />
                <p className="text-sm font-medium text-ink">
                    Belum ada riwayat
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {history.data.map((row) => {
                const status = getAttendanceStatus(row);

                return (
                    <Link
                        key={row.id}
                        href={showUrl.url(row.id)}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-surface p-4 transition-colors active:bg-canvas"
                    >
                        <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-ink">
                                    {row.dateLabel}
                                </span>
                                <span
                                    className={cn(
                                        'inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold',
                                        attendanceStyle(status),
                                    )}
                                >
                                    {attendanceLabel(status)}
                                </span>
                                {row.mode === 'wfa' && (
                                    <span className="inline-flex rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
                                        WFA
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                                <span>Masuk {row.arrivalTime ?? '—'}</span>
                                <span>·</span>
                                <span>Pulang {row.departureTime ?? '—'}</span>
                                {row.lateMinutes !== null &&
                                    row.lateMinutes > 0 && (
                                        <span className="font-semibold text-orange-600">
                                            +{row.lateMinutes}m telat
                                        </span>
                                    )}
                                {row.isSuspect && (
                                    <span className="font-semibold text-rose-600">
                                        GPS mencurigakan
                                    </span>
                                )}
                            </div>
                        </div>
                        <ChevronRight className="size-4 shrink-0 text-muted" />
                    </Link>
                );
            })}

            <Pagination meta={history} />
        </div>
    );
}

function MobileAbsenceSheet({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const form = useForm<{
        status: string;
        absenceReason: string;
        image: File | null;
    }>({ status: 'izin', absenceReason: '', image: null });

    if (!open) {
        return null;
    }

    function close() {
        form.reset();
        form.clearErrors();
        onClose();
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post(absence.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: close,
        });
    }

    function onFile(event: ChangeEvent<HTMLInputElement>) {
        form.setData('image', event.target.files?.[0] ?? null);
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-xs"
            onClick={close}
        >
            <div
                onClick={(event) => event.stopPropagation()}
                className="w-full max-w-md rounded-t-3xl bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
            >
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-ink">
                        Ajukan Izin / Sakit
                    </h3>
                    <button
                        type="button"
                        onClick={close}
                        aria-label="Tutup"
                        className="grid size-8 place-items-center rounded-lg text-muted hover:bg-canvas"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={submit} className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                        {[
                            { value: 'izin', label: 'Izin' },
                            { value: 'sakit', label: 'Sakit' },
                        ].map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() =>
                                    form.setData('status', option.value)
                                }
                                className={cn(
                                    'rounded-xl border py-2.5 text-sm font-semibold transition-colors',
                                    form.data.status === option.value
                                        ? 'border-primary bg-primary-soft text-primary'
                                        : 'border-line bg-canvas/40 text-muted',
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>

                    <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-ink">
                            Alasan
                        </span>
                        <textarea
                            rows={3}
                            value={form.data.absenceReason}
                            onChange={(e) =>
                                form.setData('absenceReason', e.target.value)
                            }
                            placeholder="Jelaskan alasan singkat…"
                            className="w-full rounded-xl border border-line bg-canvas/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none"
                        />
                        {form.errors.absenceReason && (
                            <p className="text-xs font-medium text-red-500">
                                {form.errors.absenceReason}
                            </p>
                        )}
                    </label>

                    <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-ink">
                            Lampiran Bukti (opsional)
                        </span>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={onFile}
                            className="block w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-canvas file:px-3 file:py-2 file:text-xs file:font-semibold file:text-ink"
                        />
                        {form.errors.image && (
                            <p className="text-xs font-medium text-red-500">
                                {form.errors.image}
                            </p>
                        )}
                    </label>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-bold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
                    >
                        {form.processing && (
                            <LoaderCircle className="size-4 animate-spin" />
                        )}
                        Kirim Pengajuan
                    </button>
                </form>
            </div>
        </div>
    );
}
