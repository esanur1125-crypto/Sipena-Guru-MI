import fs from 'node:fs';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

function resolveFirebaseProjectId(): string {
  const envProjectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim();
  if (envProjectId) return envProjectId;

  try {
    const configUrl = new URL('../../firebase-applet-config.json', import.meta.url);
    const parsed = JSON.parse(fs.readFileSync(configUrl, 'utf8')) as { projectId?: string };
    if (parsed.projectId) return parsed.projectId;
  } catch {
    // Fallback when config JSON is not traced in serverless deployment
  }

  return 'gen-lang-client-0666680047';
}

const app =
  getApps().length === 0
    ? initializeApp({ projectId: resolveFirebaseProjectId() })
    : getApp();

export const adminAuth = getAuth(app);
