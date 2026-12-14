export const SENSOR_OFFLINE_THRESHOLD_MS = 45_000;

export function getWaterLevelStatus(value, previousStatus = null) {
    if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) {
        return null;
    }

    const waterPercent = Number(value);
    if (waterPercent < 0) {
        return null;
    }
    if (waterPercent <= 2) {
        return 'empty';
    }
    if (waterPercent < 10) {
        return 'low';
    }
    if (waterPercent >= 15) {
        return 'normal';
    }

    return previousStatus === 'low' || previousStatus === 'empty'
        ? 'low'
        : 'normal';
}

export function getSoilCondition(value) {
    if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) {
        return null;
    }

    const soilMoisture = Number(value);

    if (soilMoisture < 35) {
        return { statusClass: 'dry', statusLabel: 'KONDISI KERING' };
    }

    if (soilMoisture < 60) {
        return { statusClass: 'warning', statusLabel: 'KONDISI WASPADA' };
    }

    return { statusClass: 'healthy', statusLabel: 'KONDISI AMAN' };
}

export function getCurrentLandStatus(data) {
    const reportedStatus = [data.statusLahan, data.status]
        .find((status) => status !== null && status !== undefined && String(status).trim() !== '');
    if (reportedStatus !== undefined) {
        return String(reportedStatus).trim().toUpperCase().replace(/^KONDISI\s+/, '');
    }

    const soilMoisture = data.soilPersen ?? data.soil_moisture ?? data.soilMoisture;
    const soilCondition = getSoilCondition(soilMoisture);
    if (soilCondition?.statusClass === 'dry') {
        return 'KERING';
    }
    if (soilCondition?.statusClass === 'warning') {
        return 'WASPADA';
    }
    if (soilCondition?.statusClass === 'healthy') {
        return 'AMAN';
    }

    return null;
}

export function getSensorStatus(soilMoisture, reportedStatus) {
    const soilCondition = getSoilCondition(soilMoisture);
    if (soilCondition) {
        return soilCondition;
    }

    const statusStyles = {
        AMAN: { statusClass: 'healthy', statusLabel: 'KONDISI AMAN' },
        ERROR: { statusClass: 'error', statusLabel: 'ERROR PERANGKAT' },
        KERING: { statusClass: 'dry', statusLabel: 'KONDISI KERING' },
        WASPADA: { statusClass: 'warning', statusLabel: 'KONDISI WASPADA' },
    };

    return statusStyles[String(reportedStatus ?? '').trim().toUpperCase()]
        ?? { statusClass: 'waiting', statusLabel: 'STATUS TIDAK DIKETAHUI' };
}

export function normalizeMode(value) {
    const mode = String(value ?? '').trim().toUpperCase();

    if (['MANUAL', 'MANUAL MODE'].includes(mode)) {
        return 'manual';
    }

    if (['AUTO', 'AUTOMATIC', 'OTOMATIS', 'AUTO MODE'].includes(mode)) {
        return 'automatic';
    }

    return null;
}

export function getModeLabel(value) {
    const mode = normalizeMode(value);

    if (mode === 'manual') {
        return 'Manual';
    }

    if (mode === 'automatic') {
        return 'Otomatis';
    }

    return '--';
}

export function parseSensorTimestamp(value) {
    let timestamp = null;

    if (value && typeof value.toDate === 'function') {
        timestamp = value.toDate();
    } else if (value instanceof Date) {
        timestamp = value;
    } else if (typeof value === 'string' || typeof value === 'number') {
        timestamp = new Date(value);
    }

    return timestamp && Number.isFinite(timestamp.getTime()) ? timestamp : null;
}
