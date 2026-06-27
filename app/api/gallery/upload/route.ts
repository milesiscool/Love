import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { GALLERY_PREFIX, getBlobToken, hasGalleryAccess } from '@/lib/gallery-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Images are resized client-side before upload, so they comfortably fit under
// Vercel's serverless request-body limit. This is a hard guard in case a raw file
// slips through.
const MAX_BYTES = 4 * 1024 * 1024;

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export async function POST(request: Request) {
  if (!(await hasGalleryAccess())) {
    return NextResponse.json({ error: 'Not authorized.' }, { status: 401 });
  }

  const token = getBlobToken();
  if (!token) {
    return NextResponse.json(
      { error: 'Photo storage is not set up yet. Add a Vercel Blob store to enable uploads.' },
      { status: 503 }
    );
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No image provided.' }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: 'Unsupported image type.' }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Image is too large after processing.' }, { status: 413 });
  }

  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : file.type === 'image/gif' ? 'gif' : 'jpg';

  try {
    const blob = await put(`${GALLERY_PREFIX}photo.${extension}`, file, {
      access: 'private',
      addRandomSuffix: true,
      contentType: file.type,
      token
    });
    return NextResponse.json({ ok: true, pathname: blob.pathname });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed.' },
      { status: 500 }
    );
  }
}
