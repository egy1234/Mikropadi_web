import { firebaseConfig } from './firebase-config';
import {
    getCurrentLandStatus,
    getModeLabel,
    getSensorStatus,
    getSoilCondition,
    getWaterLevelStatus,
    normalizeMode,
    parseSensorTimestamp,
    SENSOR_OFFLINE_THRESHOLD_MS,
} from './sensor-data';

const elements = {
    alert: document.querySelector('#firebase-alert'),
    alertDismiss: document.querySelector('#alert-dismiss'),
    alertMessage: document.querySelector('#firebase-alert-message'),
    airHumidity: document.querySelector('#air-humidity-value'),
    connectionLabel: document.querySelector('#connection-label'),
    connectionPill: document.querySelector('#connection-pill'),
    currentDate: document.querySelector('#current-date'),
    deviceDot: document.querySelector('#device-dot'),
    deviceStatus: document.querySelector('#device-status'),
    lastUpdated: document.querySelector('#last-updated'),
    loginButton: document.querySelector('#login-button'),
    loginDialog: document.querySelector('#login-dialog'),
    loginEmail: document.querySelector('#login-email'),
    loginError: document.querySelector('#login-error'),
    loginForm: document.querySelector('#login-form'),
    loginPassword: document.querySelector('#login-password'),
    loginSubmit: document.querySelector('#login-submit'),
    logoutButton: document.querySelector('#logout-button'),
    accountProfile: document.querySelector('#account-profile'),
    accountEmail: document.querySelector('#account-email'),
    accountAvatar: document.querySelector('#account-avatar'),
    closeLogin: document.querySelector('#close-login'),
    modeDescription: document.querySelector('#mode-description'),
    modeIndicator: document.querySelector('#mode-indicator'),
    modeValue: document.querySelector('#mode-value'),
    modeToggle: document.querySelector('#mode-toggle'),
    overallStatus: document.querySelector('#overall-status'),
    overallStatusLabel: document.querySelector('#overall-status-label'),
    pumpButton: document.querySelector('#pump-button'),
    btnPumpOn: document.querySelector('#btn-pump-on'),
    btnPumpOff: document.querySelector('#btn-pump-off'),
    pumpControlsWrapper: document.querySelector('#pump-controls-wrapper'),
    pumpDescription: document.querySelector('#pump-description'),
    pumpIndicator: document.querySelector('#pump-indicator'),
    pumpLoginButton: document.querySelector('#pump-login-button'),
    pumpMode: document.querySelector('#pump-mode'),
    pumpValue: document.querySelector('#pump-value'),
    sidebar: document.querySelector('#sidebar'),
    sidebarBackdrop: document.querySelector('#sidebar-backdrop'),
    sidebarDeviceDot: document.querySelector('#sidebar-device-dot'),
    sidebarDeviceStatus: document.querySelector('#sidebar-device-status'),
    pageContext: document.querySelector('#page-context'),
    pageTitleMain: document.querySelector('#page-title-main'),
    pageTitleSuffix: document.querySelector('#page-title-suffix'),
    historyBody: document.querySelector('#history-table-body'),
    historyRefresh: document.querySelector('#history-refresh'),
    historyStatus: document.querySelector('#history-status'),
    sensorChart: document.querySelector('#sensor-chart'),
    sensorChartRefresh: document.querySelector('#sensor-chart-refresh'),
    sensorChartStatus: document.querySelector('#sensor-chart-status'),
    sensorChartTabs: document.querySelector('#sensor-chart-tabs'),
    enableNotifications: document.querySelector('#enable-notifications'),
    settingsAccessNote: document.querySelector('#settings-access-note'),
    settingsForm: document.querySelector('#settings-form'),
    settingsNavLink: document.querySelector('#settings-nav-link'),
    settingsSave: document.querySelector('#settings-save'),
    thresholdAman: document.querySelector('#threshold-aman'),
    thresholdWaspada: document.querySelector('#threshold-waspada'),
    thresholdKering: document.querySelector('#threshold-kering'),
    pumpDuration: document.querySelector('#pump-duration'),
    soilNote: document.querySelector('#soil-note'),
    soilCard: document.querySelector('#soil-value')?.closest('.metric-card'),
    soilValue: document.querySelector('#soil-value'),
    soilConditionCard: document.querySelector('#soil-condition-card'),
    soilConditionLabel: document.querySelector('#soil-condition-label'),
    soilConditionMessage: document.querySelector('#soil-condition-message'),
    soilConditionMeter: document.querySelector('#soil-condition-meter'),
    soilConditionFill: document.querySelector('#soil-condition-fill'),
    temperature: document.querySelector('#temperature-value'),
    waterPercent: document.querySelector('#water-percent-value'),
    waterMeter: document.querySelector('#water-meter'),
    waterLevelFill: document.querySelector('#water-level-fill'),
    waterAlertShell: document.querySelector('#water-alert-shell'),
    waterAlert: document.querySelector('#water-alert'),
    waterAlertMessage: document.querySelector('#water-alert-message'),
    toast: document.querySelector('#toast'),
    toastIcon: document.querySelector('#toast-icon'),
    toastMessage: document.querySelector('#toast-message'),
    toastDismiss: document.querySelector('#toast-dismiss'),
    menuButton: document.querySelector('#mobile-menu-button'),
};

if (elements.modeToggle) {
    elements.modeToggle.disabled = true;
}

let auth = null;
let db = null;
let firebaseModules = null;
let firebaseConfigured = false;
let firebaseInitializationFailed = false;
let currentUser = null;
let currentUserIsAdmin = false;
let currentMode = null;
let currentPumpState = null;
let isSendingPumpCommand = false;
let pendingDeviceCommand = null;
let controlCommandSequence = 0;
let currentWaterPercent = null;
let currentWaterStatus = null;
const pendingControlTimings = new Map();
let latestSensorTimestamp = null;
let hasSensorDocument = false;
let isDeviceOnline = false;
let sensorListenerFailed = false;
let stopSensorListener = null;
let sensorFreshnessInterval = null;
let toastTimeout = null;
let toastQueue = [];
let browserNotificationsEnabled = false;
let authStateVersion = 0;
let previousStatus = null;
let currentLandStatus = null;
let currentLandSoilMoisture = null;
let lastLandNotificationAt = 0;
let pendingLandNotification = null;
let pendingLandNotificationTimeout = null;
let offlineNotificationSent = false;
let lastOfflineNotificationAt = 0;
let currentPage = 'dashboard';
let historyLoaded = false;
let historyLoading = false;
let settingsLoaded = false;
let settingsLoading = false;
let sensorChartRecords = [];
let sensorChartLoaded = false;
let sensorChartLoading = false;
let currentChartMetric = 'soilPersen';

const CONTROL_TIMING_TIMEOUT_MS = 60_000;
const DEVICE_CONTROL_TIMEOUT_MS = 20_000;
const LAND_NOTIFICATION_COOLDOWN_MS = 60_000;
const OFFLINE_NOTIFICATION_THRESHOLD_MS = 60_000;
const OFFLINE_NOTIFICATION_COOLDOWN_MS = 60_000;

const landStatusSeverity = {
    AMAN: 0,
    WASPADA: 1,
    KERING: 2,
};
const waterStatusSeverity = {
    normal: 0,
    low: 1,
    empty: 2,
};

const sensorChartMetrics = {
    soilPersen: {
        label: 'Kelembapan tanah',
        unit: '%',
        color: '#4c9659',
        fields: ['soilPersen', 'soil_moisture', 'soilMoisture'],
        percentage: true,
    },
    hum: {
        label: 'Kelembapan udara',
        unit: '%',
        color: '#5797b8',
        fields: ['hum', 'air_humidity', 'airHumidity', 'humidity_air', 'humidity'],
        percentage: true,
    },
    suhu: {
        label: 'Suhu udara',
        unit: '°C',
        color: '#d18850',
        fields: ['suhu', 'temperature'],
        percentage: false,
    },
    persenAir: {
        label: 'Persentase air',
        unit: '%',
        color: '#4a9587',
        fields: ['persenAir', 'water_percent'],
        percentage: true,
    },
};

const formatNumber = (value, digits = 1) => {
    if (value === null || value === undefined || value === '') return '--';

    const number = Number(value);

    return Number.isFinite(number)
        ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: digits }).format(number)
        : '--';
};

function showAlert(message) {
    elements.alertMessage.textContent = message;
    elements.alert.hidden = false;
}

function setConnection(text, state) {
    elements.connectionLabel.textContent = text;
    elements.connectionPill.querySelector('.live-dot').className = `live-dot live-dot--${state}`;
}

function displayNextToast() {
    if (!elements.toast.hidden && !elements.toast.classList.contains('toast--leaving')) {
        return;
    }

    if (toastQueue.length === 0) {
        elements.toast.hidden = true;
        elements.toast.classList.remove('toast--leaving');
        return;
    }

    const { message, type } = toastQueue.shift();
    elements.toast.className = `toast toast--${type}`;
    elements.toastMessage.textContent = message;
    elements.toastIcon.querySelectorAll('.bi').forEach((icon) => {
        icon.hidden = !icon.classList.contains(`toast-icon--${type}`);
    });
    elements.toast.hidden = false;
    elements.toast.classList.remove('toast--leaving');
    elements.toast.classList.add('toast--entering');
    requestAnimationFrame(() => elements.toast.classList.remove('toast--entering'));
    elements.toast.setAttribute('aria-live', type === 'error' || type === 'warning' ? 'assertive' : 'polite');
    toastTimeout = window.setTimeout(() => {
        elements.toast.classList.add('toast--leaving');
        window.setTimeout(displayNextToast, 220);
    }, 4500);
}

function showToast(message, type = 'success') {
    const toastType = typeof type === 'boolean'
        ? type ? 'error' : 'success'
        : type;

    toastQueue.push({
        message,
        type: ['success', 'warning', 'water', 'error'].includes(toastType) ? toastType : 'success',
    });

    if (elements.toast.hidden) {
        displayNextToast();
    }
}

function dismissToast() {
    window.clearTimeout(toastTimeout);
    elements.toast.classList.add('toast--leaving');
    window.setTimeout(displayNextToast, 220);
}

function notifyUser(message, type = 'warning', title = 'PADI-MIKRO') {
    if (browserNotificationsEnabled
        && typeof window.Notification === 'function'
        && window.Notification.permission === 'granted') {
        try {
            const notification = new window.Notification(title, {
                body: message,
                tag: 'padi-mikro-alert',
            });
            notification.onclick = () => {
                window.focus();
                notification.close();
            };
            return;
        } catch (error) {
            console.error('Browser notification could not be displayed:', error);
        }
    }

    showToast(message, type);
}

function updateNotificationButton(enabled) {
    browserNotificationsEnabled = enabled;
    elements.enableNotifications.disabled = false;
    elements.enableNotifications.setAttribute('aria-pressed', String(enabled));
    elements.enableNotifications.querySelector('span').textContent = enabled
        ? 'Notifikasi aktif'
        : 'Aktifkan notifikasi';
}

async function requestBrowserNotifications() {
    if (browserNotificationsEnabled) {
        updateNotificationButton(false);
        showToast('Notifikasi sistem dinonaktifkan untuk sesi ini.', 'success');
        return;
    }

    if (typeof window.Notification !== 'function') {
        showToast('Browser tidak mendukung notifikasi sistem. Peringatan tetap tampil sebagai toast.', 'warning');
        return;
    }

    elements.enableNotifications.disabled = true;
    try {
        const permission = await window.Notification.requestPermission();
        if (permission === 'granted') {
            updateNotificationButton(true);
            showToast('Notifikasi sistem aktif. Peringatan hanya diproses saat tab dashboard terbuka.', 'success');
        } else {
            updateNotificationButton(false);
            showToast('Izin notifikasi tidak diberikan. Peringatan tetap tampil sebagai toast.', 'warning');
        }
    } catch (error) {
        console.error('Browser notification permission request failed:', error);
        updateNotificationButton(false);
        showToast('Izin notifikasi gagal diminta. Peringatan tetap tampil sebagai toast.', 'warning');
    }
}

function cancelPendingLandNotification() {
    if (pendingLandNotificationTimeout !== null) {
        window.clearTimeout(pendingLandNotificationTimeout);
        pendingLandNotificationTimeout = null;
    }
    pendingLandNotification = null;
}

function publishPendingLandNotification() {
    pendingLandNotificationTimeout = null;
    const pending = pendingLandNotification;
    pendingLandNotification = null;

    if (!pending
        || currentLandStatus === null
        || landStatusSeverity[currentLandStatus] <= pending.baselineSeverity) {
        return;
    }

    const message = currentLandStatus === 'KERING'
        ? `Bahaya kekeringan! Kelembapan tanah ${formatNumber(currentLandSoilMoisture)}%. Segera lakukan pengairan.`
        : 'Kondisi lahan memburuk menjadi waspada. Pantau kelembapan dan siapkan penyiraman.';
    notifyUser(message, 'warning', 'Status lahan memburuk');
    lastLandNotificationAt = Date.now();
}

function queueLandNotification(baselineSeverity) {
    if (pendingLandNotification) {
        pendingLandNotification.baselineSeverity = Math.min(
            pendingLandNotification.baselineSeverity,
            baselineSeverity,
        );
    } else {
        pendingLandNotification = { baselineSeverity };
    }

    if (pendingLandNotificationTimeout !== null) {
        return;
    }

    const cooldownRemaining = Math.max(
        0,
        LAND_NOTIFICATION_COOLDOWN_MS - (Date.now() - lastLandNotificationAt),
    );
    if (cooldownRemaining === 0) {
        publishPendingLandNotification();
        return;
    }

    pendingLandNotificationTimeout = window.setTimeout(
        publishPendingLandNotification,
        cooldownRemaining,
    );
}

function notifyLandStatusChange(currentStatus, soilMoisture) {
    const severity = landStatusSeverity[currentStatus];
    if (severity === undefined) {
        return;
    }

    const previousSeverity = previousStatus === null
        ? null
        : landStatusSeverity[previousStatus];
    previousStatus = currentStatus;
    currentLandStatus = currentStatus;
    currentLandSoilMoisture = soilMoisture;

    if (previousSeverity === null) {
        if (currentStatus === 'KERING') {
            queueLandNotification(-1);
        }
        return;
    }

    if (severity > previousSeverity) {
        queueLandNotification(previousSeverity);
        return;
    }

    if (pendingLandNotification && severity <= pendingLandNotification.baselineSeverity) {
        cancelPendingLandNotification();
    }
}

function notifyWaterStatusChange(previousStatus, nextStatus, waterPercent) {
    const nextSeverity = waterStatusSeverity[nextStatus];
    const previousSeverity = previousStatus === null ? null : waterStatusSeverity[previousStatus];

    if (previousSeverity === null) {
        return;
    }

    if (nextSeverity > previousSeverity) {
        const message = nextStatus === 'empty'
            ? `Air tandon habis (${formatNumber(waterPercent)}%). Segera isi ulang.`
            : `Air tandon menipis (${formatNumber(waterPercent)}%). Segera isi ulang.`;
        notifyUser(message, 'water', 'Persediaan air menurun');
    } else if (nextSeverity < previousSeverity) {
        notifyUser(
            `Persediaan air mulai terisi kembali (${formatNumber(waterPercent)}%).`,
            'success',
            'Persediaan air membaik',
        );
    }
}

function renderWaterAlert() {
    const hasWaterAlert = currentWaterStatus === 'low' || currentWaterStatus === 'empty';
    elements.waterAlertShell.hidden = !hasWaterAlert;
    elements.waterAlert.classList.toggle('water-alert--empty', currentWaterStatus === 'empty');

    if (!hasWaterAlert) {
        return;
    }

    elements.waterAlertMessage.textContent = currentWaterStatus === 'empty'
        ? 'Air tandon habis. Segera isi ulang.'
        : 'Air tandon menipis. Normal kembali setelah mencapai 15%.';
}

function setDeviceConnected(connected, message = connected ? 'Terhubung' : 'Menunggu koneksi') {
    elements.deviceStatus.textContent = message;
    elements.sidebarDeviceStatus.textContent = message;
    elements.deviceDot.classList.toggle('device-dot--online', connected);
    elements.sidebarDeviceDot.classList.toggle('device-dot--online', connected);
}

function renderSensorFreshness() {
    if (sensorListenerFailed) return;

    if (!hasSensorDocument) {
        isDeviceOnline = false;
        renderMode();
        return;
    }

    if (!latestSensorTimestamp) {
        isDeviceOnline = false;
        offlineNotificationSent = false;
        setConnection('Waktu data sensor tidak tersedia', 'waiting');
        setDeviceConnected(false, 'Waktu data tidak tersedia');
        elements.lastUpdated.textContent = 'Waktu data tidak tersedia';
        renderMode();
        return;
    }

    const ageMs = Date.now() - latestSensorTimestamp.getTime();
    const ageSeconds = Math.max(0, Math.floor(ageMs / 1000));
    isDeviceOnline = ageMs <= SENSOR_OFFLINE_THRESHOLD_MS;

    if (isDeviceOnline) {
        offlineNotificationSent = false;
        setConnection('Terhubung · Live', 'online');
        setDeviceConnected(true);
        elements.lastUpdated.textContent = new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(latestSensorTimestamp);
    } else {
        const lastSeen = `data terakhir ${ageSeconds} detik lalu`;
        setConnection(`Offline · ${lastSeen}`, 'waiting');
        setDeviceConnected(false, `Offline · ${ageSeconds} detik lalu`);
        elements.lastUpdated.textContent = `Data terakhir ${ageSeconds} detik lalu`;

        const cooldownElapsed = Date.now() - lastOfflineNotificationAt >= OFFLINE_NOTIFICATION_COOLDOWN_MS;
        if (ageMs > OFFLINE_NOTIFICATION_THRESHOLD_MS && !offlineNotificationSent && cooldownElapsed) {
            notifyUser(
                `Tidak ada pembaruan sensor selama ${ageSeconds} detik.`,
                'warning',
                'Alat offline',
            );
            lastOfflineNotificationAt = Date.now();
            offlineNotificationSent = true;
        }
    }

    renderMode();
}

function stopSensorFeed() {
    stopSensorListener?.();
    stopSensorListener = null;
    cancelPendingLandNotification();
    if (pendingDeviceCommand) {
        resolveDeviceCommand(pendingDeviceCommand, 'failed');
    }

    if (sensorFreshnessInterval !== null) {
        window.clearInterval(sensorFreshnessInterval);
        sensorFreshnessInterval = null;
    }
}

function startControlTiming(control, target, previousValue) {
    const previousTiming = pendingControlTimings.get(control);
    if (previousTiming) {
        window.clearTimeout(previousTiming.timeoutId);
    }

    const startedAt = performance.now();
    const timeoutId = window.setTimeout(() => {
        const pendingTiming = pendingControlTimings.get(control);
        if (!pendingTiming || pendingTiming.startedAt !== startedAt) return;

        pendingControlTimings.delete(control);
        console.info(`[IoT diagnostic] ${control} belum dikonfirmasi sensor_data`, {
            target,
            timeoutMs: CONTROL_TIMING_TIMEOUT_MS,
        });
    }, CONTROL_TIMING_TIMEOUT_MS);

    pendingControlTimings.set(control, {
        target,
        previousValue,
        startedAt,
        timeoutId,
    });

    return startedAt;
}

function logControlWriteDuration(control, startedAt, target, succeeded) {
    console.info(`[IoT diagnostic] setDoc ${control} ${succeeded ? 'berhasil' : 'gagal'}`, {
        target,
        durationMs: Math.round(performance.now() - startedAt),
    });
}

function cancelControlTiming(control, startedAt) {
    const pendingTiming = pendingControlTimings.get(control);
    if (!pendingTiming || pendingTiming.startedAt !== startedAt) return;

    window.clearTimeout(pendingTiming.timeoutId);
    pendingControlTimings.delete(control);
}

function acknowledgeControlTiming(control, observedValue) {
    const pendingTiming = pendingControlTimings.get(control);
    if (!pendingTiming
        || !Object.is(observedValue, pendingTiming.target)
        || Object.is(observedValue, pendingTiming.previousValue)) {
        return;
    }

    window.clearTimeout(pendingTiming.timeoutId);
    pendingControlTimings.delete(control);
    console.info(`[IoT diagnostic] sensor_data mengonfirmasi ${control}`, {
        target: pendingTiming.target,
        elapsedMs: Math.round(performance.now() - pendingTiming.startedAt),
    });
}

function startDeviceCommand(type, target) {
    const control = type === 'mode' ? 'mode' : 'pompa';
    const timingTarget = type === 'mode' ? normalizeMode(target) : target;
    const previousValue = type === 'mode' ? currentMode : currentPumpState;
    const diagnosticStartedAt = startControlTiming(control, timingTarget, previousValue);
    const command = {
        id: ++controlCommandSequence,
        type,
        target,
        baselineTimestamp: latestSensorTimestamp,
        diagnosticStartedAt,
        timeoutId: null,
    };

    pendingDeviceCommand = command;
    command.timeoutId = window.setTimeout(() => {
        if (pendingDeviceCommand?.id !== command.id) return;

        const waterCouldBlockPump = command.type === 'pump'
            && command.target === true
            && currentWaterPercent !== null
            && currentWaterPercent < 10;
        const explanation = waterCouldBlockPump
            ? ' Kemungkinan air tandon di bawah 10%, sehingga alat menolak menyalakan pompa.'
            : '';

        resolveDeviceCommand(command, 'timeout');
        showToast(`Alat tidak merespons dalam 20 detik. Status dikembalikan ke pembacaan terakhir.${explanation}`, 'warning');
    }, DEVICE_CONTROL_TIMEOUT_MS);

    renderMode();
    updatePumpControls();

    return command;
}

function resolveDeviceCommand(command, outcome) {
    if (pendingDeviceCommand?.id !== command.id) return false;

    window.clearTimeout(command.timeoutId);
    pendingDeviceCommand = null;

    if (outcome !== 'confirmed') {
        cancelControlTiming(
            command.type === 'mode' ? 'mode' : 'pompa',
            command.diagnosticStartedAt,
        );
    }

    renderMode();
    updatePumpControls();

    if (outcome === 'confirmed') {
        showToast('Alat mengonfirmasi.', 'success');
    }

    return true;
}

function isNewerThanPendingCommand(command, timestamp) {
    return Boolean(
        command?.baselineTimestamp
        && timestamp
        && timestamp.getTime() > command.baselineTimestamp.getTime(),
    );
}

function normalizeSwitch(value) {
    if (value === true || value === 1) return true;
    if (value === false || value === 0) return false;
    if (typeof value === 'string') {
        const state = value.trim().toUpperCase();
        if (['ON', 'NYALA', 'MENYALA', 'AKTIF', 'BERJALAN', 'HIDUP', 'TRUE', '1'].includes(state)) return true;
        if (['OFF', 'MATI', 'PADAM', 'NONAKTIF', 'BERHENTI', 'STOP', 'FALSE', '0'].includes(state)) return false;
    }

    return null;
}

function updatePumpControls() {
    const manualMode = currentMode === 'manual';
    const commandPending = pendingDeviceCommand !== null;
    const canControl = Boolean(currentUser) && manualMode && isDeviceOnline && !commandPending;
    const pumpCommandPending = pendingDeviceCommand?.type === 'pump';

    if (elements.pumpControlsWrapper) {
        elements.pumpControlsWrapper.hidden = !manualMode;
    }
    if (elements.pumpLoginButton) {
        elements.pumpLoginButton.hidden = Boolean(currentUser) || !manualMode;
    }

    if (manualMode) {
        if (elements.btnPumpOn) {
            elements.btnPumpOn.disabled = !canControl || isSendingPumpCommand || currentPumpState === true;
            const label = elements.btnPumpOn.querySelector('span');
            if (label) {
                label.textContent = pumpCommandPending && pendingDeviceCommand.target === true
                    ? 'Menunggu alat...'
                    : 'Nyalakan Pompa';
            }
        }
        if (elements.btnPumpOff) {
            elements.btnPumpOff.disabled = !canControl || isSendingPumpCommand || currentPumpState === false;
            const label = elements.btnPumpOff.querySelector('span');
            if (label) {
                label.textContent = pumpCommandPending && pendingDeviceCommand.target === false
                    ? 'Menunggu alat...'
                    : 'Matikan Pompa';
            }
        }
    } else {
        if (elements.btnPumpOn) elements.btnPumpOn.disabled = true;
        if (elements.btnPumpOff) elements.btnPumpOff.disabled = true;
    }

    if (elements.pumpButton) {
        elements.pumpButton.hidden = !Boolean(currentUser) || !manualMode;
        elements.pumpButton.disabled = !canControl || currentPumpState === true || isSendingPumpCommand;
        elements.pumpButton.querySelector('span')?.replaceChildren(
            document.createTextNode(pumpCommandPending && pendingDeviceCommand.target === true
                ? 'Menunggu alat...'
                : currentPumpState === true ? 'Pompa sudah menyala' : 'Nyalakan pompa')
        );
    }

    if (pendingDeviceCommand) {
        elements.pumpDescription.textContent = 'Menunggu alat...';
    } else if (!isDeviceOnline) {
        elements.pumpDescription.textContent = 'Kontrol dinonaktifkan: perangkat offline.';
    } else if (currentMode === 'automatic') {
        elements.pumpDescription.textContent = 'Mode otomatis; alat mengabaikan perintah pompa.';
    } else {
        elements.pumpDescription.textContent = currentPumpState === true
            ? 'Pompa sedang menyala.'
            : currentPumpState === false
                ? 'Pompa sedang tidak aktif.'
                : 'Status pompa akan muncul setelah data perangkat diterima.';
    }
}

function renderMode() {
    const pendingMode = pendingDeviceCommand?.type === 'mode'
        ? pendingDeviceCommand
        : null;
    const displayedMode = pendingMode?.target ?? currentMode;
    const label = getModeLabel(displayedMode);

    elements.modeValue.textContent = label;
    elements.pumpMode.textContent = label;
    elements.modeIndicator.classList.toggle('mode-indicator--manual', displayedMode === 'manual');
    elements.modeIndicator.classList.toggle('mode-indicator--automatic', displayedMode === 'automatic');

    if (elements.modeToggle) {
        elements.modeToggle.checked = pendingMode
            ? pendingMode.target === 'manual'
            : currentMode === 'manual';
        elements.modeToggle.disabled = !isDeviceOnline || pendingDeviceCommand !== null;
    }

    if (pendingMode) {
        elements.modeDescription.textContent = 'Menunggu alat...';
    } else if (!isDeviceOnline) {
        elements.modeDescription.textContent = 'Perangkat offline. Kontrol mode dinonaktifkan.';
    } else if (currentMode === 'manual') {
        elements.modeDescription.textContent = 'Kendali pompa tersedia untuk pengguna yang sudah login.';
    } else if (currentMode === 'automatic') {
        elements.modeDescription.textContent = 'Pompa dikendalikan otomatis.';
    } else {
        elements.modeDescription.textContent = 'Mode akan muncul setelah data perangkat diterima.';
    }

    updatePumpControls();
}

function updateMode(value) {
    currentMode = normalizeMode(value);
    renderMode();
}

function updateSensorData(data) {
    console.log('Data dari Firebase:', data);

    const updatedAt = data.updated_at ?? data.timestamp ?? data.created_at;
    latestSensorTimestamp = parseSensorTimestamp(updatedAt);
    renderSensorFreshness();

    const soilMoisture = data.soilPersen ?? data.soil_moisture ?? data.soilMoisture;
    const temperature = data.suhu ?? data.temperature;
    const airHumidity = data.hum ?? data.air_humidity ?? data.airHumidity ?? data.humidity_air ?? data.humidity;
    const waterPercent = data.persenAir ?? data.water_percent;
    const soilCondition = getSoilCondition(soilMoisture);
    const currentStatus = getCurrentLandStatus(data);
    const resolvedSensorStatus = currentStatus
        ? getSensorStatus(null, currentStatus)
        : { statusClass: 'waiting', statusLabel: 'MENUNGGU DATA' };
    const sensorStatus = resolvedSensorStatus.statusClass === 'waiting' && currentStatus
        ? { statusClass: 'waiting', statusLabel: currentStatus }
        : resolvedSensorStatus;

    console.log('Akan menampilkan Suhu:', temperature, 'dan Kelembapan:', airHumidity);

    const soilConditionMessages = {
        dry: 'Kondisi lahan terdeteksi kering. Periksa lahan dan segera rencanakan pengairan.',
        warning: 'Kondisi lahan berada pada tingkat waspada. Pantau kelembapan dan siapkan penyiraman.',
        healthy: 'Kondisi lahan saat ini aman. Tetap pantau pembacaan sensor secara berkala.',
    };
    const soilLevel = soilCondition
        ? Math.min(100, Math.max(0, Number(soilMoisture)))
        : 0;
    const parsedWaterPercent = waterPercent === null || waterPercent === undefined || waterPercent === ''
        ? null
        : Number(waterPercent);
    const validWaterPercent = parsedWaterPercent !== null
        && Number.isFinite(parsedWaterPercent)
        && parsedWaterPercent >= 0
        ? parsedWaterPercent
        : null;

    if (validWaterPercent !== null) {
        const previousWaterStatus = currentWaterStatus;
        currentWaterPercent = validWaterPercent;
        currentWaterStatus = getWaterLevelStatus(validWaterPercent, previousWaterStatus);
        renderWaterAlert();
        if (previousWaterStatus !== currentWaterStatus) {
            notifyWaterStatusChange(previousWaterStatus, currentWaterStatus, validWaterPercent);
        }
    }

    const displayedWaterPercent = currentWaterPercent;
    const waterLevel = displayedWaterPercent !== null
        ? Math.min(100, Math.max(0, displayedWaterPercent))
        : 0;

    elements.soilValue.textContent = formatNumber(soilMoisture);
    elements.temperature.textContent = formatNumber(temperature);
    elements.airHumidity.textContent = formatNumber(airHumidity);
    elements.waterPercent.textContent = formatNumber(displayedWaterPercent);
    elements.waterLevelFill.style.height = `${waterLevel}%`;
    if (displayedWaterPercent !== null) {
        elements.waterMeter.setAttribute('aria-valuenow', String(waterLevel));
        elements.waterMeter.setAttribute('aria-valuetext', `${formatNumber(displayedWaterPercent)}%`);
    } else {
        elements.waterMeter.removeAttribute('aria-valuenow');
        elements.waterMeter.removeAttribute('aria-valuetext');
        currentWaterStatus = null;
        renderWaterAlert();
    }

    elements.soilNote.textContent = soilMoisture === undefined || soilMoisture === null
        ? 'Menunggu pembacaan sensor'
        : 'Pembacaan sensor terakhir';

    elements.soilConditionCard.className = `soil-condition-card soil-condition-card--${sensorStatus.statusClass}`;
    elements.soilConditionLabel.textContent = sensorStatus.statusLabel;
    elements.soilConditionMessage.textContent = sensorStatus.statusClass !== 'waiting'
        ? soilConditionMessages[sensorStatus.statusClass] ?? `Status perangkat: ${currentStatus}.`
        : 'Menunggu pembacaan kelembapan tanah dari sensor.';
    elements.soilConditionFill.style.width = `${soilLevel}%`;
    if (soilCondition) {
        elements.soilConditionMeter.setAttribute('aria-valuenow', String(soilLevel));
        elements.soilConditionMeter.setAttribute('aria-valuetext', `${formatNumber(soilMoisture)}%`);
    } else {
        elements.soilConditionMeter.removeAttribute('aria-valuenow');
        elements.soilConditionMeter.removeAttribute('aria-valuetext');
    }

    elements.overallStatus.className = `status-chip status-chip--${sensorStatus.statusClass}`;
    elements.overallStatusLabel.textContent = sensorStatus.statusLabel;
    elements.soilCard.classList.remove('metric-card--soil-dry', 'metric-card--soil-warning', 'metric-card--soil-healthy');
    if (['dry', 'warning', 'healthy'].includes(sensorStatus.statusClass)) {
        elements.soilCard.classList.add(`metric-card--soil-${sensorStatus.statusClass}`);
    }
    notifyLandStatusChange(currentStatus, soilMoisture);

    const mode = data.mode ?? data.system_mode;
    const pumpStatus = data.statusPompa ?? data.pump_status ?? data.pump;
    const observedMode = normalizeMode(mode);
    const observedPumpState = normalizeSwitch(pumpStatus);
    const command = pendingDeviceCommand;
    const snapshotIsNewerThanCommand = isNewerThanPendingCommand(command, latestSensorTimestamp);

    if (!command || command.type !== 'mode' || snapshotIsNewerThanCommand) {
        currentMode = observedMode;
    }
    if (!command || command.type !== 'pump' || snapshotIsNewerThanCommand) {
        currentPumpState = observedPumpState;
    }

    if (command && snapshotIsNewerThanCommand) {
        const observedValue = command.type === 'mode' ? observedMode : observedPumpState;
        if (Object.is(observedValue, command.target)) {
            acknowledgeControlTiming(
                command.type === 'mode' ? 'mode' : 'pompa',
                observedValue,
            );
            resolveDeviceCommand(command, 'confirmed');
        }
    }

    renderMode();
    elements.pumpValue.textContent = currentPumpState === null
        ? String(pumpStatus ?? '').trim() || '--'
        : currentPumpState ? 'ON' : 'OFF';
    elements.pumpIndicator.classList.toggle('pump-indicator--on', currentPumpState === true);
    updatePumpControls();
}

function resetSensorData() {
    elements.soilValue.textContent = '--';
    elements.temperature.textContent = '--';
    elements.airHumidity.textContent = '--';
    elements.waterPercent.textContent = '--';
    elements.waterLevelFill.style.height = '0%';
    elements.waterMeter.removeAttribute('aria-valuenow');
    elements.waterMeter.removeAttribute('aria-valuetext');
    elements.soilNote.textContent = 'Menunggu pembacaan sensor';
    elements.lastUpdated.textContent = 'Belum ada data';
    elements.overallStatus.className = 'status-chip status-chip--waiting';
    elements.overallStatusLabel.textContent = 'MENUNGGU DATA';
    elements.soilCard.classList.remove('metric-card--soil-dry', 'metric-card--soil-warning', 'metric-card--soil-healthy');
    elements.soilConditionCard.className = 'soil-condition-card soil-condition-card--waiting';
    elements.soilConditionLabel.textContent = 'MENUNGGU DATA';
    elements.soilConditionMessage.textContent = 'Menunggu pembacaan kelembapan tanah dari sensor.';
    elements.soilConditionFill.style.width = '0%';
    elements.soilConditionMeter.removeAttribute('aria-valuenow');
    elements.soilConditionMeter.removeAttribute('aria-valuetext');
    elements.modeValue.textContent = '--';
    elements.pumpMode.textContent = '--';
    elements.modeIndicator.classList.remove('mode-indicator--manual', 'mode-indicator--automatic');
    elements.modeDescription.textContent = 'Mode akan muncul setelah data perangkat diterima.';
    elements.pumpValue.textContent = '--';
    elements.pumpIndicator.classList.remove('pump-indicator--on');
    elements.pumpDescription.textContent = 'Status pompa akan muncul setelah data perangkat diterima.';
    currentMode = null;
    currentPumpState = null;
    latestSensorTimestamp = null;
    hasSensorDocument = false;
    isDeviceOnline = false;
    currentWaterPercent = null;
    currentWaterStatus = null;
    renderWaterAlert();
    currentLandStatus = null;
    currentLandSoilMoisture = null;
    offlineNotificationSent = false;
    cancelPendingLandNotification();
    renderMode();
}

function updateAccount(user) {
    const requestVersion = ++authStateVersion;
    currentUser = user;
    currentUserIsAdmin = false;
    settingsLoaded = false;
    elements.loginButton.hidden = Boolean(user);
    elements.accountProfile.hidden = !user;
    elements.logoutButton.hidden = !user;
    elements.settingsNavLink.hidden = true;
    elements.settingsForm.hidden = true;
    elements.settingsAccessNote.hidden = false;

    if (user) {
        const email = user.email ?? 'Pengguna';
        elements.accountEmail.textContent = email;
        elements.logoutButton.setAttribute('aria-label', `Keluar dari akun ${email}`);
        elements.accountAvatar.textContent = email.charAt(0).toUpperCase();

        elements.settingsAccessNote.textContent = 'Memeriksa akses admin...';
        void firebaseModules.getIdTokenResult(user).then((tokenResult) => {
            if (requestVersion !== authStateVersion) return;

            currentUserIsAdmin = tokenResult.claims.admin === true;
            elements.settingsNavLink.hidden = !currentUserIsAdmin;
            elements.settingsAccessNote.textContent = currentUserIsAdmin
                ? ''
                : 'Akun ini tidak memiliki hak admin.';
            elements.settingsAccessNote.hidden = currentUserIsAdmin;
            elements.settingsForm.hidden = !currentUserIsAdmin;

            if (currentPage === 'settings' && currentUserIsAdmin) {
                void loadSettings();
            }
            updatePumpControls();
        }).catch((error) => {
            if (requestVersion !== authStateVersion) return;

            console.error('Firebase admin claim lookup failed:', error);
            elements.settingsAccessNote.textContent = 'Hak admin tidak dapat diperiksa. Periksa koneksi, lalu muat ulang halaman.';
            showAlert('Hak akses admin tidak dapat diperiksa. Pengaturan tetap dikunci.');
        });
    } else {
        elements.settingsAccessNote.textContent = 'Login dengan akun admin untuk mengakses pengaturan.';
    }

    updatePumpControls();
}

function authErrorMessage(error) {
    const messages = {
        'auth/invalid-email': 'Format email tidak valid.',
        'auth/invalid-credential': 'Email atau password salah.',
        'auth/user-disabled': 'Akun ini dinonaktifkan. Hubungi admin.',
        'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.',
        'auth/network-request-failed': 'Koneksi jaringan bermasalah. Periksa internetmu.',
    };

    return messages[error.code] ?? 'Login gagal. Periksa email dan password atau coba lagi.';
}

function closeSidebar() {
    elements.sidebar.classList.remove('sidebar--open');
    elements.sidebarBackdrop.classList.remove('sidebar-backdrop--open');
    elements.menuButton.setAttribute('aria-expanded', 'false');
}

function updatePage() {
    const hash = window.location.hash;
    const page = hash === '#history'
        ? 'history'
        : hash === '#settings'
            ? 'settings'
            : hash === '#sensors'
                ? 'sensors'
                : hash === '#pump'
                    ? 'pump'
                    : 'dashboard';

    const previousPage = currentPage;
    currentPage = page;
    document.querySelectorAll('[data-page-view]').forEach((view) => {
        const isDashboardPage = view.dataset.pageView === 'dashboard'
            && ['dashboard', 'sensors', 'pump'].includes(page);
        view.hidden = !isDashboardPage && view.dataset.pageView !== page;
    });
    document.querySelectorAll('[data-dashboard-section]').forEach((section) => {
        section.hidden = section.dataset.dashboardSection !== page;
    });

    const pageLabels = {
        dashboard: 'Dashboard',
        sensors: 'Sensor',
        pump: 'Kendali pompa',
        history: 'Riwayat',
        settings: 'Pengaturan',
    };
    const pageTitles = {
        dashboard: ['Dashboard', 'PADI-MIKRO'],
        sensors: ['Pemantauan', 'Sensor'],
        pump: ['Kendali', 'Pompa'],
    };
    elements.pageContext.textContent = pageLabels[page];
    if (pageTitles[page]) {
        elements.pageTitleMain.textContent = pageTitles[page][0];
        elements.pageTitleSuffix.textContent = pageTitles[page][1];
    }

    const navigationLinks = [...elements.sidebar.querySelectorAll('[data-page-link]')];
    const selectedLink = navigationLinks.find((link) => link.getAttribute('href') === hash)
        ?? navigationLinks.find((link) => link.dataset.pageLink === page);

    navigationLinks.forEach((link) => {
        const isSelected = link === selectedLink;
        link.classList.toggle('nav-link--active', isSelected);
        if (isSelected) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });

    if (page === 'sensors') {
        void loadSensorChart();
    } else if (page === 'history') {
        void loadHistory();
    } else if (page === 'settings' && currentUserIsAdmin) {
        void loadSettings();
    }

    if (previousPage !== page) {
        window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    }
}

function formatDateTime(value) {
    const date = parseSensorTimestamp(value);

    return date && Number.isFinite(date.getTime())
        ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
        : '--';
}

function getSensorTimestamp(data) {
    const value = data.updated_at ?? data.timestamp ?? data.created_at;
    return parseSensorTimestamp(value);
}

function createChartElement(tagName, attributes = {}, text = null) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tagName);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, String(value)));
    if (text !== null) {
        element.textContent = text;
    }
    return element;
}

function renderSensorChart() {
    const metric = sensorChartMetrics[currentChartMetric];
    const chartWidth = 760;
    const chartHeight = 280;
    const chartBounds = { left: 52, right: 20, top: 20, bottom: 42 };
    const plotWidth = chartWidth - chartBounds.left - chartBounds.right;
    const plotHeight = chartHeight - chartBounds.top - chartBounds.bottom;
    const chartRecords = sensorChartRecords
        .map((record) => {
            const rawValue = metric.fields
                .map((field) => record.data[field])
                .find((value) => value !== null && value !== undefined && value !== '');
            const value = rawValue === undefined ? null : Number(rawValue);
            return { timestamp: record.timestamp, value: Number.isFinite(value) ? value : null };
        })
        .filter((record) => record.value !== null);

    elements.sensorChart.replaceChildren();
    elements.sensorChart.setAttribute('aria-label', `Grafik ${metric.label.toLowerCase()} beberapa waktu terakhir`);
    elements.sensorChartTabs.querySelectorAll('[data-chart-metric]').forEach((button) => {
        const isSelected = button.dataset.chartMetric === currentChartMetric;
        button.classList.toggle('chart-tab--active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });

    if (chartRecords.length === 0) {
        elements.sensorChartStatus.textContent = sensorChartLoaded
            ? `Belum ada data ${metric.label.toLowerCase()} di sensor_history.`
            : 'Buka halaman sensor untuk memuat grafik.';
        if (sensorChartLoaded) {
            elements.sensorChart.append(createChartElement('text', {
                x: chartWidth / 2,
                y: chartHeight / 2,
                'text-anchor': 'middle',
                class: 'sensor-chart-empty',
            }, 'Belum ada data riwayat untuk sensor ini.'));
        }
        return;
    }

    const values = chartRecords.map((record) => record.value);
    let minValue = metric.percentage ? 0 : Math.min(...values);
    let maxValue = metric.percentage ? 100 : Math.max(...values);
    if (minValue === maxValue) {
        minValue = Math.max(0, minValue - 1);
        maxValue += 1;
    } else if (!metric.percentage) {
        const padding = (maxValue - minValue) * 0.15;
        minValue = Math.max(0, minValue - padding);
        maxValue += padding;
    }

    const getX = (index) => chartBounds.left
        + (chartRecords.length === 1 ? plotWidth / 2 : (index / (chartRecords.length - 1)) * plotWidth);
    const getY = (value) => chartBounds.top + ((maxValue - value) / (maxValue - minValue)) * plotHeight;
    const gridLines = 4;
    for (let index = 0; index <= gridLines; index += 1) {
        const ratio = index / gridLines;
        const y = chartBounds.top + ratio * plotHeight;
        const value = maxValue - ratio * (maxValue - minValue);
        elements.sensorChart.append(createChartElement('line', {
            x1: chartBounds.left,
            x2: chartWidth - chartBounds.right,
            y1: y,
            y2: y,
            class: 'sensor-chart-gridline',
        }));
        elements.sensorChart.append(createChartElement('text', {
            x: chartBounds.left - 10,
            y: y + 4,
            'text-anchor': 'end',
            class: 'sensor-chart-axis-label',
        }, formatNumber(value, metric.percentage ? 0 : 1)));
    }

    const points = chartRecords.map((record, index) => `${getX(index)},${getY(record.value)}`);
    const firstPoint = points[0].split(',');
    const lastPoint = points[points.length - 1].split(',');
    elements.sensorChart.append(createChartElement('path', {
        d: `M ${firstPoint[0]} ${chartHeight - chartBounds.bottom} L ${points.join(' L ')} L ${lastPoint[0]} ${chartHeight - chartBounds.bottom} Z`,
        fill: metric.color,
        class: 'sensor-chart-area',
    }));
    elements.sensorChart.append(createChartElement('path', {
        d: `M ${points.join(' L ')}`,
        stroke: metric.color,
        class: 'sensor-chart-line',
    }));

    chartRecords.forEach((record, index) => {
        const point = createChartElement('circle', {
            cx: getX(index),
            cy: getY(record.value),
            r: chartRecords.length > 18 ? 3 : 4,
            fill: metric.color,
            class: 'sensor-chart-point',
            tabindex: 0,
            role: 'graphics-symbol',
            'aria-label': `${formatDateTime(record.timestamp)}: ${formatNumber(record.value)} ${metric.unit}`,
        });
        point.append(createChartElement('title', {}, `${formatDateTime(record.timestamp)} · ${formatNumber(record.value)} ${metric.unit}`));
        elements.sensorChart.append(point);
    });

    const labelIndexes = [...new Set([0, Math.floor((chartRecords.length - 1) / 2), chartRecords.length - 1])];
    labelIndexes.forEach((index) => {
        const record = chartRecords[index];
        const label = record.timestamp
            ? new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(record.timestamp)
            : `Data ${index + 1}`;
        elements.sensorChart.append(createChartElement('text', {
            x: getX(index),
            y: chartHeight - 12,
            'text-anchor': index === 0 ? 'start' : index === chartRecords.length - 1 ? 'end' : 'middle',
            class: 'sensor-chart-axis-label',
        }, label));
    });

    elements.sensorChartStatus.textContent = `${chartRecords.length} titik · ${metric.label} (${metric.unit})`;
}

async function loadSensorChart(force = false) {
    if (sensorChartLoading || (sensorChartLoaded && !force)) {
        return;
    }

    if (!db || !firebaseModules) {
        elements.sensorChartStatus.textContent = firebaseConfigured
            ? 'Menghubungkan ke Firebase...'
            : 'Grafik belum tersedia karena Firebase belum dikonfigurasi.';
        return;
    }

    sensorChartLoading = true;
    elements.sensorChartRefresh.disabled = true;
    elements.sensorChartStatus.textContent = 'Memuat data sensor terbaru...';

    try {
        const sensorQuery = firebaseModules.query(
            firebaseModules.collection(db, 'sensor_history'),
            firebaseModules.orderBy('updated_at', 'desc'),
            firebaseModules.limit(24),
        );
        const snapshot = await firebaseModules.getDocs(sensorQuery);
        sensorChartRecords = snapshot.docs
            .map((documentSnapshot) => {
                const data = documentSnapshot.data();
                return { data, timestamp: getSensorTimestamp(data) };
            })
            .reverse();
        sensorChartLoaded = true;
        renderSensorChart();
    } catch (error) {
        console.error('Firestore sensor chart read failed:', error);
        elements.sensorChartStatus.textContent = 'Grafik gagal dimuat. Periksa koneksi dan Firestore Rules untuk sensor_history.';
    } finally {
        sensorChartLoading = false;
        elements.sensorChartRefresh.disabled = false;
    }
}

function appendHistoryCell(row, value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
}

function renderHistory(snapshot) {
    elements.historyBody.replaceChildren();

    if (snapshot.empty) {
        const row = document.createElement('tr');
        row.className = 'history-empty';
        const cell = document.createElement('td');
        cell.colSpan = 7;
        cell.textContent = 'Belum ada data riwayat sensor.';
        row.append(cell);
        elements.historyBody.append(row);
        elements.historyStatus.textContent = '0 data ditampilkan.';
        return;
    }

    snapshot.forEach((documentSnapshot) => {
        const data = documentSnapshot.data();
        const row = document.createElement('tr');
        const soilMoisture = data.soilPersen ?? data.soil_moisture ?? data.soilMoisture;
        const temperature = data.suhu ?? data.temperature;
        const airHumidity = data.hum ?? data.air_humidity ?? data.airHumidity ?? data.humidity_air ?? data.humidity;
        const sensorStatus = getSensorStatus(soilMoisture, data.status);
        const pumpState = normalizeSwitch(data.statusPompa ?? data.pump_status ?? data.pump);

        appendHistoryCell(row, formatDateTime(data.updated_at ?? data.timestamp ?? data.created_at));
        appendHistoryCell(row, formatNumber(soilMoisture));
        appendHistoryCell(row, formatNumber(temperature));
        appendHistoryCell(row, formatNumber(airHumidity));
        appendHistoryCell(row, sensorStatus.statusLabel === 'STATUS TIDAK DIKETAHUI' ? '--' : sensorStatus.statusLabel);
        appendHistoryCell(row, getModeLabel(data.mode ?? data.system_mode));
        appendHistoryCell(row, pumpState === null
            ? String(data.statusPompa ?? '').trim() || '--'
            : pumpState ? 'ON' : 'OFF');
        elements.historyBody.append(row);
    });

    elements.historyStatus.textContent = `${snapshot.size} data terbaru ditampilkan (maksimal 144).`;
}

async function loadHistory(force = false) {
    if (historyLoading || (historyLoaded && !force)) return;
    if (!db || !firebaseModules) {
        elements.historyStatus.textContent = firebaseConfigured
            ? 'Menghubungkan ke Firebase...'
            : 'Riwayat belum tersedia karena Firebase belum dikonfigurasi.';
        return;
    }

    historyLoading = true;
    elements.historyRefresh.disabled = true;
    elements.historyStatus.textContent = 'Memuat riwayat sensor...';

    try {
        const historyQuery = firebaseModules.query(
            firebaseModules.collection(db, 'sensor_history'),
            firebaseModules.orderBy('updated_at', 'desc'),
            firebaseModules.limit(144),
        );
        const snapshot = await firebaseModules.getDocs(historyQuery);
        renderHistory(snapshot);
        historyLoaded = true;
    } catch (error) {
        console.error('Firestore sensor history read failed:', error);
        elements.historyStatus.textContent = 'Riwayat gagal dimuat. Periksa koneksi dan Firestore Rules untuk sensor_history.';
        showToast('Riwayat sensor gagal dimuat.', true);
    } finally {
        historyLoading = false;
        elements.historyRefresh.disabled = false;
    }
}

async function loadSettings() {
    if (settingsLoading || settingsLoaded || !db || !firebaseModules || !currentUserIsAdmin || !currentUser) return;

    const requestingUser = currentUser;
    settingsLoading = true;
    elements.settingsAccessNote.hidden = false;
    elements.settingsAccessNote.textContent = 'Memuat pengaturan perangkat...';

    try {
        const settingsSnapshot = await firebaseModules.getDoc(
            firebaseModules.doc(db, 'device_settings', 'current'),
        );

        if (currentUser?.uid !== requestingUser.uid || !currentUserIsAdmin) return;

        const settings = settingsSnapshot.exists() ? settingsSnapshot.data() : {};
        const thresholds = settings.thresholds?.soil_moisture ?? {};

        elements.thresholdAman.value = thresholds.aman ?? '';
        elements.thresholdWaspada.value = thresholds.waspada ?? '';
        elements.thresholdKering.value = thresholds.kering ?? '';
        elements.pumpDuration.value = settings.pump_duration_seconds ?? '';
        elements.settingsAccessNote.hidden = true;
        settingsLoaded = true;
    } catch (error) {
        console.error('Firestore device settings read failed:', error);
        elements.settingsAccessNote.textContent = 'Pengaturan gagal dimuat. Periksa koneksi dan Firestore Rules untuk device_settings/current.';
        showToast('Pengaturan perangkat gagal dimuat.', true);
    } finally {
        settingsLoading = false;
        if (currentPage === 'settings'
            && currentUserIsAdmin
            && currentUser
            && currentUser.uid !== requestingUser.uid) {
            void loadSettings();
        }
    }
}

elements.currentDate.textContent = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
}).format(new Date());

elements.alertDismiss.addEventListener('click', () => {
    elements.alert.hidden = true;
});

elements.toastDismiss.addEventListener('click', dismissToast);
elements.enableNotifications.addEventListener('click', () => void requestBrowserNotifications());

elements.menuButton.addEventListener('click', () => {
    const isOpen = elements.sidebar.classList.toggle('sidebar--open');
    elements.sidebarBackdrop.classList.toggle('sidebar-backdrop--open', isOpen);
    elements.menuButton.setAttribute('aria-expanded', String(isOpen));
});

elements.sidebarBackdrop.addEventListener('click', closeSidebar);
elements.sidebar.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeSidebar));
window.addEventListener('hashchange', updatePage);
elements.historyRefresh.addEventListener('click', () => void loadHistory(true));
elements.sensorChartRefresh.addEventListener('click', () => void loadSensorChart(true));
elements.sensorChartTabs.addEventListener('click', (event) => {
    const selectedButton = event.target.closest('[data-chart-metric]');
    if (!selectedButton || !sensorChartMetrics[selectedButton.dataset.chartMetric]) {
        return;
    }

    currentChartMetric = selectedButton.dataset.chartMetric;
    renderSensorChart();
});
updatePage();

elements.settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!currentUser || !currentUserIsAdmin || !db || !firebaseModules) {
        showToast('Akses admin dan koneksi Firebase diperlukan untuk menyimpan pengaturan.', true);
        return;
    }

    const thresholds = {
        aman: elements.thresholdAman.valueAsNumber,
        waspada: elements.thresholdWaspada.valueAsNumber,
        kering: elements.thresholdKering.valueAsNumber,
    };
    const pumpDurationSeconds = elements.pumpDuration.valueAsNumber;

    if (Object.values(thresholds).some((value) => !Number.isFinite(value) || value < 0 || value > 100)
        || !Number.isSafeInteger(pumpDurationSeconds)
        || pumpDurationSeconds < 1) {
        showToast('Isi ambang batas 0–100% dan durasi pompa berupa bilangan detik positif.', true);
        return;
    }

    elements.settingsSave.disabled = true;
    elements.settingsSave.textContent = 'Menyimpan...';

    try {
        const tokenResult = await firebaseModules.getIdTokenResult(currentUser, true);
        if (tokenResult.claims.admin !== true) {
            currentUserIsAdmin = false;
            elements.settingsNavLink.hidden = true;
            elements.settingsForm.hidden = true;
            elements.settingsAccessNote.hidden = false;
            elements.settingsAccessNote.textContent = 'Akun ini tidak memiliki hak admin.';
            showToast('Hak admin tidak aktif. Pengaturan tidak disimpan.', true);
            return;
        }

        await firebaseModules.setDoc(
            firebaseModules.doc(db, 'device_settings', 'current'),
            {
                controller: {
                    algorithm: 'fuzzy_mamdani',
                    input: 'soil_moisture',
                },
                thresholds: {
                    soil_moisture: thresholds,
                },
                pump_duration_seconds: pumpDurationSeconds,
                updated_at: firebaseModules.serverTimestamp(),
                updated_by: currentUser.uid,
            },
            { merge: true },
        );
        settingsLoaded = true;
        showToast('Pengaturan perangkat berhasil disimpan.');
    } catch (error) {
        console.error('Firestore device settings write failed:', error);
        showToast('Pengaturan gagal disimpan. Periksa koneksi dan Firestore Rules untuk device_settings/current.', true);
    } finally {
        elements.settingsSave.disabled = false;
        elements.settingsSave.textContent = 'Simpan pengaturan';
    }
});

elements.loginButton.addEventListener('click', () => {
    elements.loginError.hidden = true;
    elements.loginDialog.showModal();
    elements.loginEmail.focus();
});

elements.closeLogin.addEventListener('click', () => elements.loginDialog.close());
elements.loginDialog.addEventListener('click', (event) => {
    if (event.target === elements.loginDialog) elements.loginDialog.close();
});

elements.pumpLoginButton.addEventListener('click', () => elements.loginButton.click());

elements.loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    elements.loginError.hidden = true;

    if (!firebaseConfigured) {
        elements.loginError.textContent = 'Firebase belum dikonfigurasi. Isi VITE_FIREBASE_* di file .env lalu jalankan ulang Vite.';
        elements.loginError.hidden = false;
        return;
    }

    if (firebaseInitializationFailed) {
        elements.loginError.textContent = 'Firebase gagal dimulai. Periksa konfigurasi lalu muat ulang halaman.';
        elements.loginError.hidden = false;
        return;
    }

    if (!auth || !firebaseModules) {
        elements.loginError.textContent = 'Firebase sedang dihubungkan. Coba login kembali beberapa saat lagi.';
        elements.loginError.hidden = false;
        return;
    }

    elements.loginSubmit.disabled = true;
    elements.loginSubmit.querySelector('span').textContent = 'Memeriksa...';

    try {
        await firebaseModules.signInWithEmailAndPassword(auth, elements.loginEmail.value.trim(), elements.loginPassword.value);
        elements.loginDialog.close();
        elements.loginForm.reset();
        showToast('Berhasil login.');
    } catch (error) {
        console.error('Firebase Authentication login failed:', error);
        elements.loginError.textContent = authErrorMessage(error);
        elements.loginError.hidden = false;
    } finally {
        elements.loginSubmit.disabled = false;
        elements.loginSubmit.querySelector('span').textContent = 'Login';
    }
});

elements.logoutButton.addEventListener('click', async () => {
    if (!auth) return;

    try {
        await firebaseModules.signOut(auth);
        stopSensorFeed();
        showToast('Kamu sudah keluar dari akun.');
    } catch (error) {
        console.error('Firebase Authentication sign-out failed:', error);
        showToast('Gagal keluar. Periksa koneksi lalu coba lagi.', true);
    }
});

elements.btnPumpOn?.addEventListener('click', async () => {
    if (!currentUser) {
        showToast('Silakan login terlebih dahulu untuk menyalakan pompa.', 'warning');
        elements.loginButton?.click();
        return;
    }
    if (currentMode !== 'manual' || !db || currentPumpState === true || isSendingPumpCommand || pendingDeviceCommand) return;
    if (!isDeviceOnline) {
        showToast('Perangkat offline. Perintah pompa tidak dikirim.', 'warning');
        return;
    }

    isSendingPumpCommand = true;
    const command = startDeviceCommand('pump', true);
    try {
        await firebaseModules.setDoc(firebaseModules.doc(db, 'device_controls', 'current'), {
            pump_command: true,
            issued_by: currentUser.email,
            updated_at: firebaseModules.serverTimestamp(),
        }, { merge: true });
        logControlWriteDuration('pompa', command.diagnosticStartedAt, true, true);
        if (pendingDeviceCommand?.id === command.id) {
            showToast('Perintah terkirim, menunggu alat...', 'warning');
        }
    } catch (error) {
        logControlWriteDuration('pompa', command.diagnosticStartedAt, true, false);
        const commandWasPending = resolveDeviceCommand(command, 'failed');
        console.error('Firestore pump command on failed:', error);
        if (commandWasPending) {
            showToast('Perintah gagal dikirim. Pastikan koneksi dan Firestore Rules sudah benar.', true);
        }
    } finally {
        isSendingPumpCommand = false;
        updatePumpControls();
    }
});

elements.btnPumpOff?.addEventListener('click', async () => {
    if (!currentUser) {
        showToast('Silakan login terlebih dahulu untuk mematikan pompa.', 'warning');
        elements.loginButton?.click();
        return;
    }
    if (currentMode !== 'manual' || !db || currentPumpState === false || isSendingPumpCommand || pendingDeviceCommand) return;
    if (!isDeviceOnline) {
        showToast('Perangkat offline. Perintah pompa tidak dikirim.', 'warning');
        return;
    }

    isSendingPumpCommand = true;
    const command = startDeviceCommand('pump', false);
    try {
        await firebaseModules.setDoc(firebaseModules.doc(db, 'device_controls', 'current'), {
            pump_command: false,
            issued_by: currentUser.email,
            updated_at: firebaseModules.serverTimestamp(),
        }, { merge: true });
        logControlWriteDuration('pompa', command.diagnosticStartedAt, false, true);
        if (pendingDeviceCommand?.id === command.id) {
            showToast('Perintah terkirim, menunggu alat...', 'warning');
        }
    } catch (error) {
        logControlWriteDuration('pompa', command.diagnosticStartedAt, false, false);
        const commandWasPending = resolveDeviceCommand(command, 'failed');
        console.error('Firestore pump command off failed:', error);
        if (commandWasPending) {
            showToast('Perintah gagal dikirim. Pastikan koneksi dan Firestore Rules sudah benar.', true);
        }
    } finally {
        isSendingPumpCommand = false;
        updatePumpControls();
    }
});

elements.modeToggle?.addEventListener('change', async () => {
    if (!currentUser) {
        renderMode();
        showToast('Silakan login terlebih dahulu untuk mengubah mode penyiraman.', 'warning');
        elements.loginButton?.click();
        return;
    }

    if (!db || !firebaseModules) {
        renderMode();
        showToast('Koneksi Firebase belum tersedia.', 'error');
        return;
    }

    if (pendingDeviceCommand) {
        renderMode();
        return;
    }
    if (!isDeviceOnline) {
        renderMode();
        showToast('Perangkat offline. Perintah mode tidak dikirim.', 'warning');
        return;
    }

    const targetMode = elements.modeToggle.checked ? 'MANUAL' : 'OTOMATIS';
    const command = startDeviceCommand('mode', normalizeMode(targetMode));

    try {
        await firebaseModules.setDoc(firebaseModules.doc(db, 'device_controls', 'current'), {
            mode_command: targetMode,
            pump_command: false,
            issued_by: currentUser.email,
            updated_at: firebaseModules.serverTimestamp(),
        }, { merge: true });

        logControlWriteDuration('mode', command.diagnosticStartedAt, targetMode, true);
        if (pendingDeviceCommand?.id === command.id) {
            showToast('Perintah terkirim, menunggu alat...', 'warning');
        }
    } catch (error) {
        logControlWriteDuration('mode', command.diagnosticStartedAt, targetMode, false);
        const commandWasPending = resolveDeviceCommand(command, 'failed');
        console.error('Firestore mode command failed:', error);
        if (commandWasPending) {
            showToast('Perintah ubah mode gagal dikirim. Periksa koneksi dan Firestore Rules.', true);
        }
    } finally {
        renderMode();
    }
});

if (elements.pumpButton) {
    elements.pumpButton.addEventListener('click', () => {
        elements.btnPumpOn?.click();
    });
}

const requiredConfig = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.appId,
];

if (requiredConfig.some((value) => !value)) {
    setConnection('Firebase belum dikonfigurasi', 'error');
    showAlert('Tambahkan konfigurasi Firebase ke file .env (VITE_FIREBASE_API_KEY, AUTH_DOMAIN, PROJECT_ID, dan APP_ID), lalu jalankan ulang server Vite.');
    setDeviceConnected(false);
    window.location.replace('/');
} else {
    firebaseConfigured = true;
    setConnection('Menghubungkan ke Firebase', 'waiting');

    void (async () => {
        try {
            const [appSdk, authSdk, firestoreSdk] = await Promise.all([
                import('firebase/app'),
                import('firebase/auth'),
                import('firebase/firestore'),
            ]);

            firebaseModules = { ...authSdk, ...firestoreSdk };
            const app = appSdk.initializeApp(firebaseConfig);
            auth = firebaseModules.getAuth(app);
            db = firebaseModules.getFirestore(app);

            firebaseModules.onAuthStateChanged(auth, async (user) => {
                if (!user) {
                    stopSensorFeed();
                    updateAccount(null);
                    window.location.replace('/');
                    return;
                }

                try {
                    const tokenResult = await firebaseModules.getIdTokenResult(user);
                    if (tokenResult.claims.admin === true) {
                        window.location.replace('/admin');
                        return;
                    }

                    updateAccount(user);
                } catch (error) {
                    console.error('Firebase Authentication role check failed:', error);
                    updateAccount(null);
                    window.location.replace('/');
                }
            }, (error) => {
                console.error('Firebase Authentication state listener failed:', error);
                showAlert('Status login tidak dapat diperiksa. Muat ulang halaman atau periksa koneksi Firebase.');
                window.location.replace('/');
            });

            stopSensorListener = firebaseModules.onSnapshot(firebaseModules.doc(db, 'sensor_data', 'current'), (snapshot) => {
                if (!snapshot.exists()) {
                    sensorListenerFailed = false;
                    setConnection('Menunggu data ESP32', 'waiting');
                    setDeviceConnected(false);
                    resetSensorData();
                    return;
                }

                sensorListenerFailed = false;
                hasSensorDocument = true;
                updateSensorData(snapshot.data());
                elements.alert.hidden = true;
            }, (error) => {
                sensorListenerFailed = true;
                isDeviceOnline = false;
                console.error('Firestore sensor listener failed:', error);
                setConnection('Gagal membaca data', 'error');
                setDeviceConnected(false, 'Gagal membaca data');
                renderMode();
                showAlert('Data sensor tidak dapat dibaca. Periksa koneksi internet serta Firestore Rules untuk sensor_data/current.');
            });
            sensorFreshnessInterval = window.setInterval(renderSensorFreshness, 1000);

            if (currentPage === 'history') {
                void loadHistory();
            } else if (currentPage === 'sensors') {
                void loadSensorChart();
            }
        } catch (error) {
            console.error('Firebase initialization failed:', error);
            firebaseInitializationFailed = true;
            setConnection('Firebase gagal dimulai', 'error');
            showAlert('Firebase tidak dapat dimulai. Periksa kembali konfigurasi VITE_FIREBASE_* di file .env.');
        }
    })();
}
