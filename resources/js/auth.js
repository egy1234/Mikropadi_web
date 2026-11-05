import { firebaseConfig } from './firebase-config';

const elements = {
    adminNote: document.querySelector('#admin-note'),
    card: document.querySelector('#auth-card'),
    feedback: document.querySelector('#auth-feedback'),
    loginEmail: document.querySelector('#login-email'),
    loginForm: document.querySelector('#login-form'),
    loginPassword: document.querySelector('#login-password'),
    loginSubmit: document.querySelector('#login-submit'),
    roleIndicator: document.querySelector('#role-indicator'),
    title: document.querySelector('#auth-title'),
    togglePassword: document.querySelector('#toggle-password'),
    togglePasswordIcon: document.querySelector('#toggle-password-icon'),
};

let auth = null;
let firebaseModules = null;
let selectedRole = 'farmer';
let isSubmitting = false;

function triggerCardShake() {
    if (!elements.card) return;
    elements.card.classList.remove('animate-shake');
    void elements.card.offsetWidth; // Trigger DOM reflow
    elements.card.classList.add('animate-shake');
}

function showFeedback(message) {
    elements.feedback.textContent = message;
    elements.feedback.hidden = false;
    triggerCardShake();
}

function clearFeedback() {
    elements.feedback.textContent = '';
    elements.feedback.hidden = true;
}

function authErrorMessage(error) {
    const messages = {
        'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk dengan akunmu.',
        'auth/invalid-credential': 'Email atau password salah.',
        'auth/invalid-email': 'Format email tidak valid.',
        'auth/network-request-failed': 'Koneksi terganggu. Periksa internet lalu coba lagi.',
        'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa saat nanti.',
        'auth/user-disabled': 'Akun ini dinonaktifkan. Hubungi pengelola.',
        'auth/weak-password': 'Password terlalu lemah. Gunakan minimal 8 karakter.',
    };

    return messages[error.code] ?? 'Autentikasi gagal. Periksa data akun dan coba lagi.';
}

function setButtonBusy(button, busy, label) {
    button.disabled = busy;
    if (busy) {
        button.innerHTML = `
            <span class="inline-block size-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" aria-hidden="true"></span>
            <span>Memproses...</span>
        `;
    } else {
        button.innerHTML = `
            <span>${label}</span>
            <i class="bi bi-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true"></i>
        `;
    }
}

elements.togglePassword?.addEventListener('click', () => {
    if (!elements.loginPassword) return;
    const isPassword = elements.loginPassword.type === 'password';
    elements.loginPassword.type = isPassword ? 'text' : 'password';
    if (elements.togglePasswordIcon) {
        elements.togglePasswordIcon.className = isPassword ? 'bi bi-eye-slash text-base' : 'bi bi-eye text-base';
    }
});

document.querySelectorAll('[data-auth-role]').forEach((button) => {
    button.addEventListener('click', () => {
        selectedRole = button.dataset.authRole;
        const isFarmer = selectedRole === 'farmer';

        if (elements.roleIndicator) {
            if (isFarmer) {
                elements.roleIndicator.classList.remove('translate-x-full');
            } else {
                elements.roleIndicator.classList.add('translate-x-full');
            }
        }

        document.querySelectorAll('[data-auth-role]').forEach((roleButton) => {
            const isSelected = roleButton === button;
            roleButton.setAttribute('aria-pressed', String(isSelected));
            if (isSelected) {
                roleButton.classList.add('text-[#1F4B2C]');
                roleButton.classList.remove('text-slate-500');
            } else {
                roleButton.classList.remove('text-[#1F4B2C]');
                roleButton.classList.add('text-slate-500');
            }
        });

        elements.title.textContent = selectedRole === 'admin'
            ? 'Masuk ke Panel Admin'
            : 'Mulai dari Lahanmu';
        elements.adminNote.hidden = selectedRole !== 'admin';
        clearFeedback();
    });
});

elements.loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) {
        return;
    }

    clearFeedback();

    if (!auth || !firebaseModules) {
        showFeedback('Firebase belum siap. Periksa konfigurasi lalu coba lagi.');
        return;
    }

    isSubmitting = true;
    const requestedRole = selectedRole;
    setButtonBusy(elements.loginSubmit, true, 'Masuk');

    try {
        const credentials = await firebaseModules.signInWithEmailAndPassword(
            auth,
            elements.loginEmail.value.trim(),
            elements.loginPassword.value,
        );
        const tokenResult = await firebaseModules.getIdTokenResult(credentials.user);
        const isAdmin = tokenResult.claims.admin === true;

        if ((requestedRole === 'admin') !== isAdmin) {
            await firebaseModules.signOut(auth);
            showFeedback(requestedRole === 'admin'
                ? 'Akun ini tidak memiliki akses Admin. Periksa pilihan role atau hubungi pengelola.'
                : 'Akun ini terdaftar sebagai Admin. Pilih role Admin untuk melanjutkan.');
            return;
        }

        window.location.assign(isAdmin ? '/admin' : '/petani');
    } catch (error) {
        console.error('Firebase Authentication login failed:', error);
        showFeedback(authErrorMessage(error));
    } finally {
        isSubmitting = false;
        setButtonBusy(elements.loginSubmit, false, 'Masuk');
    }
});

const requiredConfig = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.appId,
];

if (requiredConfig.some((value) => !value)) {
    showFeedback('Firebase belum dikonfigurasi. Isi VITE_FIREBASE_* di file .env lalu jalankan ulang Vite.');
} else {
    void (async () => {
        try {
            const [appSdk, authSdk] = await Promise.all([
                import('firebase/app'),
                import('firebase/auth'),
            ]);
            const app = appSdk.initializeApp(firebaseConfig);
            firebaseModules = authSdk;
            auth = firebaseModules.getAuth(app);

            firebaseModules.onAuthStateChanged(auth, async (user) => {
                if (!user || isSubmitting) {
                    return;
                }

                try {
                    const tokenResult = await firebaseModules.getIdTokenResult(user);
                    window.location.replace(tokenResult.claims.admin === true ? '/admin' : '/petani');
                } catch (error) {
                    console.error('Firebase Authentication role check failed:', error);
                    try {
                        await firebaseModules.signOut(auth);
                    } catch (signOutError) {
                        console.error('Firebase Authentication sign-out after role check failed:', signOutError);
                    }
                    showFeedback('Role akun belum dapat diverifikasi. Muat ulang halaman atau coba lagi.');
                }
            }, (error) => {
                console.error('Firebase Authentication state listener failed:', error);
                showFeedback('Status akun tidak dapat diperiksa. Muat ulang halaman atau coba lagi.');
            });
        } catch (error) {
            console.error('Firebase Authentication initialization failed:', error);
            showFeedback('Firebase gagal dimulai. Periksa konfigurasi lalu muat ulang halaman.');
        }
    })();
}

window.setTimeout(() => {
    document.querySelector('#splash-screen')?.classList.add('splash-screen--done');
}, 1450);
