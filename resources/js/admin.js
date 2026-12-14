import { firebaseConfig } from './firebase-config';
import {
    getModeLabel,
    parseSensorTimestamp,
    SENSOR_OFFLINE_THRESHOLD_MS,
} from './sensor-data';

const elements = {
    avatar: document.querySelector('#admin-avatar'),
    addFarmer: document.querySelector('#admin-add-farmer'),
    addFarmerForm: document.querySelector('#admin-farmer-form'),
    farmerCancel: document.querySelector('#admin-farmer-cancel'),
    farmerClose: document.querySelector('#admin-farmer-close'),
    farmerCount: document.querySelector('#admin-farmer-count'),
    farmerCountNote: document.querySelector('#admin-farmer-count-note'),
    farmerActionFeedback: document.querySelector('#admin-farmer-action-feedback'),
    farmerListNote: document.querySelector('#admin-farmer-list-note'),
    farmerTableBody: document.querySelector('#admin-farmer-table-body'),
    farmerDialog: document.querySelector('#admin-farmer-dialog'),
    farmerEmail: document.querySelector('#admin-farmer-email'),
    farmerFeedback: document.querySelector('#admin-farmer-feedback'),
    farmerName: document.querySelector('#admin-farmer-name'),
    farmerPassword: document.querySelector('#admin-farmer-password'),
    farmerSubmit: document.querySelector('#admin-farmer-submit'),
    condition: document.querySelector('#admin-condition'),
    conditionNote: document.querySelector('#admin-condition-note'),
    connectionValue: document.querySelector('#admin-connection-value'),
    deviceState: document.querySelector('#admin-device-state'),
    footerUpdated: document.querySelector('#admin-footer-updated'),
    humidity: document.querySelector('#admin-hum-value'),
    mode: document.querySelector('#admin-mode'),
    pumpDuration: document.querySelector('#admin-pump-duration'),
    settingsForm: document.querySelector('#admin-settings-form'),
    settingsNote: document.querySelector('#admin-settings-note'),
    settingsReset: document.querySelector('#admin-settings-reset'),
    settingsSave: document.querySelector('#admin-settings-save'),
    soil: document.querySelector('#admin-soil-value'),
    status: document.querySelector('#admin-status'),
    statusIndicator: document.querySelector('#admin-status-indicator'),
    statusLabel: document.querySelector('#admin-status-label'),
    thresholdAman: document.querySelector('#admin-threshold-aman'),
    thresholdKering: document.querySelector('#admin-threshold-kering'),
    thresholdWaspada: document.querySelector('#admin-threshold-waspada'),
    temperature: document.querySelector('#admin-temp-value'),
    updatedAt: document.querySelector('#admin-updated-at'),
    userEmail: document.querySelector('#admin-user-email'),
    userName: document.querySelector('#admin-user-name'),
    logout: document.querySelector('#admin-logout'),
    successModal: document.querySelector('#custom-success-modal'),
    successMessage: document.querySelector('#custom-success-message'),
    successContinue: document.querySelector('#custom-success-continue'),
    deleteModal: document.querySelector('#delete-confirmation-modal'),
    deletePetaniName: document.querySelector('#delete-petani-name'),
    cancelDeleteBtn: document.querySelector('#cancel-delete-btn'),
    confirmDeleteBtn: document.querySelector('#confirm-delete-btn'),
    resetModal: document.querySelector('#reset-confirmation-modal'),
    cancelResetBtn: document.querySelector('#cancel-reset-btn'),
    confirmResetBtn: document.querySelector('#confirm-reset-btn'),
    toast: document.querySelector('#toast'),
    toastIcon: document.querySelector('#toast-icon'),
    toastMessage: document.querySelector('#toast-message'),
    toastDismiss: document.querySelector('#toast-dismiss'),
};

let userToDeleteId = null;
let userToDeleteName = '';
let toastTimeout = null;
let latestSensorTimestamp = null;
let hasSensorDocument = false;
let sensorListenerFailed = false;
let sensorFreshnessInterval = null;

function showToast(message, type = 'success') {
    if (!elements.toast) return;
    window.clearTimeout(toastTimeout);
    elements.toast.className = `toast toast--${type}`;
    if (elements.toastMessage) elements.toastMessage.textContent = message;
    elements.toastIcon?.querySelectorAll('.bi').forEach((icon) => {
        icon.hidden = !icon.classList.contains(`toast-icon--${type}`);
    });
    elements.toast.hidden = false;
    elements.toast.classList.remove('toast--leaving');
    elements.toast.classList.add('toast--entering');
    requestAnimationFrame(() => elements.toast?.classList.remove('toast--entering'));
    toastTimeout = window.setTimeout(() => {
        elements.toast?.classList.add('toast--leaving');
        window.setTimeout(() => {
            if (elements.toast) elements.toast.hidden = true;
        }, 220);
    }, 3500);
}

function openDeleteModal(uid, name) {
    userToDeleteId = uid;
    userToDeleteName = name;
    if (elements.deletePetaniName) elements.deletePetaniName.textContent = name;
    if (elements.deleteModal) {
        elements.deleteModal.hidden = false;
        elements.deleteModal.classList.remove('hidden');
        elements.deleteModal.style.display = 'flex';
    }
    elements.cancelDeleteBtn?.focus();
}

function closeDeleteModal() {
    if (elements.deleteModal) {
        elements.deleteModal.hidden = true;
        elements.deleteModal.classList.add('hidden');
        elements.deleteModal.style.display = 'none';
    }
    userToDeleteId = null;
    userToDeleteName = '';
}

function openResetModal() {
    if (elements.resetModal) {
        elements.resetModal.hidden = false;
        elements.resetModal.classList.remove('hidden');
        elements.resetModal.style.display = 'flex';
    }
    elements.cancelResetBtn?.focus();
}

function closeResetModal() {
    if (elements.resetModal) {
        elements.resetModal.hidden = true;
        elements.resetModal.classList.add('hidden');
        elements.resetModal.style.display = 'none';
    }
}

function setStatus(message, state = 'waiting', deviceStatusLabel = null, connectionLabel = null) {
    const defaultDeviceStatus = state === 'online'
        ? 'Terhubung'
        : state === 'error'
            ? 'Perlu perhatian'
            : 'Menunggu';

    elements.statusLabel.textContent = message;
    elements.status.classList.toggle('admin-status-banner--online', state === 'online');
    elements.status.classList.toggle('admin-status-banner--error', state === 'error');
    elements.statusIndicator.className = `admin-status-indicator admin-status-indicator--${state}`;
    elements.deviceState.classList.toggle('admin-device-state--online', state === 'online');
    elements.deviceState.lastChild.textContent = ` ${deviceStatusLabel ?? defaultDeviceStatus}`;
    elements.connectionValue.textContent = connectionLabel
        ?? (state === 'online' ? 'Terhubung' : state === 'error' ? 'Periksa akses' : 'Menunggu');
}

function formatNumber(value) {
    const number = Number(value);

    return value === null || value === undefined || !Number.isFinite(number)
        ? '--'
        : new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(number);
}

function updateSensorData(data) {
    const soilMoisture = data.soilPersen ?? data.soil_moisture ?? data.soilMoisture;
    const airHumidity = data.hum ?? data.air_humidity ?? data.airHumidity ?? data.humidity_air ?? data.humidity;
    const temperature = data.suhu ?? data.temperature;
    const status = String(data.statusLahan ?? data.status ?? '').trim().toUpperCase();
    const updatedAt = data.updated_at ?? data.timestamp ?? data.created_at;
    latestSensorTimestamp = parseSensorTimestamp(updatedAt);

    elements.soil.textContent = formatNumber(soilMoisture);
    elements.temperature.textContent = formatNumber(temperature);
    elements.humidity.textContent = formatNumber(airHumidity);
    elements.mode.textContent = getModeLabel(data.mode ?? data.system_mode);

    const conditionLabels = {
        AMAN: ['Aman', 'Kondisi lahan berada dalam rentang aman.'],
        ERROR: ['Error', 'Perangkat melaporkan adanya masalah.'],
        KERING: ['Kering', 'Kelembapan lahan berada di bawah ambang aman.'],
        WASPADA: ['Waspada', 'Periksa kondisi lahan dan parameter irigasi.'],
    };
    const [conditionLabel, conditionNote] = conditionLabels[status] ?? ['Menunggu', 'Data kondisi akan tampil saat perangkat tersambung.'];

    elements.condition.textContent = conditionLabel;
    elements.condition.className = `admin-condition-chip admin-condition-chip--${status.toLowerCase() || 'waiting'}`;
    elements.conditionNote.textContent = conditionNote;
    renderSensorFreshness();
}

function renderSensorFreshness() {
    if (sensorListenerFailed || !hasSensorDocument) return;

    if (!latestSensorTimestamp) {
        setStatus('Waktu data sensor tidak tersedia.', 'waiting', 'Waktu tidak tersedia', 'Tidak diketahui');
        elements.updatedAt.textContent = 'Waktu data tidak tersedia';
        elements.footerUpdated.textContent = 'Waktu data tidak tersedia';
        return;
    }

    const ageMs = Date.now() - latestSensorTimestamp.getTime();
    const ageSeconds = Math.max(0, Math.floor(ageMs / 1000));
    const isOnline = ageMs <= SENSOR_OFFLINE_THRESHOLD_MS;
    const formattedDate = new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(latestSensorTimestamp);

    if (isOnline) {
        setStatus('Node ESP32 terhubung dan mengirim data.', 'online');
        elements.updatedAt.textContent = `Data diperbarui ${formattedDate}`;
        elements.footerUpdated.textContent = formattedDate;
        return;
    }

    const lastSeen = `Data terakhir ${ageSeconds} detik lalu`;
    setStatus(`Node ESP32 offline. ${lastSeen}.`, 'waiting', `Offline · ${ageSeconds} detik lalu`, 'Offline');
    elements.updatedAt.textContent = lastSeen;
    elements.footerUpdated.textContent = lastSeen;
}

elements.logout.addEventListener('click', async () => {
    if (!auth || !firebaseModules) {
        return;
    }

    elements.logout.disabled = true;

    try {
        await firebaseModules.signOut(auth);
        window.location.assign('/');
    } catch (error) {
        console.error('Firebase Authentication sign-out failed:', error);
        elements.logout.disabled = false;
        setStatus('Gagal keluar. Periksa koneksi lalu coba lagi.', 'error');
    }
});

const DEFAULT_DEVICE_SETTINGS = {
    thresholds: {
        aman: 80,
        waspada: 60,
        kering: 35,
    },
    pumpDurationSeconds: 10,
};

function showSettingsError(message) {
    elements.settingsNote.textContent = message;
    elements.settingsNote.hidden = false;
    showToast(message, 'error');
}

async function saveDeviceSettings(thresholds, pumpDurationSeconds, successMessage) {
    if (!auth?.currentUser || !firebaseModules) {
        showSettingsError('Sesi Admin tidak tersedia. Silakan masuk kembali.');
        return false;
    }

    elements.settingsSave.disabled = true;
    if (elements.settingsReset) elements.settingsReset.disabled = true;

    try {
        const user = auth.currentUser;
        const tokenResult = await firebaseModules.getIdTokenResult(user, true);

        if (tokenResult.claims.admin !== true) {
            elements.settingsForm.hidden = true;
            showSettingsError('Hak Admin tidak aktif. Pengaturan tidak disimpan.');
            return false;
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
                updated_by: user.uid,
            },
            { merge: true },
        );

        elements.settingsNote.textContent = successMessage;
        elements.settingsNote.hidden = false;
        showToast(successMessage, 'success');
        return true;
    } catch (error) {
        console.error('Firestore device settings write failed:', error);
        showSettingsError('Pengaturan gagal disimpan. Periksa koneksi dan Firestore Rules.');
        return false;
    } finally {
        elements.settingsSave.disabled = false;
        if (elements.settingsReset) elements.settingsReset.disabled = false;
    }
}

elements.settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const thresholds = {
        aman: elements.thresholdAman.valueAsNumber,
        waspada: elements.thresholdWaspada.valueAsNumber,
        kering: elements.thresholdKering.valueAsNumber,
    };
    const pumpDurationSeconds = elements.pumpDuration.valueAsNumber;

    // Validasi rentang nilai kelembapan tanah (0-100%)
    if (Object.values(thresholds).some((value) => !Number.isFinite(value) || value < 0 || value > 100)) {
        showSettingsError('Validasi Gagal: Nilai ambang batas kelembapan tanah harus berada di antara 0% hingga 100%.');
        return;
    }

    // Validasi urutan ketat: Kering < Waspada < Aman
    if (!(thresholds.kering < thresholds.waspada && thresholds.waspada < thresholds.aman)) {
        showSettingsError('Validasi Gagal: Nilai Kering harus lebih kecil dari Waspada, dan Waspada harus lebih kecil dari Aman');
        return;
    }

    // Validasi durasi nyala pompa: 10 hingga 60 detik
    if (!Number.isSafeInteger(pumpDurationSeconds) || pumpDurationSeconds < 10 || pumpDurationSeconds > 60) {
        showSettingsError('Validasi Gagal: Durasi pompa harus berupa bilangan bulat antara 10 dan 60 detik.');
        return;
    }

    elements.settingsSave.textContent = 'Menyimpan...';
    await saveDeviceSettings(thresholds, pumpDurationSeconds, 'Pengaturan perangkat berhasil disimpan.');
    elements.settingsSave.textContent = 'Simpan pengaturan';
});

elements.settingsReset?.addEventListener('click', () => {
    openResetModal();
});

elements.cancelResetBtn?.addEventListener('click', () => {
    closeResetModal();
});

elements.resetModal?.addEventListener('click', (event) => {
    if (event.target === elements.resetModal && !elements.confirmResetBtn?.disabled) {
        closeResetModal();
    }
});

elements.confirmResetBtn?.addEventListener('click', async () => {
    const confirmLabel = elements.confirmResetBtn.querySelector('span');
    elements.confirmResetBtn.disabled = true;
    if (elements.cancelResetBtn) elements.cancelResetBtn.disabled = true;
    if (confirmLabel) confirmLabel.textContent = 'Mereset...';

    try {
        const { thresholds, pumpDurationSeconds } = DEFAULT_DEVICE_SETTINGS;
        const saved = await saveDeviceSettings(
            thresholds,
            pumpDurationSeconds,
            'Pengaturan berhasil dikembalikan ke standar pabrik.',
        );

        if (saved) {
            elements.thresholdKering.value = String(thresholds.kering);
            elements.thresholdWaspada.value = String(thresholds.waspada);
            elements.thresholdAman.value = String(thresholds.aman);
            elements.pumpDuration.value = String(pumpDurationSeconds);
        }
        closeResetModal();
    } finally {
        elements.confirmResetBtn.disabled = false;
        if (elements.cancelResetBtn) elements.cancelResetBtn.disabled = false;
        if (confirmLabel) confirmLabel.textContent = 'Ya, Reset';
    }
});

const requiredConfig = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.appId,
];

let auth = null;
let db = null;
let firebaseAppSdk = null;
let firebaseModules = null;
let stopSensorListener = null;
let stopFarmerListener = null;
let settingsLoaded = false;
let settingsLoading = false;
let isCreatingFarmer = false;

function getFarmerAuth() {
    const secondaryApp = firebaseAppSdk.getApps().find((firebaseApp) => firebaseApp.name === 'sekunder')
        ?? firebaseAppSdk.initializeApp(firebaseConfig, 'sekunder');

    return firebaseModules.getAuth(secondaryApp);
}

function renderFarmerList(snapshot) {
    elements.farmerTableBody.replaceChildren();
    elements.farmerCount.textContent = new Intl.NumberFormat('id-ID').format(snapshot.size);
    elements.farmerCountNote.textContent = 'Akun dengan role Petani';

    if (snapshot.empty) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.className = 'admin-farmer-empty';
        cell.colSpan = 3;
        cell.textContent = 'Belum ada akun Petani terdaftar.';
        row.append(cell);
        elements.farmerTableBody.append(row);
        elements.farmerListNote.textContent = '0 Petani';
        return;
    }

    snapshot.forEach((farmerDocument) => {
        const farmer = farmerDocument.data();
        const row = document.createElement('tr');
        const nameCell = document.createElement('td');
        const emailCell = document.createElement('td');
        const actionCell = document.createElement('td');
        const deleteButton = document.createElement('button');

        nameCell.textContent = farmer.name || farmer.email || 'Petani';
        emailCell.textContent = farmer.email || '—';
        deleteButton.className = 'admin-farmer-delete';
        deleteButton.type = 'button';
        deleteButton.dataset.deleteFarmer = farmerDocument.id;
        deleteButton.dataset.farmerName = farmer.name || farmer.email || 'Petani';
        deleteButton.textContent = 'Hapus';
        deleteButton.setAttribute('aria-label', `Hapus akun Petani ${deleteButton.dataset.farmerName}`);
        actionCell.append(deleteButton);
        row.append(nameCell, emailCell, actionCell);
        elements.farmerTableBody.append(row);
    });

    elements.farmerListNote.textContent = `${new Intl.NumberFormat('id-ID').format(snapshot.size)} Petani`;
}

function listenForFarmers() {
    stopFarmerListener?.();

    const farmersQuery = firebaseModules.query(
        firebaseModules.collection(db, 'users'),
        firebaseModules.where('role', 'in', ['petani', 'farmer']),
    );

    stopFarmerListener = firebaseModules.onSnapshot(
        farmersQuery,
        renderFarmerList,
        (error) => {
            console.error('Firestore farmer list read failed:', error);
            elements.farmerCount.textContent = '--';
            elements.farmerCountNote.textContent = 'Gagal memuat. Periksa Firestore Rules.';
            elements.farmerListNote.textContent = 'Daftar Petani tidak dapat dimuat.';
            elements.farmerTableBody.replaceChildren();
        },
    );
}

function showFarmerFeedback(message) {
    elements.farmerFeedback.textContent = message;
    elements.farmerFeedback.hidden = false;
}

function setFarmerFormBusy(isBusy) {
    elements.farmerSubmit.disabled = isBusy;
    elements.farmerSubmit.textContent = isBusy ? 'Menyimpan...' : 'Simpan';
    elements.farmerCancel.disabled = isBusy;
    elements.farmerClose.disabled = isBusy;
}

function showSuccessModal(message) {
    elements.successMessage.textContent = message;
    elements.successModal.hidden = false;
    elements.successModal.style.display = 'flex';
    elements.successContinue.focus();
}

function closeFarmerDialog() {
    elements.farmerDialog.close();
    elements.addFarmerForm.reset();
    elements.farmerFeedback.hidden = true;
    elements.farmerFeedback.textContent = '';
}

function finishFarmerCreation(message) {
    closeFarmerDialog();
    setFarmerFormBusy(false);
    isCreatingFarmer = false;
    showSuccessModal(message);
}

elements.addFarmer.addEventListener('click', () => {
    elements.addFarmerForm.reset();
    setFarmerFormBusy(false);
    elements.farmerFeedback.hidden = true;
    elements.farmerFeedback.textContent = '';
    elements.farmerDialog.showModal();
    elements.farmerName.focus();
});

elements.farmerCancel.addEventListener('click', closeFarmerDialog);
elements.farmerClose.addEventListener('click', closeFarmerDialog);
elements.successContinue.addEventListener('click', () => {
    elements.successModal.hidden = true;
    elements.successModal.style.display = 'none';
});

elements.farmerTableBody.addEventListener('click', async (event) => {
    const deleteButton = event.target instanceof Element
        ? event.target.closest('[data-delete-farmer]')
        : null;
    if (!deleteButton) {
        return;
    }

    const farmerUid = deleteButton.dataset.deleteFarmer;
    const farmerName = deleteButton.dataset.farmerName;

    if (farmerUid === auth?.currentUser?.uid) {
        showToast('Akun Admin yang sedang digunakan tidak dapat dihapus dari daftar Petani.', 'error');
        return;
    }

    openDeleteModal(farmerUid, farmerName);
});

elements.cancelDeleteBtn?.addEventListener('click', closeDeleteModal);
elements.toastDismiss?.addEventListener('click', () => {
    window.clearTimeout(toastTimeout);
    elements.toast?.classList.add('toast--leaving');
    window.setTimeout(() => {
        if (elements.toast) elements.toast.hidden = true;
    }, 220);
});
elements.deleteModal?.addEventListener('click', (event) => {
    if (event.target === elements.deleteModal) {
        closeDeleteModal();
    }
});

elements.confirmDeleteBtn?.addEventListener('click', async () => {
    if (!userToDeleteId || !auth?.currentUser || !firebaseModules || !db) {
        showToast('Sesi Admin tidak tersedia. Silakan login kembali.', 'error');
        closeDeleteModal();
        return;
    }

    const targetUid = userToDeleteId;
    const targetName = userToDeleteName;

    elements.confirmDeleteBtn.disabled = true;
    if (elements.cancelDeleteBtn) elements.cancelDeleteBtn.disabled = true;
    elements.confirmDeleteBtn.innerHTML = '<span>Menghapus...</span>';

    try {
        const tokenResult = await firebaseModules.getIdTokenResult(auth.currentUser, true);
        if (tokenResult.claims.admin !== true) {
            throw new Error('admin/unauthorized');
        }

        const farmerReference = firebaseModules.doc(db, 'users', targetUid);
        const farmerSnapshot = await firebaseModules.getDoc(farmerReference);
        if (!farmerSnapshot.exists() || !['petani', 'farmer'].includes(farmerSnapshot.data().role)) {
            throw new Error('farmer/not-found');
        }

        await firebaseModules.deleteDoc(farmerReference);
        closeDeleteModal();
        showToast(`Data Petani "${targetName}" berhasil dihapus.`, 'success');
    } catch (error) {
        console.error('Firestore farmer document deletion failed:', error);
        const message = error.message === 'admin/unauthorized'
            ? 'Akun ini tidak memiliki hak Admin untuk menghapus Petani.'
            : error.message === 'farmer/not-found'
                ? 'Data Petani sudah dihapus atau tidak lagi terdaftar sebagai Petani.'
                : 'Data Petani gagal dihapus. Periksa koneksi dan Firestore Rules.';
        showToast(message, 'error');
        closeDeleteModal();
    } finally {
        if (elements.confirmDeleteBtn) {
            elements.confirmDeleteBtn.disabled = false;
            elements.confirmDeleteBtn.innerHTML = '<i class="bi bi-trash" aria-hidden="true"></i><span>Ya, Hapus</span>';
        }
        if (elements.cancelDeleteBtn) elements.cancelDeleteBtn.disabled = false;
    }
});

elements.addFarmerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (isCreatingFarmer) {
        return;
    }

    if (!auth?.currentUser || !firebaseAppSdk || !firebaseModules || !db) {
        showFarmerFeedback('Sesi Admin tidak tersedia. Silakan login kembali.');
        return;
    }

    const name = elements.farmerName.value.trim();
    const email = elements.farmerEmail.value.trim();
    const password = elements.farmerPassword.value;
    let accountCreated = false;
    let profileSaved = false;
    let farmerAuth = null;
    let farmerAuthSignedOut = false;

    isCreatingFarmer = true;
    elements.farmerFeedback.hidden = true;
    setFarmerFormBusy(true);

    try {
        const tokenResult = await firebaseModules.getIdTokenResult(auth.currentUser, true);

        if (tokenResult.claims.admin !== true) {
            throw new Error('admin/unauthorized');
        }

        farmerAuth = getFarmerAuth();
        const credentials = await firebaseModules.createUserWithEmailAndPassword(farmerAuth, email, password);
        accountCreated = true;

        try {
            await firebaseModules.signOut(farmerAuth);
            farmerAuthSignedOut = true;
        } catch (signOutError) {
            console.error('Firebase sign-out for the secondary farmer auth failed:', signOutError);
        }

        await firebaseModules.setDoc(
            firebaseModules.doc(db, 'users', credentials.user.uid),
            {
                email: credentials.user.email,
                name,
                role: 'petani',
                createdAt: firebaseModules.serverTimestamp(),
            },
        );
        profileSaved = true;

        finishFarmerCreation(farmerAuthSignedOut
            ? 'Akun Petani berhasil dibuat. Sesi Admin tetap aktif.'
            : 'Akun dan profil Petani berhasil dibuat, tetapi sesi Auth sekunder gagal ditutup. Sesi Admin tetap aktif.');
    } catch (error) {
        console.error('Admin farmer account creation failed:', error);

        if (accountCreated) {
            try {
                if (farmerAuth?.currentUser) {
                    await firebaseModules.signOut(farmerAuth);
                }
                farmerAuthSignedOut = true;
            } catch (signOutError) {
                console.error('Firebase sign-out after farmer creation failed:', signOutError);
            }

            if (profileSaved) {
                finishFarmerCreation(farmerAuthSignedOut
                    ? 'Akun Petani berhasil dibuat. Sesi Admin tetap aktif.'
                    : 'Akun dan profil Petani berhasil dibuat, tetapi sesi Auth sekunder belum dapat ditutup. Sesi Admin tetap aktif.');
                return;
            }

            isCreatingFarmer = false;
            setFarmerFormBusy(false);
            elements.farmerSubmit.disabled = true;
            elements.farmerSubmit.textContent = 'Profil belum tersimpan';
            showFarmerFeedback(`Akun Firebase untuk ${email} sudah dibuat, tetapi profilnya gagal disimpan ke Firestore. Akun belum akan muncul di daftar Petani. Periksa Firestore Rules atau hubungi pengelola; jangan mencoba membuat akun dengan email ini lagi.`);
            return;
        }

        isCreatingFarmer = false;
        showFarmerFeedback(error.message === 'admin/unauthorized'
            ? 'Akun ini tidak memiliki hak Admin untuk menambahkan Petani.'
            : error.code?.startsWith('auth/')
                ? authErrorMessage(error)
                : 'Akun gagal dibuat. Periksa koneksi dan Firestore Rules, lalu coba lagi.');
        setFarmerFormBusy(false);
    }
});

function authErrorMessage(error) {
    const messages = {
        'auth/email-already-in-use': 'Email ini sudah terdaftar.',
        'auth/invalid-email': 'Format email tidak valid.',
        'auth/network-request-failed': 'Koneksi terganggu. Periksa internet lalu coba lagi.',
        'auth/weak-password': 'Password terlalu lemah. Gunakan minimal 8 karakter.',
    };

    return messages[error.code] ?? 'Akun gagal dibuat. Periksa data lalu coba lagi.';
}

async function loadAdminSettings(db, user) {
    if (settingsLoaded || settingsLoading) {
        return;
    }

    settingsLoading = true;
    elements.settingsNote.textContent = 'Memuat pengaturan perangkat...';

    try {
        const settingsSnapshot = await firebaseModules.getDoc(
            firebaseModules.doc(db, 'device_settings', 'current'),
        );

        if (auth.currentUser?.uid !== user.uid) {
            return;
        }

        const settings = settingsSnapshot.exists() ? settingsSnapshot.data() : {};
        const thresholds = settings.thresholds?.soil_moisture ?? {};

        elements.thresholdAman.value = thresholds.aman ?? '';
        elements.thresholdWaspada.value = thresholds.waspada ?? '';
        elements.thresholdKering.value = thresholds.kering ?? '';
        elements.pumpDuration.value = settings.pump_duration_seconds ?? '';
        elements.settingsNote.hidden = true;
        elements.settingsForm.hidden = false;
        settingsLoaded = true;
    } catch (error) {
        console.error('Firestore device settings read failed:', error);
        elements.settingsNote.textContent = 'Pengaturan gagal dimuat. Periksa Firestore Rules untuk device_settings/current.';
    } finally {
        settingsLoading = false;
    }
}

if (requiredConfig.some((value) => !value)) {
    setStatus('Firebase belum dikonfigurasi. Periksa konfigurasi aplikasi.', 'error');
    window.location.replace('/');
} else {
    void (async () => {
        try {
            const [appSdk, authSdk, firestoreSdk] = await Promise.all([
                import('firebase/app'),
                import('firebase/auth'),
                import('firebase/firestore'),
            ]);
            firebaseAppSdk = appSdk;
            const app = appSdk.initializeApp(firebaseConfig);
            firebaseModules = { ...authSdk, ...firestoreSdk };
            auth = firebaseModules.getAuth(app);
            db = firebaseModules.getFirestore(app);

            firebaseModules.onAuthStateChanged(auth, async (user) => {
                if (isCreatingFarmer) {
                    return;
                }

                if (!user) {
                    window.location.replace('/');
                    return;
                }

                try {
                    const tokenResult = await firebaseModules.getIdTokenResult(user);
                    if (tokenResult.claims.admin !== true) {
                        window.location.replace('/petani');
                        return;
                    }

                    const displayName = user.displayName || user.email || 'Administrator';
                    elements.userName.textContent = user.displayName || 'Administrator';
                    elements.userEmail.textContent = user.email || '';
                    elements.avatar.textContent = displayName.charAt(0).toUpperCase();
                    listenForFarmers();
                    stopSensorListener?.();
                    stopSensorListener = firebaseModules.onSnapshot(
                        firebaseModules.doc(db, 'sensor_data', 'current'),
                        (snapshot) => {
                            if (!snapshot.exists()) {
                                sensorListenerFailed = false;
                                hasSensorDocument = false;
                                latestSensorTimestamp = null;
                                setStatus('Menunggu pembacaan pertama dari ESP32.', 'waiting');
                                elements.condition.textContent = 'Menunggu data';
                                elements.conditionNote.textContent = 'Belum ada data sensor yang diterima.';
                                elements.soil.textContent = '--';
                                elements.temperature.textContent = '--';
                                elements.humidity.textContent = '--';
                                return;
                            }

                            sensorListenerFailed = false;
                            hasSensorDocument = true;
                            updateSensorData(snapshot.data());
                        },
                        (error) => {
                            sensorListenerFailed = true;
                            console.error('Firestore sensor data read failed:', error);
                            setStatus('Data sensor tidak dapat dimuat. Periksa Firestore Rules.', 'error');
                        },
                    );
                    if (sensorFreshnessInterval === null) {
                        sensorFreshnessInterval = window.setInterval(renderSensorFreshness, 1000);
                    }
                    void loadAdminSettings(db, user);
                } catch (error) {
                    console.error('Firebase Authentication admin check failed:', error);
                    setStatus('Hak Admin tidak dapat diverifikasi.', 'error');
                    window.location.replace('/');
                }
            }, (error) => {
                console.error('Firebase Authentication state listener failed:', error);
                setStatus('Status akun tidak dapat diperiksa.', 'error');
                window.location.replace('/');
            });
        } catch (error) {
            console.error('Firebase admin dashboard initialization failed:', error);
            setStatus('Firebase gagal dimulai. Periksa konfigurasi aplikasi.', 'error');
            window.location.replace('/');
        }
    })();
}
