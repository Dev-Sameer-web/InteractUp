
import { cert, getApp, getApps, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'node:fs';
import path from 'node:path';

const serviceAccountPath = path.resolve(
  process.cwd(),
  'private',
  'firebase-service-account.json'
);

if (!fs.existsSync(serviceAccountPath)) {
  throw new Error(
    'Firebase service account file not found: ' + serviceAccountPath
  );
}

const serviceAccount = JSON.parse(
  fs.readFileSync(serviceAccountPath, 'utf8')
) as ServiceAccount;

const firebaseAdminApp = getApps().length
  ? getApp()
  : initializeApp({
      credential: cert(serviceAccount),
      projectId: 'interactup-5a66c',
    });

export const firebaseAdminAuth = getAuth(firebaseAdminApp);