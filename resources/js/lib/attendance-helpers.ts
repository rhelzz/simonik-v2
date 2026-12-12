import type { EmotionKey } from '@/components/photo-capture';

export type AttendanceRecord = {
    id: number;
    date: string;
    dateLabel: string;
    status: string | null;
    arrivalTime: string | null;
    departureTime: string | null;
    isLate: boolean;
    lateMinutes: number | null;
    isSuspect: boolean;
    mode: string | null;
    approval: {
        id: number;
        status: 'pending' | 'approved' | 'rejected';
        approver_role: string | null;
        note: string | null;
    } | null;
    absenceReason: string | null;
    image: string | null;
    emotion: EmotionKey | null;
    departureImage: string | null;
    departureEmotion: EmotionKey | null;
    latitude: string | null;
    longitude: string | null;
};

export type AttendanceIndustry = {
    name: string;
    jam_masuk: string | null;
    jam_pulang: string | null;
    latitude: number | null;
    longitude: number | null;
    radius: number;
};

export function getAttendanceStatus(row: AttendanceRecord): string {
    const raw = (row.status ?? '').toLowerCase();

    if (raw === 'hadir' || raw === 'masuk') {
        if (row.isLate || (row.lateMinutes !== null && row.lateMinutes > 0)) {
            return 'terlambat';
        }

        if (!row.departureTime) {
            return 'belum-lengkap';
        }
    }

    return row.status ?? '';
}

/** Hitung jarak dua koordinat (meter) memakai formula Haversine. */
export function haversineMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export type GeoResult = {
    latitude: string;
    longitude: string;
    gps_accuracy: string;
};

export function requestCurrentLocation(
    onSuccess: (coords: GeoResult) => void,
    onError: (message: string) => void,
): void {
    if (!navigator.geolocation) {
        onError('Geolokasi tidak didukung browser ini.');

        return;
    }

    if (!window.isSecureContext) {
        onError(
            'Geolokasi memerlukan HTTPS. Untuk dev lokal, akses via http://localhost.',
        );

        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            onSuccess({
                latitude: String(pos.coords.latitude),
                longitude: String(pos.coords.longitude),
                gps_accuracy: String(pos.coords.accuracy),
            });
        },
        (err) => {
            if (err.code === err.PERMISSION_DENIED) {
                onError(
                    'Akses lokasi ditolak. Izinkan akses lokasi di browser.',
                );
            } else if (err.code === err.TIMEOUT) {
                onError('Waktu habis mengambil lokasi. Coba lagi.');
            } else {
                onError('Gagal mengambil lokasi. Pastikan GPS aktif.');
            }
        },
        { enableHighAccuracy: true, timeout: 10000 },
    );
}
