import { readFile } from 'node:fs/promises';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const targetEmail = 'admin@mikropadi.com';

async function setAdminClaim() {
    try {
        // Ganti serviceAccountKey.json jika nama file Service Account Key berbeda.
        const serviceAccountPath = new URL('./serviceAccountKey.json', import.meta.url);
        const serviceAccount = JSON.parse(await readFile(serviceAccountPath, 'utf8'));
        const app = initializeApp({ credential: cert(serviceAccount) });
        const auth = getAuth(app);
        const user = await auth.getUserByEmail(targetEmail);

        await auth.setCustomUserClaims(user.uid, {
            ...user.customClaims,
            admin: true,
        });

        console.log(`Berhasil memberikan custom claim admin=true ke ${targetEmail} (UID: ${user.uid}).`);
    } catch (error) {
        console.error('Gagal memberikan custom claim Admin:', error);
        process.exitCode = 1;
    }
}

await setAdminClaim();
