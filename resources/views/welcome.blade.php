<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#1F4B2C">
    <title>PADI-MIKRO | Teknologi Cerdas untuk Petani</title>
    <meta name="description" content="PADI-MIKRO adalah sistem monitoring lahan pertanian berbasis IoT yang membantu petani memantau kelembapan tanah, suhu, dan mengendalikan irigasi secara otomatis.">
    @fonts
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <style>
        /* Blob decorations */
        .blob-tl {
            position: absolute;
            top: -120px;
            left: -120px;
            width: 480px;
            height: 480px;
            background: radial-gradient(circle, #91EAAF33 0%, transparent 70%);
            border-radius: 50%;
            pointer-events: none;
        }
        .blob-br {
            position: absolute;
            bottom: -150px;
            right: -150px;
            width: 500px;
            height: 500px;
            background: radial-gradient(circle, #C3E95622 0%, transparent 70%);
            border-radius: 50%;
            pointer-events: none;
        }
        @keyframes float-up {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-12px); }
        }
        @keyframes fade-slide-up {
            from { opacity: 0; transform: translateY(28px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        .animate-float { animation: float-up 5s ease-in-out infinite; }
        .animate-fade-up { opacity: 0; animation: fade-slide-up 0.7s ease forwards; }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
        .delay-500 { animation-delay: 0.5s; }
    </style>
</head>
<body class="bg-[#F4FFFC] text-slate-700 antialiased font-sans selection:bg-[#C3E956] selection:text-[#1F4B2C] overflow-x-hidden">

    <!-- ========== NAVBAR ========== -->
    <nav class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-xs">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <!-- Brand -->
            <a href="{{ url('/') }}" class="flex items-center gap-2.5 group">
                <span class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1F4B2C] to-[#4D7111] flex items-center justify-center text-white text-lg shadow-sm group-hover:scale-105 transition-transform duration-200">
                    <i class="bi bi-flower1"></i>
                </span>
                <span class="font-extrabold text-[#1F4B2C] tracking-tight text-lg leading-none">
                    PADI<span class="text-[#4D7111]">-MIKRO</span>
                    <small class="block text-[9px] font-semibold text-slate-400 tracking-widest uppercase">Smart Farming</small>
                </span>
            </a>

            <!-- Desktop Nav Links -->
            <div class="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
                <a href="#fitur" class="hover:text-[#1F4B2C] transition">Fitur</a>
                <a href="#cara-kerja" class="hover:text-[#1F4B2C] transition">Cara Kerja</a>
                <a href="#tentang" class="hover:text-[#1F4B2C] transition">Tentang</a>
            </div>

            <!-- CTA -->
            <div class="flex items-center gap-3">
                <a href="{{ route('login') }}" class="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F4B2C] hover:text-[#4D7111] transition">
                    Masuk
                </a>
                <a href="{{ route('login') }}" class="inline-flex items-center gap-2 bg-[#1F4B2C] hover:bg-[#183c23] text-white text-sm font-bold px-4 py-2 rounded-xl shadow-sm hover:scale-105 transition-all duration-200">
                    <i class="bi bi-box-arrow-in-right text-xs"></i>
                    Login
                </a>
            </div>
        </div>
    </nav>

    <!-- ========== HERO SECTION ========== -->
    <section class="relative min-h-[90vh] flex items-center overflow-hidden">
        <!-- Background blobs -->
        <div class="blob-tl"></div>
        <div class="blob-br"></div>

        <!-- SVG wave accent -->
        <svg class="absolute bottom-0 left-0 w-full opacity-20" viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M0,80 C360,20 1080,120 1440,60 L1440,120 L0,120 Z" fill="#91EAAF"/>
        </svg>

        <div class="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
            <div class="grid lg:grid-cols-2 gap-12 items-center">

                <!-- Left: Text Content -->
                <div class="space-y-7">
                    <!-- Eyebrow badge -->
                    <div class="animate-fade-up delay-100">
                        <span class="inline-flex items-center gap-2 bg-[#C3E956]/30 border border-[#C3E956]/60 text-[#4D7111] text-xs font-bold px-3 py-1.5 rounded-full tracking-wider">
                            <span class="w-1.5 h-1.5 rounded-full bg-[#4D7111] animate-pulse"></span>
                            IoT PERTANIAN CERDAS
                        </span>
                    </div>

                    <!-- Headline -->
                    <div class="animate-fade-up delay-200">
                        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1F4B2C] tracking-tight leading-[1.1]">
                            Teknologi Cerdas<br>
                            <span class="text-[#4D7111]">untuk Petani</span>
                        </h1>
                    </div>

                    <!-- Description -->
                    <p class="text-lg text-slate-600 leading-relaxed max-w-lg animate-fade-up delay-300">
                        PADI-MIKRO adalah sistem monitoring lahan berbasis IoT yang memantau
                        <strong class="text-[#1F4B2C]">kelembapan tanah</strong>, suhu, dan kelembapan udara secara real-time,
                        serta mengendalikan irigasi secara otomatis.
                    </p>

                   <!-- CTA Buttons -->
                    <div class="flex flex-wrap gap-4 animate-fade-up delay-400">
                        <!-- Tombol Login (Menggantikan Buka Dashboard) -->
                        <a href="{{ route('login') }}" class="inline-flex items-center gap-2.5 bg-[#1F4B2C] hover:bg-[#183c23] text-white font-bold px-6 py-3.5 rounded-2xl shadow-md hover:scale-105 hover:shadow-lg transition-all duration-200">
                            <i class="bi bi-box-arrow-in-right"></i>
                            Masuk ke Sistem
                            <i class="bi bi-arrow-right text-sm"></i>
                        </a>
                        
                        <!-- Tombol Lihat Cara Kerja (Tetap dipertahankan) -->
                        <a href="#cara-kerja" class="inline-flex items-center gap-2.5 bg-white border border-slate-200 text-[#1F4B2C] font-semibold px-6 py-3.5 rounded-2xl shadow-sm hover:border-[#91EAAF] hover:shadow-md transition-all duration-200">
                            <i class="bi bi-play-circle"></i>
                            Lihat Cara Kerja
                        </a>
                    </div>

                    <!-- Stats pills -->
                    <div class="flex flex-wrap gap-3 animate-fade-up delay-500">
                        <div class="flex items-center gap-2 bg-white border border-slate-200/80 rounded-xl px-3 py-2 shadow-xs text-sm">
                            <i class="bi bi-moisture text-[#4D7111] text-base"></i>
                            <span class="font-semibold text-[#1F4B2C]">Real-time</span>
                            <span class="text-slate-500">Monitoring</span>
                        </div>
                        <div class="flex items-center gap-2 bg-white border border-slate-200/80 rounded-xl px-3 py-2 shadow-xs text-sm">
                            <i class="bi bi-cpu text-[#4D7111] text-base"></i>
                            <span class="font-semibold text-[#1F4B2C]">ESP32</span>
                            <span class="text-slate-500">Powered</span>
                        </div>
                        <div class="flex items-center gap-2 bg-white border border-slate-200/80 rounded-xl px-3 py-2 shadow-xs text-sm">
                            <i class="bi bi-cloud-check text-[#4D7111] text-base"></i>
                            <span class="font-semibold text-[#1F4B2C]">Firebase</span>
                            <span class="text-slate-500">Cloud</span>
                        </div>
                    </div>
                </div>

                <!-- Right: Illustration / Dashboard Preview -->
                <div class="relative flex justify-center animate-float">
                    <!-- Glow ring -->
                    <div class="absolute inset-0 flex items-center justify-center">
                        <div class="w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-br from-[#91EAAF]/30 to-[#C3E956]/20 blur-2xl"></div>
                    </div>

                    <!-- Dashboard Mock Card -->
                    <div class="relative z-10 w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden">
                        <!-- Topbar mock -->
                        <div class="bg-[#1F4B2C] px-5 py-4 flex items-center gap-3">
                            <i class="bi bi-flower1 text-[#C3E956] text-xl"></i>
                            <div>
                                <p class="text-white font-bold text-sm leading-none">PADI-MIKRO</p>
                                <p class="text-[#91EAAF] text-[10px] tracking-widest">SMART FARMING</p>
                            </div>
                            <div class="ml-auto flex items-center gap-1.5">
                                <span class="w-2 h-2 rounded-full bg-[#C3E956] animate-pulse"></span>
                                <span class="text-[#91EAAF] text-[10px] font-semibold">LIVE</span>
                            </div>
                        </div>

                        <!-- Metric Cards Mock -->
                        <div class="p-4 grid grid-cols-2 gap-3">
                            <div class="bg-gradient-to-br from-[#F4FFFC] to-white border border-emerald-100 rounded-2xl p-3">
                                <div class="flex items-center gap-1.5 mb-1">
                                    <i class="bi bi-droplet-half text-[#4D7111] text-sm"></i>
                                    <span class="text-[10px] font-bold text-[#4D7111] tracking-wider">TANAH</span>
                                </div>
                                <p class="text-2xl font-extrabold text-[#1F4B2C]">72<span class="text-sm font-semibold text-slate-400">%</span></p>
                                <p class="text-[10px] text-slate-500 mt-0.5">Kelembapan tanah</p>
                            </div>
                            <div class="bg-gradient-to-br from-[#FFFDE7] to-white border border-amber-100 rounded-2xl p-3">
                                <div class="flex items-center gap-1.5 mb-1">
                                    <i class="bi bi-thermometer-half text-amber-500 text-sm"></i>
                                    <span class="text-[10px] font-bold text-amber-500 tracking-wider">SUHU</span>
                                </div>
                                <p class="text-2xl font-extrabold text-slate-800">28<span class="text-sm font-semibold text-slate-400">°C</span></p>
                                <p class="text-[10px] text-slate-500 mt-0.5">Suhu udara</p>
                            </div>
                            <div class="bg-gradient-to-br from-[#EFF6FF] to-white border border-blue-100 rounded-2xl p-3">
                                <div class="flex items-center gap-1.5 mb-1">
                                    <i class="bi bi-droplet text-blue-500 text-sm"></i>
                                    <span class="text-[10px] font-bold text-blue-500 tracking-wider">UDARA</span>
                                </div>
                                <p class="text-2xl font-extrabold text-slate-800">65<span class="text-sm font-semibold text-slate-400">%</span></p>
                                <p class="text-[10px] text-slate-500 mt-0.5">Kelembapan udara</p>
                            </div>
                            <div class="bg-gradient-to-br from-[#F0FFF4] to-white border border-green-100 rounded-2xl p-3">
                                <div class="flex items-center gap-1.5 mb-1">
                                    <i class="bi bi-water text-[#1F4B2C] text-sm"></i>
                                    <span class="text-[10px] font-bold text-[#1F4B2C] tracking-wider">POMPA</span>
                                </div>
                                <p class="text-sm font-extrabold text-[#4D7111] mt-1">AKTIF</p>
                                <p class="text-[10px] text-slate-500 mt-0.5">Status irigasi</p>
                            </div>
                        </div>

                        <!-- Bottom bar mock -->
                        <div class="border-t border-slate-100 px-4 py-3 flex items-center justify-between bg-[#F4FFFC]">
                            <span class="text-[10px] text-slate-500">Diperbarui: baru saja</span>
                            <span class="text-[10px] font-bold text-[#4D7111] flex items-center gap-1">
                                <span class="w-1.5 h-1.5 rounded-full bg-[#4D7111]"></span>
                                Mode Otomatis
                            </span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </section>

    <!-- ========== FEATURES SECTION ========== -->
    <section id="fitur" class="py-20 bg-white relative overflow-hidden">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <!-- Section header -->
            <div class="text-center max-w-2xl mx-auto mb-14">
                <span class="inline-flex items-center gap-2 text-[#4D7111] text-xs font-bold tracking-wider uppercase mb-3">
                    <span class="w-8 h-px bg-[#4D7111]"></span>
                    FITUR UNGGULAN
                    <span class="w-8 h-px bg-[#4D7111]"></span>
                </span>
                <h2 class="text-3xl sm:text-4xl font-extrabold text-[#1F4B2C] tracking-tight">Semua yang Petani Butuhkan</h2>
                <p class="text-slate-500 mt-3 text-base">Pantau lahan, kendalikan irigasi, dan analisis data dalam satu platform yang mudah digunakan.</p>
            </div>

            <!-- Feature Grid -->
            <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

                <!-- Feature 1 -->
                <div class="group bg-[#F4FFFC] border border-[#91EAAF]/50 rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                    <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1F4B2C] to-[#4D7111] flex items-center justify-center text-white text-xl mb-4 shadow-sm group-hover:scale-110 transition-transform duration-200">
                        <i class="bi bi-moisture"></i>
                    </div>
                    <h3 class="font-bold text-[#1F4B2C] text-base mb-2">Sensor Kelembapan Tanah</h3>
                    <p class="text-slate-500 text-sm leading-relaxed">Pantau kadar air tanah secara real-time dengan sensor kapasitif presisi tinggi yang terhubung ke ESP32.</p>
                </div>

                <!-- Feature 2 -->
                <div class="group bg-[#F4FFFC] border border-[#91EAAF]/50 rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                    <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1F4B2C] to-[#4D7111] flex items-center justify-center text-white text-xl mb-4 shadow-sm group-hover:scale-110 transition-transform duration-200">
                        <i class="bi bi-thermometer-half"></i>
                    </div>
                    <h3 class="font-bold text-[#1F4B2C] text-base mb-2">Suhu & Kelembapan Udara</h3>
                    <p class="text-slate-500 text-sm leading-relaxed">Monitor kondisi mikroklimat lahan dengan sensor DHT22 untuk data suhu dan kelembapan udara yang akurat.</p>
                </div>

                <!-- Feature 3 -->
                <div class="group bg-[#F4FFFC] border border-[#91EAAF]/50 rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                    <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1F4B2C] to-[#4D7111] flex items-center justify-center text-white text-xl mb-4 shadow-sm group-hover:scale-110 transition-transform duration-200">
                        <i class="bi bi-water"></i>
                    </div>
                    <h3 class="font-bold text-[#1F4B2C] text-base mb-2">Irigasi Otomatis Fuzzy</h3>
                    <p class="text-slate-500 text-sm leading-relaxed">Logika fuzzy Mamdani yang berjalan di ESP32 menentukan kapan pompa harus menyiram berdasarkan kondisi lahan.</p>
                </div>

                <!-- Feature 4 -->
                <div class="group bg-[#F4FFFC] border border-[#91EAAF]/50 rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                    <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1F4B2C] to-[#4D7111] flex items-center justify-center text-white text-xl mb-4 shadow-sm group-hover:scale-110 transition-transform duration-200">
                        <i class="bi bi-graph-up-arrow"></i>
                    </div>
                    <h3 class="font-bold text-[#1F4B2C] text-base mb-2">Grafik & Riwayat Data</h3>
                    <p class="text-slate-500 text-sm leading-relaxed">Visualisasikan tren data sensor dan telusuri riwayat pembacaan hingga 144 data terbaru dalam tampilan tabel dan grafik.</p>
                </div>

                <!-- Feature 5 -->
                <div class="group bg-[#F4FFFC] border border-[#91EAAF]/50 rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                    <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1F4B2C] to-[#4D7111] flex items-center justify-center text-white text-xl mb-4 shadow-sm group-hover:scale-110 transition-transform duration-200">
                        <i class="bi bi-shield-lock"></i>
                    </div>
                    <h3 class="font-bold text-[#1F4B2C] text-base mb-2">Akses Petani & Admin</h3>
                    <p class="text-slate-500 text-sm leading-relaxed">Sistem autentikasi Firebase membedakan akses petani (monitoring) dan admin (pengaturan parameter fuzzy).</p>
                </div>

                <!-- Feature 6 -->
                <div class="group bg-[#F4FFFC] border border-[#91EAAF]/50 rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                    <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1F4B2C] to-[#4D7111] flex items-center justify-center text-white text-xl mb-4 shadow-sm group-hover:scale-110 transition-transform duration-200">
                        <i class="bi bi-phone"></i>
                    </div>
                    <h3 class="font-bold text-[#1F4B2C] text-base mb-2">Responsif di Semua Perangkat</h3>
                    <p class="text-slate-500 text-sm leading-relaxed">Dashboard yang responsif, dapat diakses dari HP, tablet, maupun laptop di mana pun petani berada.</p>
                </div>

            </div>
        </div>
    </section>

    <!-- ========== HOW IT WORKS ========== -->
    <section id="cara-kerja" class="py-20 bg-[#F4FFFC] relative overflow-hidden">
        <!-- Decorative accent -->
        <div class="absolute top-0 right-0 w-96 h-96 bg-[#C3E956]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <div class="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-2xl mx-auto mb-14">
                <span class="inline-flex items-center gap-2 text-[#4D7111] text-xs font-bold tracking-wider uppercase mb-3">
                    <span class="w-8 h-px bg-[#4D7111]"></span>
                    CARA KERJA
                    <span class="w-8 h-px bg-[#4D7111]"></span>
                </span>
                <h2 class="text-3xl sm:text-4xl font-extrabold text-[#1F4B2C] tracking-tight">Bagaimana PADI-MIKRO Bekerja?</h2>
                <p class="text-slate-500 mt-3 text-base">Alur data dari lahan ke dashboard hanya dalam hitungan detik.</p>
            </div>

            <!-- Steps -->
            <div class="relative">
                <!-- Connector line (desktop) -->
                <div class="hidden lg:block absolute top-16 left-[16.6%] right-[16.6%] h-0.5 bg-gradient-to-r from-[#91EAAF] via-[#C3E956] to-[#4D7111] rounded-full"></div>

                <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
                    <!-- Step 1 -->
                    <div class="flex flex-col items-center text-center">
                        <div class="w-16 h-16 rounded-2xl bg-white border-2 border-[#91EAAF] flex items-center justify-center text-2xl text-[#1F4B2C] shadow-sm mb-4">
                            <i class="bi bi-cpu"></i>
                        </div>
                        <span class="text-xs font-bold text-[#4D7111] tracking-wider mb-2">01</span>
                        <h3 class="font-bold text-[#1F4B2C] text-sm mb-1">Sensor Membaca</h3>
                        <p class="text-slate-500 text-xs leading-relaxed">Sensor kelembapan, suhu, dan level air membaca kondisi lahan setiap saat.</p>
                    </div>
                    <!-- Step 2 -->
                    <div class="flex flex-col items-center text-center">
                        <div class="w-16 h-16 rounded-2xl bg-white border-2 border-[#91EAAF] flex items-center justify-center text-2xl text-[#1F4B2C] shadow-sm mb-4">
                            <i class="bi bi-broadcast"></i>
                        </div>
                        <span class="text-xs font-bold text-[#4D7111] tracking-wider mb-2">02</span>
                        <h3 class="font-bold text-[#1F4B2C] text-sm mb-1">ESP32 Memproses</h3>
                        <p class="text-slate-500 text-xs leading-relaxed">ESP32 menjalankan logika fuzzy Mamdani dan mengirim data ke Firebase melalui Wi-Fi.</p>
                    </div>
                    <!-- Step 3 -->
                    <div class="flex flex-col items-center text-center">
                        <div class="w-16 h-16 rounded-2xl bg-white border-2 border-[#C3E956] flex items-center justify-center text-2xl text-[#1F4B2C] shadow-sm mb-4">
                            <i class="bi bi-cloud-arrow-up"></i>
                        </div>
                        <span class="text-xs font-bold text-[#4D7111] tracking-wider mb-2">03</span>
                        <h3 class="font-bold text-[#1F4B2C] text-sm mb-1">Firebase Menyimpan</h3>
                        <p class="text-slate-500 text-xs leading-relaxed">Data tersimpan di Firestore Cloud secara real-time dan aman.</p>
                    </div>
                    <!-- Step 4 -->
                    <div class="flex flex-col items-center text-center">
                        <div class="w-16 h-16 rounded-2xl bg-[#1F4B2C] border-2 border-[#1F4B2C] flex items-center justify-center text-2xl text-[#C3E956] shadow-md mb-4">
                            <i class="bi bi-grid-1x2"></i>
                        </div>
                        <span class="text-xs font-bold text-[#4D7111] tracking-wider mb-2">04</span>
                        <h3 class="font-bold text-[#1F4B2C] text-sm mb-1">Dashboard Menampilkan</h3>
                        <p class="text-slate-500 text-xs leading-relaxed">Petani melihat data dan mengendalikan pompa dari dashboard kapan saja.</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== CTA SECTION ========== -->
    <section id="tentang" class="py-20 bg-white">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="bg-gradient-to-br from-[#1F4B2C] to-[#0C342C] rounded-3xl p-10 sm:p-16 relative overflow-hidden text-center">
                <!-- Decorative blobs inside CTA -->
                <div class="absolute top-0 right-0 w-64 h-64 bg-[#C3E956]/10 rounded-full blur-3xl translate-x-1/4 -translate-y-1/4 pointer-events-none"></div>
                <div class="absolute bottom-0 left-0 w-64 h-64 bg-[#91EAAF]/10 rounded-full blur-3xl -translate-x-1/4 translate-y-1/4 pointer-events-none"></div>

                <div class="relative z-10 max-w-2xl mx-auto space-y-6">
                    <span class="inline-flex items-center gap-2 bg-[#C3E956]/20 border border-[#C3E956]/40 text-[#C3E956] text-xs font-bold px-3 py-1.5 rounded-full tracking-wider">
                        <i class="bi bi-flower1"></i>
                        MULAI SEKARANG
                    </span>
                    <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        Siap Memantau Lahan<br class="hidden sm:block"> Anda?
                    </h2>
                    <p class="text-[#91EAAF] text-base leading-relaxed">
                        Masuk ke dashboard untuk mulai monitoring. Daftarkan akun melalui admin untuk mendapatkan akses penuh.
                    </p>
                    <div class="flex flex-wrap gap-4 justify-center pt-2">
                        <a href="{{ route('login') }}" class="inline-flex items-center gap-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-7 py-3.5 rounded-2xl transition-all duration-200">
                            <i class="bi bi-box-arrow-in-right"></i>
                            Login Sekarang
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== FOOTER ========== -->
    <footer class="bg-[#0C342C] text-white">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <!-- Main Footer Content -->
            <div class="py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">

                <!-- Brand column -->
                <div class="sm:col-span-2 lg:col-span-1 space-y-4">
                    <a href="{{ url('/') }}" class="flex items-center gap-2.5">
                        <span class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1F4B2C] to-[#4D7111] flex items-center justify-center text-[#C3E956] text-lg shadow-sm border border-[#C3E956]/20">
                            <i class="bi bi-flower1"></i>
                        </span>
                        <span class="font-extrabold text-white tracking-tight text-lg leading-none">
                            PADI<span class="text-[#C3E956]">-MIKRO</span>
                            <small class="block text-[9px] font-semibold text-[#91EAAF] tracking-widest uppercase">Smart Farming</small>
                        </span>
                    </a>
                    <p class="text-[#91EAAF] text-sm leading-relaxed">
                        Sistem monitoring lahan pertanian berbasis IoT dengan teknologi fuzzy Mamdani untuk irigasi cerdas.
                    </p>
                    <div class="flex gap-2">
                        <span class="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#C3E956]/20 flex items-center justify-center cursor-pointer transition-colors">
                            <i class="bi bi-github text-sm"></i>
                        </span>
                        <span class="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#C3E956]/20 flex items-center justify-center cursor-pointer transition-colors">
                            <i class="bi bi-envelope text-sm"></i>
                        </span>
                    </div>
                </div>

                <!-- Platform links -->
                <div class="space-y-4">
                    <h4 class="font-bold text-sm tracking-wider text-[#C3E956] uppercase">Platform</h4>
                    <ul class="space-y-2.5 text-sm">
                        <li><a href="{{ route('login') }}" class="text-[#91EAAF] hover:text-white transition flex items-center gap-1.5"><i class="bi bi-box-arrow-in-right text-xs"></i> Login</a></li>
                    </ul>
                </div>

                <!-- Features -->
                <div class="space-y-4">
                    <h4 class="font-bold text-sm tracking-wider text-[#C3E956] uppercase">Fitur</h4>
                    <ul class="space-y-2.5 text-sm text-[#91EAAF]">
                        <li class="flex items-center gap-1.5"><i class="bi bi-moisture text-xs"></i> Sensor Kelembapan Tanah</li>
                        <li class="flex items-center gap-1.5"><i class="bi bi-thermometer-half text-xs"></i> Suhu & Kelembapan Udara</li>
                        <li class="flex items-center gap-1.5"><i class="bi bi-water text-xs"></i> Irigasi Fuzzy Otomatis</li>
                        <li class="flex items-center gap-1.5"><i class="bi bi-graph-up text-xs"></i> Grafik & Riwayat Data</li>
                    </ul>
                </div>

                <!-- Tech Stack -->
                <div class="space-y-4">
                    <h4 class="font-bold text-sm tracking-wider text-[#C3E956] uppercase">Teknologi</h4>
                    <ul class="space-y-2.5 text-sm text-[#91EAAF]">
                        <li class="flex items-center gap-1.5"><i class="bi bi-cpu text-xs"></i> ESP32 IoT</li>
                        <li class="flex items-center gap-1.5"><i class="bi bi-cloud text-xs"></i> Firebase Firestore</li>
                        <li class="flex items-center gap-1.5"><i class="bi bi-code-slash text-xs"></i> Laravel + Vite</li>
                        <li class="flex items-center gap-1.5"><i class="bi bi-palette text-xs"></i> Tailwind CSS</li>
                    </ul>
                </div>

            </div>

            <!-- Bottom bar -->
            <div class="border-t border-white/10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#91EAAF]">
                <span>© {{ date('Y') }} PADI-MIKRO. Sistem Monitoring Pertanian Cerdas.</span>
                <span class="flex items-center gap-1.5">
                    <i class="bi bi-flower1 text-[#C3E956]"></i>
                    Menumbuhkan pertanian yang lebih cerdas.
                </span>
            </div>
        </div>
    </footer>

    <!-- Smooth scroll JS -->
    <script>
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    </script>
</body>
</html>
