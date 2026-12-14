<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#153b2a">
    <link rel="icon" type="image/png" href="{{ asset('padi_mikro.png') }}">
    <title>Dashboard Admin | PADI-MIKRO</title>
    <meta name="description" content="Panel admin untuk memantau perangkat dan sistem PADI-MIKRO.">
    @fonts
    @vite(['resources/css/app.css', 'resources/js/admin.js'])
</head>
<body class="admin-page">
    <a class="skip-link" href="#admin-main">Lewati ke konten utama</a>
    <div class="admin-shell">
        <header class="admin-topbar">
            <a class="admin-brand" href="{{ route('admin.dashboard') }}" aria-label="PADI-MIKRO Admin">
                <span class="admin-brand-mark" aria-hidden="true">
                    <img src="{{ asset('padi_mikro.png') }}" alt="" class="size-7 object-contain">
                </span>
                <span><strong>PADI-MIKRO</strong><small>PANEL ADMIN</small></span>
            </a>
            <div class="admin-topbar-actions">
                <span class="admin-role-badge"><span aria-hidden="true"></span> Administrator</span>
                <div class="admin-account">
                    <span class="admin-avatar" id="admin-avatar">A</span>
                    <span class="admin-account-copy"><strong id="admin-user-name">Memuat akun...</strong><small id="admin-user-email"></small></span>
                </div>
                <button class="admin-logout" id="admin-logout" type="button">Keluar</button>
            </div>
        </header>

        <main class="admin-main" id="admin-main">
            <div class="admin-heading">
                <div class="admin-heading-copy">
                    <span class="admin-eyebrow"><span></span> RINGKASAN SISTEM</span>
                    <h1>Dashboard <em>Admin</em></h1>
                    <p>Pantau status perangkat dan kondisi lahan secara menyeluruh.</p>
                </div>
                <div class="admin-heading-actions">
                    <a class="admin-farmer-link" href="#admin-settings">
                        Kelola perangkat <i class="bi bi-arrow-down-right" aria-hidden="true"></i>
                    </a>
                    <button class="admin-primary-button" id="admin-add-farmer" type="button">
                        <i class="bi bi-person-plus" aria-hidden="true"></i>
                        <span>Tambah Petani</span>
                    </button>
                </div>
            </div>

            <div class="admin-status-banner" id="admin-status" role="status" aria-live="polite">
                <span class="admin-status-indicator" id="admin-status-indicator"></span>
                <span id="admin-status-label">Menghubungkan ke perangkat...</span>
                <span class="admin-status-time" id="admin-updated-at">Memeriksa data terbaru</span>
            </div>

            <section class="admin-metrics" aria-label="Ringkasan kondisi lahan">
                <article class="admin-metric-card">
                    <div class="admin-metric-icon admin-metric-icon--farmers" aria-hidden="true"><i class="bi bi-people"></i></div>
                    <span>Total Petani Terdaftar</span>
                    <strong><span id="admin-farmer-count" aria-live="polite">--</span></strong>
                    <small class="admin-metric-note" id="admin-farmer-count-note" role="status">Memuat jumlah petani...</small>
                </article>
                <article class="admin-metric-card">
                    <div class="admin-metric-icon admin-metric-icon--soil" aria-hidden="true"><i class="bi bi-moisture"></i></div>
                    <span>Kelembapan tanah</span>
                    <strong><span id="admin-soil-value">--</span><small>%</small></strong>
                    <small class="admin-metric-note">Pembacaan sensor terakhir</small>
                </article>
                <article class="admin-metric-card">
                    <div class="admin-metric-icon admin-metric-icon--temp" aria-hidden="true"><i class="bi bi-thermometer-half"></i></div>
                    <span>Suhu lingkungan</span>
                    <strong><span id="admin-temp-value">--</span><small>°C</small></strong>
                    <small class="admin-metric-note">Data dari node ESP32</small>
                </article>
                <article class="admin-metric-card">
                    <div class="admin-metric-icon admin-metric-icon--humidity" aria-hidden="true"><i class="bi bi-droplet-half"></i></div>
                    <span>Kelembapan udara</span>
                    <strong><span id="admin-hum-value">--</span><small>%</small></strong>
                    <small class="admin-metric-note">Data dari node ESP32</small>
                </article>
            </section>

            <section class="admin-panel admin-farmer-list-panel" aria-labelledby="admin-farmer-list-title">
                <div class="admin-panel-heading">
                    <div>
                        <span class="admin-panel-overline">MANAJEMEN AKUN</span>
                        <h2 id="admin-farmer-list-title">Daftar Petani</h2>
                    </div>
                    <span class="admin-farmer-list-note" id="admin-farmer-list-note" role="status" aria-live="polite">
                        Memuat daftar Petani...
                    </span>
                </div>
                <div class="admin-farmer-table-wrap">
                    <table class="admin-farmer-table">
                        <thead>
                            <tr>
                                <th scope="col">Nama</th>
                                <th scope="col">Email</th>
                                <th scope="col">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="admin-farmer-table-body">
                            <tr><td class="admin-farmer-empty" colspan="3">Memuat daftar Petani...</td></tr>
                        </tbody>
                    </table>
                </div>
                <p class="admin-farmer-action-feedback" id="admin-farmer-action-feedback" role="status" aria-live="polite" hidden></p>
            </section>

            <section class="admin-lower-grid">
                <article class="admin-panel admin-condition-panel">
                    <div class="admin-panel-heading">
                        <div><span class="admin-panel-overline">KONDISI LAHAN</span><h2>Status pemantauan</h2></div>
                        <span class="admin-condition-chip" id="admin-condition">Memuat</span>
                    </div>
                    <div class="admin-condition-visual" aria-hidden="true">
                        <span class="admin-orbit admin-orbit--one"></span>
                        <span class="admin-orbit admin-orbit--two"></span>
                        <span class="admin-plant">
                            <i class="bi bi-flower1" aria-hidden="true"></i>
                        </span>
                    </div>
                    <p id="admin-condition-note">Data kondisi akan tampil saat perangkat tersambung.</p>
                </article>

                <article class="admin-panel admin-device-panel">
                    <div class="admin-panel-heading">
                        <div><span class="admin-panel-overline">PERANGKAT IoT</span><h2>Node ESP32</h2></div>
                        <span class="admin-device-state" id="admin-device-state"><span></span> Menunggu</span>
                    </div>
                    <div class="admin-device-row">
                        <span class="admin-device-icon" aria-hidden="true"><i class="bi bi-cpu"></i></span>
                        <span><strong>Status koneksi</strong><small>Sensor utama lahan</small></span>
                        <strong class="admin-device-value" id="admin-connection-value">--</strong>
                    </div>
                    <div class="admin-device-row">
                        <span class="admin-device-icon admin-device-icon--water" aria-hidden="true"><i class="bi bi-water"></i></span>
                        <span><strong>Mode irigasi</strong><small>Pengaturan sistem aktif</small></span>
                        <strong class="admin-device-value" id="admin-mode">--</strong>
                    </div>
                    <a class="admin-settings-link" href="#admin-settings">
                        Kelola pengaturan perangkat <i class="bi bi-arrow-right" aria-hidden="true"></i>
                    </a>
                </article>
            </section>

            <section class="admin-panel admin-settings-panel" id="admin-settings" aria-labelledby="admin-settings-title">
                <div class="admin-panel-heading">
                    <div><span class="admin-panel-overline">KONFIGURASI IoT</span><h2 id="admin-settings-title">Pengaturan perangkat</h2></div>
                </div>
                <p class="admin-settings-note" id="admin-settings-note" role="status">Memeriksa akses Admin dan memuat parameter perangkat...</p>
                <form class="admin-settings-form" id="admin-settings-form" hidden>
                    <p class="admin-settings-description">Atur ambang kelembapan dan durasi pompa yang digunakan oleh perangkat.</p>
                    <div class="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-800" role="note">
                        <i class="bi bi-info-circle-fill mt-0.5 text-sm text-sky-600" aria-hidden="true"></i>
                        <span>Perubahan akan disinkronkan ke perangkat ESP32 secara otomatis dalam waktu maksimal 6 jam atau saat perangkat di-restart.</span>
                    </div>
                    <div class="settings-fields">
                        <label class="settings-field" for="admin-threshold-aman">
                            <span>Ambang AMAN (%)</span>
                            <input class="form-input" id="admin-threshold-aman" name="aman" type="number" min="0" max="100" step="0.1" required>
                        </label>
                        <label class="settings-field" for="admin-threshold-waspada">
                            <span>Ambang WASPADA (%)</span>
                            <input class="form-input" id="admin-threshold-waspada" name="waspada" type="number" min="0" max="100" step="0.1" required>
                        </label>
                        <label class="settings-field" for="admin-threshold-kering">
                            <span>Ambang KERING (%)</span>
                            <input class="form-input" id="admin-threshold-kering" name="kering" type="number" min="0" max="100" step="0.1" required>
                        </label>
                        <label class="settings-field" for="admin-pump-duration">
                            <span>Durasi pompa (detik)</span>
                            <input class="form-input" id="admin-pump-duration" name="pump_duration_seconds" type="number" min="10" max="60" step="1" required>
                        </label>
                    </div>
                    <div class="admin-settings-actions">
                        <span>Pastikan parameter sesuai dengan firmware ESP32.</span>
                        <div class="flex flex-wrap items-center gap-3">
                            <button class="button inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-red-700" id="admin-settings-reset" type="button">
                                <i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>
                                <span>Reset ke Standar Pabrik</span>
                            </button>
                            <button class="button button--primary" id="admin-settings-save" type="submit">Simpan pengaturan</button>
                        </div>
                    </div>
                </form>
            </section>

            <footer class="admin-footer">
                <span>PADI-MIKRO <span aria-hidden="true">·</span> Panel administrasi</span>
                <span>Data diperbarui: <strong id="admin-footer-updated">--</strong></span>
            </footer>
        </main>
    </div>
    <dialog class="admin-farmer-dialog" id="admin-farmer-dialog" aria-labelledby="admin-farmer-title">
        <form class="admin-farmer-form" id="admin-farmer-form">
            <button class="admin-farmer-close" id="admin-farmer-close" type="button" aria-label="Tutup form">
                <i class="bi bi-x-lg" aria-hidden="true"></i>
            </button>
            <span class="admin-panel-overline">MANAJEMEN AKUN</span>
            <h2 id="admin-farmer-title">Tambah Petani</h2>
            <p class="admin-farmer-description">Buat akun baru untuk mengakses dashboard pemantauan lahan.</p>
            <label class="settings-field" for="admin-farmer-name">
                <span>Nama lengkap</span>
                <input class="form-input" id="admin-farmer-name" name="name" type="text" autocomplete="name" maxlength="100" required>
            </label>
            <label class="settings-field" for="admin-farmer-email">
                <span>Email</span>
                <input class="form-input" id="admin-farmer-email" name="email" type="email" autocomplete="email" required>
            </label>
            <label class="settings-field" for="admin-farmer-password">
                <span>Password sementara</span>
                <input class="form-input" id="admin-farmer-password" name="password" type="password" autocomplete="new-password" minlength="8" required>
            </label>
            <p class="admin-farmer-feedback" id="admin-farmer-feedback" role="alert" hidden></p>
            <div class="admin-farmer-actions">
                <button class="admin-farmer-cancel" id="admin-farmer-cancel" type="button">Batal</button>
                <button class="admin-primary-button" id="admin-farmer-submit" type="submit">Simpan</button>
            </div>
        </form>
    </dialog>

    <!-- Modal Konfirmasi Hapus Petani (Kustom) -->
    <div
        class="fixed inset-0 z-[100] hidden items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        id="delete-confirmation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-desc"
        hidden
    >
        <div class="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl animate-[success-zoom-in_.2s_ease-out]">
            <div class="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-red-100 text-red-600">
                <i class="bi bi-exclamation-triangle text-3xl" aria-hidden="true"></i>
            </div>
            <h3 class="mb-2 text-xl font-bold text-slate-900" id="delete-modal-title">Hapus Data Petani?</h3>
            <p class="mb-6 text-sm leading-relaxed text-slate-600" id="delete-modal-desc">
                Apakah Anda yakin ingin menghapus data <span id="delete-petani-name" class="font-semibold text-slate-900"></span>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div class="grid grid-cols-2 gap-3">
                <button
                    class="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
                    id="cancel-delete-btn"
                    type="button"
                >
                    Batal
                </button>
                <button
                    class="w-full rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 flex items-center justify-center gap-1.5"
                    id="confirm-delete-btn"
                    type="button"
                >
                    <i class="bi bi-trash" aria-hidden="true"></i>
                    <span>Ya, Hapus</span>
                </button>
            </div>
        </div>
    </div>

    <!-- Modal Konfirmasi Reset Pengaturan -->
    <div
        class="fixed inset-0 z-[100] hidden items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        id="reset-confirmation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-modal-title"
        aria-describedby="reset-modal-desc"
        hidden
    >
        <div class="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl animate-[success-zoom-in_.2s_ease-out]">
            <div class="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-amber-100 text-amber-600">
                <i class="bi bi-exclamation-triangle text-3xl" aria-hidden="true"></i>
            </div>
            <h3 class="mb-2 text-xl font-bold text-slate-900" id="reset-modal-title">Reset ke Standar Pabrik?</h3>
            <p class="mb-6 text-sm leading-relaxed text-slate-600" id="reset-modal-desc">
                Apakah Anda yakin ingin mengembalikan ke setelan awal? Nilai akan diatur ke <span class="font-semibold text-slate-900">Kering 35%, Waspada 60%, Aman 80%, Durasi 10 detik</span>.
            </p>
            <div class="grid grid-cols-2 gap-3">
                <button
                    class="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
                    id="cancel-reset-btn"
                    type="button"
                >
                    Batal
                </button>
                <button
                    class="w-full rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 flex items-center justify-center gap-1.5"
                    id="confirm-reset-btn"
                    type="button"
                >
                    <i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>
                    <span>Ya, Reset</span>
                </button>
            </div>
        </div>
    </div>

    <!-- Toast Notifikasi Admin -->
    <div class="toast" id="toast" role="status" aria-live="polite" hidden>
        <span class="toast-icon" id="toast-icon" aria-hidden="true">
            <i class="bi bi-check-circle-fill toast-icon--success"></i>
            <i class="bi bi-exclamation-triangle-fill toast-icon--warning"></i>
            <i class="bi bi-droplet-fill toast-icon--water"></i>
            <i class="bi bi-x-circle-fill toast-icon--error"></i>
        </span>
        <span class="toast-message" id="toast-message"></span>
        <button class="toast-dismiss" id="toast-dismiss" type="button" aria-label="Tutup notifikasi"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
    </div>

    <div
        class="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        id="custom-success-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-success-title"
        aria-describedby="custom-success-message"
        hidden
    >
        <div class="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-2xl animate-[success-zoom-in_.24s_cubic-bezier(.2,.8,.2,1)_both]">
            <div class="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-green-100 text-green-700">
                <i class="bi bi-check-lg text-4xl" aria-hidden="true"></i>
            </div>
            <h2 class="mb-3 text-2xl font-semibold text-slate-900" id="custom-success-title">Berhasil!</h2>
            <p class="mb-7 text-sm leading-6 text-slate-600" id="custom-success-message"></p>
            <button
                class="w-full rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                id="custom-success-continue"
                type="button"
            >
                Oke, Mengerti
            </button>
        </div>
    </div>
</body>
</html>
