import { firebaseConfig } from './firebase-config';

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
    toast: document.querySelector('#toast'),
    toastIcon: document.querySelector('#toast-icon'),
    toastMessage: document.querySelector('#toast-message'),
    toastDismiss: document.querySelector('#toast-dismiss'),
};

let userToDeleteId = null;
let userToDeleteName = '';
let toastTimeout = null;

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

function setStatus(message, state = 'waiting') {
    elements.statusLabel.textContent = message;
    elements.status.classList.toggle('admin-status-banner--online', state === 'online');
    elements.status.classList.toggle('admin-status-banner--error', state === 'error');
    elements.statusIndicator.className = `admin-status-indicator admin-status-indicator--${state}`;
    elements.deviceState.classList.toggle('admin-device-state--online', state === 'online');
    elements.deviceState.lastChild.textContent = state === 'online'
        ? ' Terhubung'
        : state === 'error'
            ? ' Perlu perhatian'
            : ' Menunggu';
    elements.connectionValue.textContent = state === 'online' ? 'Terhubung' : state === 'error' ? 'Periksa akses' : 'Menunggu';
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
    const mode = String(data.mode ?? data.system_mode ?? '').trim().toUpperCase();
    const updatedAt = data.updated_at ?? data.timestamp ?? data.created_at;

    elements.soil.textContent = formatNumber(soilMoisture);
    elements.temperature.textContent = formatNumber(temperature);
    elements.humidity.textContent = formatNumber(airHumidity);
    elements.mode.textContent = ['MANUAL', 'MANUAL MODE'].includes(mode)
        ? 'Manual'
        : ['AUTO', 'AUTOMATIC', 'OTOMATIS', 'AUTO MODE'].includes(mode)
            ? 'Otomatis'
            : '--';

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
    setStatus('Node ESP32 terhubung dan mengirim data.', 'online');

    const date = updatedAt && typeof updatedAt.toDate === 'function'
        ? updatedAt.toDate()
        : updatedAt instanceof Date
            ? updatedAt
            : null;
    const formattedDate = date
        ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
        : 'Baru saja';

    elements.updatedAt.textContent = `Data diperbarui ${formattedDate}`;
    elements.footerUpdated.textContent = formattedDate;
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

elements.settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!auth?.currentUser || !firebaseModules) {
        elements.settingsNote.textContent = 'Sesi Admin tidak tersedia. Silakan masuk kembali.';
        elements.settingsNote.hidden = false;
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
        elements.settingsNote.textContent = 'Isi ambang batas 0–100% dan durasi pompa berupa bilangan detik positif.';
        elements.settingsNote.hidden = false;
        return;
    }

    elements.settingsSave.disabled = true;
    elements.settingsSave.textContent = 'Menyimpan...';

    try {
        const user = auth.currentUser;
        const tokenResult = await firebaseModules.getIdTokenResult(user, true);

        if (tokenResult.claims.admin !== true) {
            elements.settingsForm.hidden = true;
            elements.settingsNote.textContent = 'Hak Admin tidak aktif. Pengaturan tidak disimpan.';
            elements.settingsNote.hidden = false;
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
                updated_by: user.uid,
            },
            { merge: true },
        );
        elements.settingsNote.textContent = 'Pengaturan perangkat berhasil disimpan.';
        elements.settingsNote.hidden = false;
    } catch (error) {
        console.error('Firestore device settings write failed:', error);
        elements.settingsNote.textContent = 'Pengaturan gagal disimpan. Periksa koneksi dan Firestore Rules.';
        elements.settingsNote.hidden = false;
    } finally {
        elements.settingsSave.disabled = false;
        elements.settingsSave.textContent = 'Simpan pengaturan';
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
let firebaseModules = null;
let stopSensorListener = null;
let stopFarmerListener = null;
let settingsLoaded = false;
let settingsLoading = false;
let isCreatingFarmer = false;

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
    showSuccessModal(message);
}

elements.addFarmer.addEventListener('click', () => {
    elements.addFarmerForm.reset();
    elements.farmerFeedback.hidden = true;
    elements.farmerFeedback.textContent = '';
    elements.farmerDialog.showModal();
    elements.farmerName.focus();
});

elements.farmerCancel.addEventListener('click', closeFarmerDialog);
elements.farmerClose.addEventListener('click', closeFarmerDialog);
elements.successContinue.addEventListener('click', () => {
    isCreatingFarmer = false;
    window.location.assign(elements.successModal.dataset.loginUrl);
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

    if (!auth?.currentUser || !firebaseModules || !db) {
        showFarmerFeedback('Sesi Admin tidak tersedia. Silakan login kembali.');
        return;
    }

    const name = elements.farmerName.value.trim();
    const email = elements.farmerEmail.value.trim();
    const password = elements.farmerPassword.value;
    let accountCreated = false;
    let profileSaved = false;

    isCreatingFarmer = true;
    elements.farmerFeedback.hidden = true;
    setFarmerFormBusy(true);

    try {
        const tokenResult = await firebaseModules.getIdTokenResult(auth.currentUser, true);

        if (tokenResult.claims.admin !== true) {
            throw new Error('admin/unauthorized');
        }

        const credentials = await firebaseModules.createUserWithEmailAndPassword(auth, email, password);
        accountCreated = true;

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

        await firebaseModules.signOut(auth);
        finishFarmerCreation('Akun Petani berhasil dibuat. Karena alasan keamanan, Admin telah ter-logout. Silakan login kembali sebagai Admin.');
    } catch (error) {
        console.error('Admin farmer account creation failed:', error);

        if (accountCreated) {
            try {
                await firebaseModules.signOut(auth);
            } catch (signOutError) {
                console.error('Firebase sign-out after farmer creation failed:', signOutError);
            }

            finishFarmerCreation(profileSaved
                ? 'Akun Petani berhasil dibuat, tetapi Admin gagal logout. Silakan periksa sesi dan login ulang.'
                : 'Akun Firebase berhasil dibuat, tetapi data petani gagal disimpan. Periksa Firestore Rules dan hubungi pengelola.');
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
                                setStatus('Menunggu pembacaan pertama dari ESP32.', 'waiting');
                                elements.condition.textContent = 'Menunggu data';
                                elements.conditionNote.textContent = 'Belum ada data sensor yang diterima.';
                                elements.soil.textContent = '--';
                                elements.temperature.textContent = '--';
                                elements.humidity.textContent = '--';
                                return;
                            }

                            updateSensorData(snapshot.data());
                        },
                        (error) => {
                            console.error('Firestore sensor data read failed:', error);
                            setStatus('Data sensor tidak dapat dimuat. Periksa Firestore Rules.', 'error');
                        },
                    );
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
