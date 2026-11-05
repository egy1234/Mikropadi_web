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
