import { cookies } from 'next/headers';
import { decryptSession } from '@/lib/session';
import { getAdminCookieSecret, getViewerCookieSecret } from '@/lib/env';

// All gallery blobs live under this prefix so we can list just the photos.
export const GALLERY_PREFIX = 'gallery/';

/**
 * True if the current request carries a valid viewer or admin session cookie.
 * Used to guard the gallery API routes (defense in depth alongside middleware).
 */
export async function hasGalleryAccess(): Promise<boolean> {
  const store = cookies();

  const viewerToken = store.get('viewer_session')?.value;
  if (viewerToken) {
    const payload = await decryptSession(viewerToken, getViewerCookieSecret());
    if (payload?.role === 'viewer') {
      return true;
    }
  }

  const adminToken = store.get('admin_session')?.value;
  if (adminToken) {
    const payload = await decryptSession(adminToken, getAdminCookieSecret());
    if (payload?.role === 'admin') {
      return true;
    }
  }

  return false;
}

export function getBlobToken(): string | null {
  return process.env.BLOB_READ_WRITE_TOKEN ?? null;
}

export function isGalleryConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

// Only proxy/delete blobs that live on Vercel Blob storage hosts.
export function isVercelBlobUrl(value: string): boolean {
  try {
    return new URL(value).hostname.endsWith('.blob.vercel-storage.com');
  } catch {
    return false;
  }
}
