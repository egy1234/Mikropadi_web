<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#1F4B2C">
    <link rel="icon" type="image/png" href="{{ asset('padi_mikro.png') }}">
    <title>Masuk | PADI-MIKRO</title>
    <meta name="description" content="Masuk untuk mengelola lahan dengan PADI-MIKRO.">
    @fonts
    @vite(['resources/css/app.css', 'resources/js/auth.js'])
</head>
<body class="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#F4FFFC] p-4 sm:p-6 lg:p-8 font-sans antialiased text-slate-800">
    <!-- Splash Screen -->
    <div class="splash-screen" id="splash-screen" aria-hidden="true">
        <div class="splash-content">
            <span class="splash-logo">
                <img src="{{ asset('padi_mikro.png') }}" alt="">
            </span>
            <strong>PADI-MIKRO</strong>
            <span class="splash-tagline">Teknologi cerdas untuk pertanian berkelanjutan</span>
            <span class="splash-progress" role="presentation"><span></span></span>
        </div>
    </div>

    <!-- Aksen Lengkungan (Blob / Wave) Dekoratif di Sudut Halaman -->
    <div class="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <!-- Kanan Atas: Mint & Dark Green Glow -->
        <div class="absolute -top-32 -right-32 size-[460px] rounded-full bg-gradient-to-br from-[#91EAAF]/45 to-[#1F4B2C]/20 blur-3xl opacity-80"></div>
        <svg class="absolute -top-12 -right-12 w-80 h-80 text-[#91EAAF] opacity-25" viewBox="0 0 200 200" fill="currentColor">
            <path d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.6,90,-16.3,88.5,-0.9C86.9,14.6,81.2,29.1,72.7,41.9C64.2,54.6,52.9,65.5,39.6,73.1C26.3,80.7,11,85,-4.7,85.2C-20.4,85.4,-40.8,81.5,-55.8,72.4C-70.8,63.3,-80.4,49,-85.7,33.5C-91,18,-92,1.3,-88.4,-14.2C-84.8,-29.7,-76.6,-44,-64.5,-52.1C-52.4,-60.2,-36.4,-62.1,-22.2,-69.2C-8,-76.3,8,-88.6,22.2,-86.8C36.4,-85,48.8,-69.1,44.7,-76.4Z" transform="translate(100 100)" />
        </svg>
        <!-- Kiri Bawah: Dark Green & Mint Glow -->
        <div class="absolute -bottom-36 -left-36 size-[520px] rounded-full bg-gradient-to-tr from-[#1F4B2C]/20 to-[#91EAAF]/40 blur-3xl opacity-80"></div>
        <svg class="absolute -bottom-16 -left-16 w-88 h-88 text-[#1F4B2C] opacity-10" viewBox="0 0 200 200" fill="currentColor">
            <path d="M38.1,-64.3C49.9,-58.3,60.4,-48.7,67.8,-36.9C75.2,-25.1,79.5,-11.1,78.8,2.7C78.1,16.5,72.4,30.1,63.9,41.5C55.4,52.9,44.1,62.1,31.2,67.8C18.3,73.5,3.8,75.7,-10.8,74.5C-25.4,73.3,-40.1,68.7,-52.3,60.4C-64.5,52.1,-74.2,40.1,-79.8,26.3C-85.4,12.5,-86.9,-3.1,-82.9,-17.1C-78.9,-31.1,-69.4,-43.5,-57.4,-50.2C-45.4,-56.9,-30.9,-57.9,-17.8,-62.5C-4.7,-67.1,7,-75.3,19.3,-74.5C31.6,-73.7,44.5,-63.9,38.1,-64.3Z" transform="translate(100 100)" />
        </svg>
    </div>

    <!-- Main Split-Screen Container (Card Utama di Tengah) -->
    <main class="relative z-10 w-full max-w-4xl">
        <div
            class="animate-slide-up relative flex flex-col lg:flex-row w-full overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-100"
            id="auth-card"
        >
            <!-- SISI KIRI (VISUAL / ILUSTRASI - 45% Lebar): Hidden on mobile (< lg), Flex on desktop -->
            <section class="hidden lg:flex lg:w-[45%] relative flex-col justify-between p-8 text-white bg-gradient-to-br from-[#91EAAF] via-[#3A754B] to-[#1F4B2C] overflow-hidden">
                <!-- Ornamen Wave Putih Dinamis di Latar Bawah Visual -->
                <div class="pointer-events-none absolute bottom-0 inset-x-0 overflow-hidden leading-none z-0">
                    <svg class="relative block w-full h-24 text-white" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M0,0 C150,90 350,-40 500,60 C650,160 900,10 1200,40 L1200,120 L0,120 Z" fill="currentColor" opacity="0.18"></path>
                        <path d="M0,20 C200,100 450,0 700,70 C950,140 1050,40 1200,60 L1200,120 L0,120 Z" fill="currentColor" opacity="0.28"></path>
                    </svg>
                </div>

                <!-- Header Brand Sisi Kiri -->
                <div class="relative z-10">
                    <div class="inline-flex items-center gap-2.5 rounded-full bg-white/20 px-3.5 py-1.5 backdrop-blur-md border border-white/30 text-xs font-semibold text-white shadow-sm">
                        <img src="{{ asset('padi_mikro.png') }}" alt="" class="size-4 object-contain">
                        <span>PADI-MIKRO Smart Farming</span>
                    </div>
                </div>

                <!-- Masking Bulat Gambar Petani dengan Animasi Floating -->
                <div class="relative z-10 my-auto py-6 text-center">
                    <div class="animate-float relative mx-auto size-52 sm:size-60 rounded-full p-2 bg-white/30 backdrop-blur-md shadow-2xl border-2 border-white/60">
                        <div class="size-full rounded-full overflow-hidden shadow-inner">
                            <img
                                src="{{ file_exists(public_path('petani-bg.webp')) ? asset('petani-bg.webp') : (file_exists(public_path('petani-bg.jpg')) ? asset('petani-bg.jpg') : asset('petani.jpg')) }}"
                                alt="Petani PADI-MIKRO"
                                class="size-full object-cover object-center transition-transform duration-700 hover:scale-105"
                            >
                        </div>
                    </div>
                    <div class="mt-5 space-y-1">
                        <h3 class="text-lg font-bold text-white drop-shadow-sm">Selamat Datang di PADI-MIKRO</h3>
                        <p class="text-xs text-white/85 max-w-[260px] mx-auto leading-relaxed">Teknologi cerdas untuk memantau lahan padi Anda secara presisi.</p>
                    </div>
                </div>

                <!-- Footer Sisi Kiri -->
                <div class="relative z-10 flex items-center justify-between text-[11px] text-white/80 pt-2 border-t border-white/20">
                    <span>Irigasi Hemat Air</span>
                    <span>Node ESP32 Aktif</span>
                </div>
            </section>

            <!-- SISI KANAN (FORM LOGIN - 55% Lebar): 100% on mobile, 55% on desktop -->
            <section class="w-full lg:w-[55%] flex flex-col justify-center p-7 sm:p-10 bg-white" aria-labelledby="auth-title">
                <!-- Heading Form -->
                <div class="mb-5">
                    <div class="flex items-center justify-between mb-2 lg:hidden">
                        <span class="inline-flex items-center gap-2 text-xs font-bold text-[#1F4B2C]">
                            <img src="{{ asset('padi_mikro.png') }}" alt="" class="size-4 object-contain"> PADI-MIKRO
                        </span>
                    </div>
                    <h1 class="text-2xl sm:text-3xl font-extrabold text-[#1F4B2C] tracking-tight" id="auth-title">
                        Mulai dari Lahanmu
                    </h1>
                    <p class="text-xs text-slate-500 mt-1">Masuk untuk memantau kondisi lahan dan irigasi.</p>
                </div>

                <!-- Switch Role (Petani / Admin) Pill Style -->
                <div class="relative grid grid-cols-2 rounded-full bg-slate-100 p-1 mb-6" role="group" aria-label="Pilih jenis akun">
                    <div
                        class="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#C3E956] shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        id="role-indicator"
                        aria-hidden="true"
                    ></div>
                    <button
                        class="relative z-10 flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold text-[#1F4B2C] transition-colors duration-200"
                        id="role-farmer-btn"
                        type="button"
                        data-auth-role="farmer"
                        aria-pressed="true"
                    >
                        <i class="bi bi-person text-sm"></i>
                        <span>Petani</span>
                    </button>
                    <button
                        class="relative z-10 flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold text-slate-500 transition-colors duration-200 hover:text-slate-800"
                        id="role-admin-btn"
                        type="button"
                        data-auth-role="admin"
                        aria-pressed="false"
                    >
                        <i class="bi bi-shield-check text-sm"></i>
                        <span>Admin</span>
                    </button>
                </div>

                <p class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 mb-4 shadow-sm" id="auth-feedback" role="alert" hidden></p>

                <!-- Form Login dengan Gaya Underline Input & Floating Label -->
                <form class="space-y-6" id="login-form">
                    <!-- Underline Input Email -->
                    <div class="relative border-b-2 border-slate-200 transition-colors duration-200 focus-within:border-[#4D7111]">
                        <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center text-slate-400">
                            <i class="bi bi-envelope text-base"></i>
                        </div>
                        <input
                            class="peer block w-full border-0 bg-transparent pt-5 pb-2 pr-2 pl-7 text-sm font-medium text-slate-800 placeholder-transparent focus:outline-none focus:ring-0"
                            id="login-email"
                            name="email"
                            type="email"
                            autocomplete="email"
                            placeholder="Email"
                            required
                        >
                        <label
                            class="pointer-events-none absolute top-4 left-7 text-xs font-medium text-slate-400 transition-all duration-200 origin-left peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:text-slate-400 peer-focus:top-0.5 peer-focus:text-[10px] peer-focus:font-bold peer-focus:text-[#4D7111] peer-[:not(:placeholder-shown)]:top-0.5 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:font-bold peer-[:not(:placeholder-shown)]:text-[#4D7111]"
                            for="login-email"
                        >
                            Email Petani / Admin
                        </label>
                    </div>

                    <!-- Underline Input Password -->
                    <div class="relative border-b-2 border-slate-200 transition-colors duration-200 focus-within:border-[#4D7111]">
                        <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center text-slate-400">
                            <i class="bi bi-lock text-base"></i>
                        </div>
                        <input
                            class="peer block w-full border-0 bg-transparent pt-5 pb-2 pr-9 pl-7 text-sm font-medium text-slate-800 placeholder-transparent focus:outline-none focus:ring-0"
                            id="login-password"
                            name="password"
                            type="password"
                            autocomplete="current-password"
                            placeholder="Password"
                            required
                        >
                        <label
                            class="pointer-events-none absolute top-4 left-7 text-xs font-medium text-slate-400 transition-all duration-200 origin-left peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:text-slate-400 peer-focus:top-0.5 peer-focus:text-[10px] peer-focus:font-bold peer-focus:text-[#4D7111] peer-[:not(:placeholder-shown)]:top-0.5 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:font-bold peer-[:not(:placeholder-shown)]:text-[#4D7111]"
                            for="login-password"
                        >
                            Password
                        </label>
                        <button
                            class="absolute inset-y-0 right-0 flex items-center text-slate-400 transition hover:text-[#4D7111] focus:outline-none"
                            id="toggle-password"
                            type="button"
                            aria-label="Tampilkan atau sembunyikan password"
                        >
                            <i class="bi bi-eye text-base" id="toggle-password-icon" aria-hidden="true"></i>
                        </button>
                    </div>

                    <!-- Tombol Masuk Hijau Solid #1F4B2C -->
                    <button
                        class="group mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F4B2C] hover:bg-[#183c23] py-3 px-6 text-sm font-bold text-white shadow-lg shadow-[#1F4B2C]/20 transition-all duration-200 hover:scale-[1.02] active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
                        id="login-submit"
                        type="submit"
                    >
                        <span>Masuk</span>
                        <i class="bi bi-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true"></i>
                    </button>

                    <p class="text-center text-[11px] leading-relaxed text-slate-500 pt-1" id="admin-note" hidden>Akun Admin hanya dapat dibuat oleh pengelola PADI-MIKRO.</p>
                </form>

                <!-- Footer Bawah Form -->
                <div class="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span class="flex items-center gap-1.5">
                        <span class="size-1.5 rounded-full bg-[#4D7111]" aria-hidden="true"></span>
                        PADI-MIKRO Smart Farming
                    </span>
                    <span>v2.0</span>
                </div>
            </section>
        </div>
    </main>
</body>
</html>
