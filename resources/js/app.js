import { firebaseConfig } from './firebase-config';
import { getCurrentLandStatus, getSensorStatus, getSoilCondition } from './sensor-data';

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
    toast: document.querySelector('#toast'),
    toastIcon: document.querySelector('#toast-icon'),
    toastMessage: document.querySelector('#toast-message'),
    toastDismiss: document.querySelector('#toast-dismiss'),
    dangerModal: document.querySelector('#danger-modal'),
    dangerModalMessage: document.querySelector('#danger-modal-message'),
    dangerModalDismiss: document.querySelector('#danger-modal-dismiss'),
    menuButton: document.querySelector('#mobile-menu-button'),
};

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
let toastTimeout = null;
let toastQueue = [];
let authStateVersion = 0;
let previousStatus = null;
let previousWaterLow = false;
let currentPage = 'dashboard';
let historyLoaded = false;
let historyLoading = false;
let settingsLoaded = false;
let settingsLoading = false;
let sensorChartRecords = [];
let sensorChartLoaded = false;
let sensorChartLoading = false;
let currentChartMetric = 'soilPersen';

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
    if ((!elements.toast.hidden && !elements.toast.classList.contains('toast--leaving')) || elements.dangerModal.open) {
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

    if (elements.toast.hidden && !elements.dangerModal.open) {
        displayNextToast();
    }
}

function dismissToast() {
    window.clearTimeout(toastTimeout);
    elements.toast.classList.add('toast--leaving');
    window.setTimeout(displayNextToast, 220);
}

function showDangerModal(message) {
    elements.dangerModalMessage.textContent = message;
    if (!elements.dangerModal.open) {
        elements.dangerModal.showModal();
    }
    elements.dangerModalDismiss.focus();
}

function notifyLandStatusChange(currentStatus, soilMoisture) {
    if (currentStatus === null) {
        return;
    }

    if (previousStatus !== null && currentStatus !== previousStatus) {
        if (currentStatus === 'KERING') {
            showDangerModal(`🚨 BAHAYA KEKERINGAN! Kelembapan tanah mencapai ${formatNumber(soilMoisture)}%. Segera lakukan pengairan!`);
        } else if (currentStatus === 'WASPADA') {
            showToast('⚠️ Peringatan Dini: Kelembapan tanah mulai menurun.', 'warning');
        } else if (currentStatus === 'AMAN') {
            showToast('✅ Lahan Kembali Aman.', 'success');
        }
    }

    previousStatus = currentStatus;
}

function setDeviceConnected(connected) {
    elements.deviceStatus.textContent = connected ? 'Terhubung' : 'Menunggu koneksi';
    elements.sidebarDeviceStatus.textContent = connected ? 'Terhubung' : 'Menunggu koneksi';
    elements.deviceDot.classList.toggle('device-dot--online', connected);
    elements.sidebarDeviceDot.classList.toggle('device-dot--online', connected);
}

function normalizeMode(value) {
    const mode = String(value ?? 'OTOMATIS').trim().toUpperCase();

    if (['MANUAL', 'MANUAL MODE'].includes(mode)) return 'manual';
    if (['AUTO', 'AUTOMATIC', 'OTOMATIS', 'AUTO MODE'].includes(mode)) return 'automatic';

    return null;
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
    const canControl = Boolean(currentUser) && manualMode;

    if (elements.pumpControlsWrapper) {
        elements.pumpControlsWrapper.hidden = !manualMode;
    }
    if (elements.pumpLoginButton) {
        elements.pumpLoginButton.hidden = Boolean(currentUser) || !manualMode;
    }

    if (manualMode) {
        if (elements.btnPumpOn) {
            elements.btnPumpOn.disabled = !canControl || isSendingPumpCommand || currentPumpState === true;
        }
        if (elements.btnPumpOff) {
            elements.btnPumpOff.disabled = !canControl || isSendingPumpCommand || currentPumpState === false;
        }
    } else {
        if (elements.btnPumpOn) elements.btnPumpOn.disabled = true;
        if (elements.btnPumpOff) elements.btnPumpOff.disabled = true;
    }

    if (elements.pumpButton) {
        elements.pumpButton.hidden = !canControl;
        elements.pumpButton.disabled = currentPumpState === true || isSendingPumpCommand;
        elements.pumpButton.querySelector('span')?.replaceChildren(
            document.createTextNode(currentPumpState === true ? 'Pompa sudah menyala' : 'Nyalakan pompa')
        );
    }
}

function updateMode(value) {
    currentMode = normalizeMode(value);
    const label = currentMode === 'manual'
        ? 'Manual'
        : currentMode === 'automatic'
            ? 'OTOMATIS'
            : '--';

    elements.modeValue.textContent = label;
    elements.pumpMode.textContent = label;
    elements.modeIndicator.classList.toggle('mode-indicator--manual', currentMode === 'manual');
    elements.modeIndicator.classList.toggle('mode-indicator--automatic', currentMode === 'automatic');

    if (elements.modeToggle) {
        elements.modeToggle.checked = currentMode === 'manual';
    }

    if (currentMode === 'manual') {
        elements.modeDescription.textContent = 'Kendali pompa tersedia untuk pengguna yang sudah login.';
    } else if (currentMode === 'automatic') {
        elements.modeDescription.textContent = 'Pompa dikendalikan otomatis.';
    } else {
        elements.modeDescription.textContent = 'Mode akan muncul setelah data perangkat diterima.';
    }

    updatePumpControls();
}

function updateSensorData(data) {
    console.log('Data dari Firebase:', data);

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
    const hasWaterPercent = parsedWaterPercent !== null && Number.isFinite(parsedWaterPercent);
    const waterLevel = hasWaterPercent
        ? Math.min(100, Math.max(0, parsedWaterPercent))
        : 0;

    elements.soilValue.textContent = formatNumber(soilMoisture);
    elements.temperature.textContent = formatNumber(temperature);
    elements.airHumidity.textContent = formatNumber(airHumidity);
    elements.waterPercent.textContent = formatNumber(waterPercent);
    elements.waterLevelFill.style.height = `${waterLevel}%`;
    if (hasWaterPercent) {
        elements.waterMeter.setAttribute('aria-valuenow', String(waterLevel));
        elements.waterMeter.setAttribute('aria-valuetext', `${formatNumber(waterPercent)}%`);
    } else {
        elements.waterMeter.removeAttribute('aria-valuenow');
        elements.waterMeter.removeAttribute('aria-valuetext');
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
    if (hasWaterPercent) {
        const waterIsLow = parsedWaterPercent < 20;
        if (waterIsLow && !previousWaterLow) {
            showToast('💧 Cadangan air menipis! Segera isi ulang tandon.', 'water');
        }
        previousWaterLow = waterIsLow;
    }

    const mode = data.mode ?? data.system_mode;
    updateMode(mode);

    const pumpStatus = data.statusPompa ?? data.pump_status ?? data.pump;
    currentPumpState = normalizeSwitch(pumpStatus);
    elements.pumpValue.textContent = currentPumpState === null
        ? String(pumpStatus ?? '').trim() || '--'
        : currentPumpState ? 'ON' : 'OFF';
    elements.pumpIndicator.classList.toggle('pump-indicator--on', currentPumpState === true);
    if (currentMode === 'automatic') {
        elements.pumpDescription.textContent = 'Pompa dikendalikan otomatis.';
    } else {
        elements.pumpDescription.textContent = currentPumpState === true
            ? 'Pompa sedang menyala.'
            : currentPumpState === false
                ? 'Pompa sedang tidak aktif.'
                : 'Status pompa akan muncul setelah data perangkat diterima.';
    }
    updatePumpControls();

    const updatedAt = data.updated_at ?? data.timestamp ?? data.created_at;
    if (updatedAt && typeof updatedAt.toDate === 'function') {
        elements.lastUpdated.textContent = new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(updatedAt.toDate());
    } else if (updatedAt instanceof Date) {
        elements.lastUpdated.textContent = new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(updatedAt);
    } else {
        elements.lastUpdated.textContent = 'Baru saja';
    }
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
    previousStatus = null;
    previousWaterLow = false;
    updatePumpControls();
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
    const date = value && typeof value.toDate === 'function'
        ? value.toDate()
        : value instanceof Date
            ? value
            : typeof value === 'string' || typeof value === 'number'
                ? new Date(value)
                : null;

    return date && Number.isFinite(date.getTime())
        ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
        : '--';
}

function getSensorTimestamp(data) {
    const value = data.updated_at ?? data.timestamp ?? data.created_at;
    if (value && typeof value.toDate === 'function') {
        return value.toDate();
    }

    const timestamp = value instanceof Date ? value : value ? new Date(value) : null;
    return timestamp && Number.isFinite(timestamp.getTime()) ? timestamp : null;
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
        const mode = normalizeMode(data.mode ?? data.system_mode);
        const pumpState = normalizeSwitch(data.statusPompa ?? data.pump_status ?? data.pump);

        appendHistoryCell(row, formatDateTime(data.updated_at ?? data.timestamp ?? data.created_at));
        appendHistoryCell(row, formatNumber(soilMoisture));
        appendHistoryCell(row, formatNumber(temperature));
        appendHistoryCell(row, formatNumber(airHumidity));
        appendHistoryCell(row, sensorStatus.statusLabel === 'STATUS TIDAK DIKETAHUI' ? '--' : sensorStatus.statusLabel);
        appendHistoryCell(row, mode === 'manual' ? 'Manual' : mode === 'automatic' ? 'Otomatis' : '--');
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
elements.dangerModalDismiss.addEventListener('click', () => elements.dangerModal.close());
elements.dangerModal.addEventListener('close', displayNextToast);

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
    if (currentMode !== 'manual' || !db || currentPumpState === true || isSendingPumpCommand) return;

    isSendingPumpCommand = true;
    updatePumpControls();
    const span = elements.btnPumpOn.querySelector('span');
    const originalText = span?.textContent;
    if (span) span.textContent = 'Mengirim...';

    try {
        await firebaseModules.setDoc(firebaseModules.doc(db, 'device_controls', 'current'), {
            pump_command: true,
            issued_by: currentUser.email,
            updated_at: firebaseModules.serverTimestamp(),
        }, { merge: true });
        showToast('Perintah menyalakan pompa berhasil dikirim.');
    } catch (error) {
        console.error('Firestore pump command on failed:', error);
        showToast('Perintah gagal dikirim. Pastikan koneksi dan Firestore Rules sudah benar.', true);
    } finally {
        isSendingPumpCommand = false;
        if (span) span.textContent = originalText || 'Nyalakan Pompa';
        updatePumpControls();
    }
});

elements.btnPumpOff?.addEventListener('click', async () => {
    if (!currentUser) {
        showToast('Silakan login terlebih dahulu untuk mematikan pompa.', 'warning');
        elements.loginButton?.click();
        return;
    }
    if (currentMode !== 'manual' || !db || currentPumpState === false || isSendingPumpCommand) return;

    isSendingPumpCommand = true;
    updatePumpControls();
    const span = elements.btnPumpOff.querySelector('span');
    const originalText = span?.textContent;
    if (span) span.textContent = 'Mengirim...';

    try {
        await firebaseModules.setDoc(firebaseModules.doc(db, 'device_controls', 'current'), {
            pump_command: false,
            issued_by: currentUser.email,
            updated_at: firebaseModules.serverTimestamp(),
        }, { merge: true });
        showToast('Perintah mematikan pompa berhasil dikirim.');
    } catch (error) {
        console.error('Firestore pump command off failed:', error);
        showToast('Perintah gagal dikirim. Pastikan koneksi dan Firestore Rules sudah benar.', true);
    } finally {
        isSendingPumpCommand = false;
        if (span) span.textContent = originalText || 'Matikan Pompa';
        updatePumpControls();
    }
});

elements.modeToggle?.addEventListener('change', async () => {
    if (!currentUser) {
        elements.modeToggle.checked = currentMode === 'manual';
        showToast('Silakan login terlebih dahulu untuk mengubah mode penyiraman.', 'warning');
        elements.loginButton?.click();
        return;
    }

    if (!db || !firebaseModules) {
        elements.modeToggle.checked = currentMode === 'manual';
        showToast('Koneksi Firebase belum tersedia.', 'error');
        return;
    }

    elements.modeToggle.disabled = true;
    const targetMode = elements.modeToggle.checked ? 'MANUAL' : 'OTOMATIS';

    try {
        await firebaseModules.setDoc(firebaseModules.doc(db, 'device_controls', 'current'), {
            mode_command: targetMode,
            issued_by: currentUser.email,
            updated_at: firebaseModules.serverTimestamp(),
        }, { merge: true });

        showToast('Perintah ubah mode berhasil dikirim.');
    } catch (error) {
        console.error('Firestore mode command failed:', error);
        elements.modeToggle.checked = currentMode === 'manual';
        showToast('Perintah ubah mode gagal dikirim. Periksa koneksi dan Firestore Rules.', true);
    } finally {
        elements.modeToggle.disabled = false;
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

            firebaseModules.onSnapshot(firebaseModules.doc(db, 'sensor_data', 'current'), (snapshot) => {
                if (!snapshot.exists()) {
                    setConnection('Menunggu data ESP32', 'waiting');
                    setDeviceConnected(false);
                    resetSensorData();
                    return;
                }

                updateSensorData(snapshot.data());
                setConnection('Terhubung · Live', 'online');
                setDeviceConnected(true);
                elements.alert.hidden = true;
            }, (error) => {
                console.error('Firestore sensor listener failed:', error);
                setConnection('Gagal membaca data', 'error');
                setDeviceConnected(false);
                showAlert('Data sensor tidak dapat dibaca. Periksa koneksi internet serta Firestore Rules untuk sensor_data/current.');
            });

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
