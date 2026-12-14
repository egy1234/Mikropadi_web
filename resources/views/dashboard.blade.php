<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#1F4B2C">
    <link rel="icon" type="image/png" href="{{ asset('padi_mikro.png') }}">
    <title>PADI-MIKRO | Dashboard</title>
    <meta name="description" content="Dashboard pemantauan kelembapan dan suhu lahan PADI-MIKRO.">
    @fonts
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="bg-[#F4FFFC] text-slate-700 antialiased font-sans selection:bg-[#C3E956] selection:text-[#1F4B2C]">
    <a class="skip-link" href="#main-content">Lewati ke konten utama</a>
    <div class="app-shell">
        <aside class="sidebar bg-[#1F4B2C] text-white" id="sidebar" aria-label="Navigasi utama">
            <a class="brand text-white" href="{{ route('farmer.dashboard') }}" aria-label="PADI-MIKRO, dashboard petani">
                <span class="brand-mark" aria-hidden="true">
                    <img src="{{ asset('padi_mikro.png') }}" alt="" class="size-7 object-contain">
                </span>
                <span class="brand-copy"><strong>PADI<span>-MIKRO</span></strong><small>SMART FARMING</small></span>
            </a>

            <div class="sidebar-label">MENU UTAMA</div>
            <nav class="side-nav">
                <a class="nav-link nav-link--active" href="#dashboard" data-page-link="dashboard" aria-current="page">
                    <i class="bi bi-grid" aria-hidden="true"></i>
                    <span>Dashboard</span>
                </a>
                <a class="nav-link" href="#sensors" data-page-link="sensors">
                    <i class="bi bi-moisture" aria-hidden="true"></i>
                    <span>Sensor</span>
                </a>
                <a class="nav-link" href="#pump" data-page-link="pump">
                    <i class="bi bi-water" aria-hidden="true"></i>
                    <span>Kendali pompa</span>
                </a>
                <a class="nav-link" href="#history" data-page-link="history">
                    <i class="bi bi-clock-history" aria-hidden="true"></i>
                    <span>Riwayat</span>
                </a>
                <a class="nav-link" id="settings-nav-link" href="#settings" data-page-link="settings" hidden>
                    <i class="bi bi-gear" aria-hidden="true"></i>
                    <span>Pengaturan</span>
                </a>
            </nav>

            <div class="sidebar-spacer"></div>
            <div class="device-mini-card">
                <div class="device-mini-icon" aria-hidden="true">
                    <i class="bi bi-cpu" aria-hidden="true"></i>
                </div>
                <div><strong>Node ESP32</strong><span id="sidebar-device-status">Menunggu koneksi</span></div>
                <span class="device-dot" id="sidebar-device-dot" aria-hidden="true"></span>
            </div>
            <div class="sidebar-footer">PADI-MIKRO <span>·</span> v1.0</div>
        </aside>

        <button class="sidebar-backdrop" id="sidebar-backdrop" type="button" aria-label="Tutup menu"></button>

        <main class="main-content" id="main-content">
            <header class="topbar bg-white/85 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
                <div class="topbar-left">
                    <button class="icon-button mobile-menu-button" id="mobile-menu-button" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="sidebar">
                        <i class="bi bi-list" aria-hidden="true"></i>
                    </button>
                    <div class="breadcrumb text-slate-500"><span>Workspace</span><span class="breadcrumb-separator">/</span><strong class="text-[#1F4B2C] font-bold" id="page-context">Dashboard</strong></div>
                </div>
                <div class="topbar-actions">
                    <div class="live-pill bg-[#F4FFFC] border border-emerald-200 text-[#1F4B2C]" id="connection-pill" role="status" aria-live="polite">
                        <span class="live-dot" aria-hidden="true"></span>
                        <span id="connection-label">Menghubungkan...</span>
                    </div>
                    <button class="button button--outline button--small border border-[#1F4B2C] text-[#1F4B2C] hover:bg-[#1F4B2C] hover:text-white rounded-xl font-semibold transition-all duration-200 hover:scale-105" id="login-button" type="button">
                        <i class="bi bi-person" aria-hidden="true"></i>
                        <span>Login</span>
                    </button>
                    <div class="account-profile" id="account-profile" hidden>
                        <span class="avatar" id="account-avatar">P</span>
                        <span class="account-email" id="account-email"></span>
                    </div>
                    <button class="button button--outline button--small logout-button" id="logout-button" type="button" hidden aria-label="Keluar dari akun">
                        <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
                        <span>Keluar</span>
                    </button>
                </div>
            </header>

            <div class="water-alert-shell" id="water-alert-shell" hidden>
                <div class="water-alert" id="water-alert" role="status" aria-live="polite">
                    <i class="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
                    <span id="water-alert-message"></span>
                </div>
            </div>

            <div class="dashboard-content" id="dashboard" data-page-view="dashboard">
                <section class="page-heading" aria-labelledby="page-title">
                    <div>
                        <div class="eyebrow text-[#4D7111] font-bold text-[11px] tracking-wider"><span class="eyebrow-line bg-[#4D7111]"></span> MONITORING LAHAN</div>
                        <h1 class="text-2xl sm:text-3xl font-extrabold text-[#1F4B2C] tracking-tight" id="page-title"><span class="page-title-main" id="page-title-main">Dashboard</span> <span class="text-[#4D7111]" id="page-title-suffix">PADI-MIKRO</span></h1>
                        <p class="text-xs text-slate-500 mt-1">Pantau kondisi lahan dan kendali irigasi dalam satu tempat.</p>
                    </div>
                    <div class="page-heading-actions">
                        <div class="notification-control">
                            <button class="button button--outline button--small notification-button" id="enable-notifications" type="button" aria-describedby="notification-help" aria-pressed="false">
                                <i class="bi bi-bell" aria-hidden="true"></i>
                                <span>Aktifkan notifikasi</span>
                            </button>
                            <span class="notification-help" id="notification-help">Notifikasi sistem hanya saat tab dashboard terbuka.</span>
                        </div>
                        <div class="date-chip bg-white border border-slate-200 text-[#1F4B2C] rounded-xl shadow-xs">
                            <i class="bi bi-calendar3" aria-hidden="true"></i>
                            <span id="current-date">Hari ini</span>
                        </div>
                    </div>
                </section>

                <div class="alert-banner" id="firebase-alert" role="alert" hidden>
                    <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                    <span id="firebase-alert-message"></span>
                    <button class="alert-dismiss" id="alert-dismiss" type="button" aria-label="Tutup pemberitahuan"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
                </div>

                <section class="welcome-card bg-gradient-to-r from-[#91EAAF]/25 via-white to-white border border-[#91EAAF]/50 rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-200" data-dashboard-section="dashboard" aria-label="Ringkasan kondisi lahan">
                    <div class="welcome-copy">
                        <div class="welcome-kicker text-[#4D7111] font-bold text-xs"><span class="sun-icon" aria-hidden="true"><i class="bi bi-sun"></i></span> SISTEM IRIGASI CERDAS</div>
                        <h2 class="text-xl sm:text-2xl font-extrabold text-[#1F4B2C]">Halo, <span class="text-[#4D7111]">Sahabat Tani!</span></h2>
                        <p class="text-xs text-slate-600">Data sensor lahanmu akan tampil otomatis begitu ESP32 terhubung.</p>
                        <a class="text-link text-[#4D7111] hover:text-[#1F4B2C] font-semibold text-xs inline-flex items-center gap-1.5 transition" href="#sensors">Lihat kondisi sensor <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                    </div>
                    <div class="welcome-art" aria-hidden="true">
                        <div class="art-sun"></div><div class="art-hill art-hill--back"></div><div class="art-hill art-hill--front"></div>
                        <div class="art-field art-field--one"></div><div class="art-field art-field--two"></div><div class="art-field art-field--three"></div>
                        <div class="art-stem art-stem--one"><i></i><b></b></div><div class="art-stem art-stem--two"><i></i><b></b></div><div class="art-stem art-stem--three"><i></i><b></b></div>
                    </div>
                    <div class="welcome-decoration" aria-hidden="true">P</div>
                </section>

                <section class="quick-access-grid" data-dashboard-section="dashboard" aria-label="Navigasi cepat">
                    <a class="quick-access-card quick-access-card--sensor bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200" href="#sensors">
                        <span class="quick-access-icon" aria-hidden="true">
                            <i class="bi bi-moisture" aria-hidden="true"></i>
                        </span>
                        <span><strong>Pantau sensor</strong><small>Nilai terkini dan tren data lahan</small></span>
                        <i class="bi bi-arrow-right quick-access-arrow" aria-hidden="true"></i>
                    </a>
                    <a class="quick-access-card quick-access-card--pump bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200" href="#pump">
                        <span class="quick-access-icon" aria-hidden="true">
                            <i class="bi bi-water" aria-hidden="true"></i>
                        </span>
                        <span><strong>Kendali irigasi</strong><small>Lihat mode dan status pompa</small></span>
                        <i class="bi bi-arrow-right quick-access-arrow" aria-hidden="true"></i>
                    </a>
                    <a class="quick-access-card quick-access-card--history bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200" href="#history">
                        <span class="quick-access-icon" aria-hidden="true">
                            <i class="bi bi-clock-history" aria-hidden="true"></i>
                        </span>
                        <span><strong>Riwayat pembacaan</strong><small>Telusuri rekaman sensor sebelumnya</small></span>
                        <i class="bi bi-arrow-right quick-access-arrow" aria-hidden="true"></i>
                    </a>
                </section>

                <section class="section-block" id="sensor-overview" data-dashboard-section="sensors" aria-labelledby="sensor-heading">
                    <div class="section-heading">
                        <div><h2 class="text-lg font-bold text-[#1F4B2C]" id="sensor-heading">Kondisi sensor</h2><p class="text-xs text-slate-500">Pembacaan terbaru dari lahanmu</p></div>
                        <div class="status-chip status-chip--waiting" id="overall-status" role="status" aria-live="polite">
                            <span class="status-chip-dot" aria-hidden="true"></span><span id="overall-status-label">MENUNGGU DATA</span>
                        </div>
                    </div>

                    <div class="metrics-grid">
                        <article class="metric-card metric-card--soil bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                            <div class="metric-topline"><span class="metric-icon metric-icon--soil" aria-hidden="true">
                                <i class="bi bi-droplet-half" aria-hidden="true"></i>
                            </span><span class="metric-tag">REAL-TIME</span></div>
                            <p class="metric-label">Kelembapan tanah</p>
                            <div class="metric-value"><span id="soil-value">--</span><span class="metric-unit">%</span></div>
                            <div class="metric-foot"><span class="metric-foot-dot"></span><span id="soil-note">Menunggu pembacaan sensor</span></div>
                        </article>
                        <article class="metric-card metric-card--temperature bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                            <div class="metric-topline"><span class="metric-icon metric-icon--temperature" aria-hidden="true">
                                <i class="bi bi-thermometer-half" aria-hidden="true"></i>
                            </span><span class="metric-tag">REAL-TIME</span></div>
                            <p class="metric-label">Suhu udara</p>
                            <div class="metric-value"><span id="temperature-value">--</span><span class="metric-unit">°C</span></div>
                            <div class="metric-foot"><span class="metric-foot-dot"></span><span>Pembacaan sensor terakhir</span></div>
                        </article>
                        <article class="metric-card metric-card--humidity bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                            <div class="metric-topline"><span class="metric-icon metric-icon--humidity" aria-hidden="true">
                                <i class="bi bi-droplet" aria-hidden="true"></i>
                            </span><span class="metric-tag">REAL-TIME</span></div>
                            <p class="metric-label">Kelembapan udara</p>
                            <div class="metric-value"><span id="air-humidity-value">--</span><span class="metric-unit">%</span></div>
                            <div class="metric-foot"><span class="metric-foot-dot"></span><span>Pembacaan sensor terakhir</span></div>
                        </article>
                        <article class="metric-card metric-card--water bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                            <div class="metric-topline"><span class="metric-icon metric-icon--water" aria-hidden="true">
                                <i class="bi bi-droplet" aria-hidden="true"></i>
                            </span><span class="metric-tag">REAL-TIME</span></div>
                            <p class="metric-label">Persentase air</p>
                            <div class="water-level-display">
                                <div class="metric-value"><span id="water-percent-value">--</span><span class="metric-unit">%</span></div>
                                <div class="water-vessel" id="water-meter" role="meter" aria-label="Persentase air" aria-valuemin="0" aria-valuemax="100">
                                    <span class="water-vessel-fill" id="water-level-fill"></span>
                                </div>
                            </div>
                            <div class="metric-foot"><span class="metric-foot-dot"></span><span>Pembacaan sensor terakhir</span></div>
                        </article>
                    </div>
                </section>

                <section class="soil-condition-card soil-condition-card--waiting bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200" id="soil-condition-card" data-dashboard-section="sensors" aria-labelledby="drought-heading">
                    <div class="soil-condition-icon" aria-hidden="true">
                        <i class="bi bi-droplet-half" aria-hidden="true"></i>
                    </div>
                    <div class="soil-condition-content">
                        <div class="soil-condition-heading">
                            <div>
                                <span class="panel-overline">MONITOR KEKERINGAN</span>
                                <h2 id="drought-heading">Status kekeringan</h2>
                            </div>
                            <span class="soil-condition-badge" id="soil-condition-label">MENUNGGU DATA</span>
                        </div>
                        <p class="soil-condition-message" id="soil-condition-message">Menunggu pembacaan kelembapan tanah dari sensor.</p>
                        <div class="soil-condition-meter" id="soil-condition-meter" role="meter" aria-label="Tingkat kelembapan tanah" aria-valuemin="0" aria-valuemax="100">
                            <span class="soil-condition-fill" id="soil-condition-fill"></span>
                        </div>
                        <div class="soil-condition-scale" aria-hidden="true"><span>KERING</span><span>WASPADA</span><span>AMAN</span></div>
                    </div>
                    <a class="soil-condition-action" href="#pump">Lihat kendali pompa <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                </section>

                <section class="chart-card bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200" id="sensor-history-chart" data-dashboard-section="sensors" aria-labelledby="sensor-chart-heading">
                    <div class="chart-heading">
                        <div>
                            <span class="panel-overline text-[#4D7111] font-bold text-[10px] tracking-wider">TREN PEMBACAAN</span>
                            <h2 class="text-lg font-bold text-[#1F4B2C]" id="sensor-chart-heading">Perubahan sensor</h2>
                            <p class="text-xs text-slate-500">24 data terbaru dari riwayat perangkat</p>
                        </div>
                        <button class="button button--outline button--small border border-slate-200 text-[#1F4B2C] hover:bg-[#1F4B2C] hover:text-white rounded-xl text-xs font-semibold px-3 py-1.5 transition hover:scale-105" id="sensor-chart-refresh" type="button">Muat ulang</button>
                    </div>
                    <div class="chart-toolbar">
                        <div class="chart-tabs" id="sensor-chart-tabs" role="group" aria-label="Pilih data grafik">
                            <button class="chart-tab chart-tab--active" type="button" data-chart-metric="soilPersen" aria-pressed="true">Tanah</button>
                            <button class="chart-tab" type="button" data-chart-metric="hum" aria-pressed="false">Udara</button>
                            <button class="chart-tab" type="button" data-chart-metric="suhu" aria-pressed="false">Suhu</button>
                            <button class="chart-tab" type="button" data-chart-metric="persenAir" aria-pressed="false">Air</button>
                        </div>
                        <span class="chart-status" id="sensor-chart-status" role="status" aria-live="polite">Buka halaman sensor untuk memuat grafik.</span>
                    </div>
                    <div class="sensor-chart-wrap">
                        <svg class="sensor-chart" id="sensor-chart" viewBox="0 0 760 280" role="img" aria-label="Grafik riwayat pembacaan sensor"></svg>
                    </div>
                </section>

                <section class="control-grid" id="pump-page-section" data-dashboard-section="pump" aria-label="Mode sistem dan kendali pompa">
                    <article class="panel-card mode-card bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                        <div class="panel-heading">
                            <div><span class="panel-overline text-[#4D7111] font-bold text-[10px] tracking-wider">PENGATURAN SISTEM</span><h2 class="text-lg font-bold text-[#1F4B2C]">Mode penyiraman</h2></div>
                            <span class="panel-icon panel-icon--mode" aria-hidden="true">
                                <i class="bi bi-moisture" aria-hidden="true"></i>
                            </span>
                        </div>
                        <div class="mode-display flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <span class="mode-indicator" id="mode-indicator"></span>
                                <span id="mode-value">--</span>
                            </div>
                            <label class="relative inline-flex cursor-pointer items-center" for="mode-toggle" title="Ubah mode Otomatis / Manual">
                                <input class="peer sr-only" id="mode-toggle" type="checkbox" aria-label="Ubah mode penyiraman">
                                <div class="h-6 w-11 rounded-full bg-slate-300 transition-colors duration-200 ease-in-out after:absolute after:top-[2px] after:left-[2px] after:size-5 after:rounded-full after:bg-white after:shadow-md after:transition-all after:duration-200 peer-checked:bg-emerald-600 peer-checked:after:translate-x-full peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-60"></div>
                                <span class="sr-only">Ubah mode penyiraman</span>
                            </label>
                        </div>
                        <p class="panel-description" id="mode-description">Mode akan muncul setelah data perangkat diterima.</p>
                        <div class="panel-divider"></div>
                        <div class="panel-meta"><span>Status perangkat</span><span class="device-state"><span class="device-dot" id="device-dot" aria-hidden="true"></span><span id="device-status">Menunggu koneksi</span></span></div>
                    </article>

                    <article class="panel-card pump-card bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200" id="pump-control">
                        <div class="panel-heading">
                            <div><span class="panel-overline text-[#4D7111] font-bold text-[10px] tracking-wider">IRIGASI LAHAN</span><h2 class="text-lg font-bold text-[#1F4B2C]">Kendali pompa</h2></div>
                            <span class="panel-icon panel-icon--pump" aria-hidden="true">
                                <i class="bi bi-water" aria-hidden="true"></i>
                            </span>
                        </div>
                        <div class="pump-status-row">
                            <div class="pump-status">
                                <span class="pump-indicator" id="pump-indicator"></span>
                                <div><span class="pump-state-label">Status pompa</span><strong id="pump-value">--</strong></div>
                            </div>
                            <div class="pump-actions" id="pump-controls-wrapper" hidden>
                                <button class="button button--pump bg-[#4D7111] hover:bg-[#1F4B2C] text-white font-bold rounded-xl shadow-sm hover:scale-105 transition-all duration-200" id="btn-pump-on" type="button" disabled>
                                    <i class="bi bi-power" aria-hidden="true"></i>
                                    <span>Nyalakan Pompa</span>
                                </button>
                                <button class="button button--pump-off border border-red-300 text-red-600 hover:bg-red-50 font-bold rounded-xl shadow-sm hover:scale-105 transition-all duration-200" id="btn-pump-off" type="button" disabled>
                                    <i class="bi bi-slash-circle" aria-hidden="true"></i>
                                    <span>Matikan Pompa</span>
                                </button>
                            </div>
                            <button class="button button--outline button--small pump-login-button" id="pump-login-button" type="button" hidden>Login untuk mengendalikan</button>
                        </div>
                        <p class="panel-description" id="pump-description">Status pompa akan muncul setelah data perangkat diterima.</p>
                        <div class="panel-divider"></div>
                        <div class="panel-meta"><span>Mode kendali</span><span class="mode-meta" id="pump-mode">--</span></div>
                    </article>
                </section>

                <footer class="dashboard-footer" data-dashboard-section="dashboard" aria-label="Footer dashboard">
                    <span><span class="footer-leaf" aria-hidden="true"><img src="{{ asset('padi_mikro.png') }}" alt="" class="size-4 object-contain"></span> Menumbuhkan pertanian yang lebih cerdas.</span>
                    <span>Data diperbarui: <strong id="last-updated">Belum ada data</strong></span>
                </footer>
            </div>

            <div class="dashboard-content" id="history" data-page-view="history" hidden>
                <section class="page-heading" aria-labelledby="history-title">
                    <div>
                        <div class="eyebrow text-[#4D7111] font-bold text-[11px] tracking-wider"><span class="eyebrow-line bg-[#4D7111]"></span> PEMANTAUAN SENSOR</div>
                        <h1 class="text-2xl sm:text-3xl font-extrabold text-[#1F4B2C] tracking-tight" id="history-title">Riwayat <span class="text-[#4D7111]">Sensor</span></h1>
                        <p class="text-xs text-slate-500 mt-1">Menampilkan hingga 144 pembacaan sensor terbaru.</p>
                    </div>
                    <button class="button button--outline button--small border border-slate-200 text-[#1F4B2C] hover:bg-[#1F4B2C] hover:text-white rounded-xl transition hover:scale-105" id="history-refresh" type="button">Muat ulang</button>
                </section>

                <section class="page-card bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200" aria-label="Tabel riwayat sensor">
                    <div class="table-status" id="history-status" role="status" aria-live="polite">Riwayat belum dimuat.</div>
                    <div class="history-table-wrap">
                        <table class="history-table">
                            <thead>
                                <tr>
                                    <th scope="col">Waktu</th>
                                    <th scope="col">Tanah (%)</th>
                                    <th scope="col">Suhu (°C)</th>
                                    <th scope="col">Udara (%)</th>
                                    <th scope="col">Kondisi</th>
                                    <th scope="col">Mode</th>
                                    <th scope="col">Pompa</th>
                                </tr>
                            </thead>
                            <tbody id="history-table-body"></tbody>
                        </table>
                    </div>
                </section>
            </div>

            <div class="dashboard-content" id="settings" data-page-view="settings" hidden>
                <section class="page-heading" aria-labelledby="settings-title">
                    <div>
                        <div class="eyebrow"><span class="eyebrow-line"></span> ADMINISTRASI PERANGKAT</div>
                        <h1 id="settings-title">Pengaturan <span>Sistem</span></h1>
                        <p>Atur parameter fuzzy Mamdani dan durasi pompa perangkat.</p>
                    </div>
                </section>

                <section class="page-card settings-card bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-200" aria-label="Pengaturan perangkat">
                    <p class="settings-access-note" id="settings-access-note" role="status">Login dengan akun admin untuk mengakses pengaturan.</p>
                    <form id="settings-form" class="settings-form" hidden>
                        <div class="settings-intro">
                            <h2>Parameter kendali fuzzy Mamdani</h2>
                            <p>Nilai ambang kelembapan tanah dalam persen dibaca oleh ESP32; logika fuzzy Mamdani dijalankan pada perangkat.</p>
                        </div>
                        <div class="settings-fields">
                            <label class="settings-field" for="threshold-aman">
                                <span>Ambang AMAN (%)</span>
                                <input class="form-input" id="threshold-aman" name="aman" type="number" min="0" max="100" step="0.1" required>
                            </label>
                            <label class="settings-field" for="threshold-waspada">
                                <span>Ambang WASPADA (%)</span>
                                <input class="form-input" id="threshold-waspada" name="waspada" type="number" min="0" max="100" step="0.1" required>
                            </label>
                            <label class="settings-field" for="threshold-kering">
                                <span>Ambang KERING (%)</span>
                                <input class="form-input" id="threshold-kering" name="kering" type="number" min="0" max="100" step="0.1" required>
                            </label>
                            <label class="settings-field" for="pump-duration">
                                <span>Durasi pompa (detik)</span>
                                <input class="form-input" id="pump-duration" name="pump_duration_seconds" type="number" min="1" step="1" required>
                            </label>
                        </div>
                        <div class="settings-actions">
                            <p class="settings-help">Pastikan nama field dan satuan ini sesuai dengan firmware ESP32.</p>
                            <button class="button button--primary bg-[#1F4B2C] hover:bg-[#183c23] text-white font-bold rounded-xl shadow-sm hover:scale-105 transition-all duration-200" id="settings-save" type="submit">Simpan pengaturan</button>
                        </div>
                    </form>
                </section>
            </div>
        </main>
    </div>

    <dialog class="login-dialog" id="login-dialog" aria-labelledby="login-title">
        <form class="login-form" id="login-form">
            <button class="dialog-close" id="close-login" type="button" aria-label="Tutup"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
            <div class="dialog-brand-mark" aria-hidden="true">
                <img src="{{ asset('padi_mikro.png') }}" alt="" class="size-7 object-contain">
            </div>
            <span class="panel-overline">SELAMAT DATANG KEMBALI</span>
            <h2 id="login-title">Login ke akunmu</h2>
            <p class="dialog-description">Masuk sebagai petani atau admin untuk mengakses kendali pompa.</p>
            <label class="form-label" for="login-email">Email</label>
            <input class="form-input" id="login-email" name="email" type="email" autocomplete="username" placeholder="nama@email.com" required>
            <label class="form-label" for="login-password">Password</label>
            <input class="form-input" id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Masukkan password" required>
            <p class="form-error" id="login-error" role="alert" hidden></p>
            <button class="button button--primary dialog-submit" id="login-submit" type="submit"><span>Login</span><i class="bi bi-arrow-right" aria-hidden="true"></i></button>
            <p class="dialog-note">Akun dikelola melalui Firebase Authentication.</p>
        </form>
    </dialog>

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
</body>
</html>
