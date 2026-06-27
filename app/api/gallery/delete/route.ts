import { del } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { getBlobToken, hasGalleryAccess, isVercelBlobUrl } from '@/lib/gallery-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!(await hasGalleryAccess())) {
    return NextResponse.json({ error: 'Not authorized.' }, { status: 401 });
  }

  const token = getBlobToken();
  if (!token) {
    return NextResponse.json({ error: 'Photo storage is not configured.' }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as { url?: string } | null;
  const url = body?.url;
  if (!url || !isVercelBlobUrl(url)) {
    return NextResponse.json({ error: 'Invalid photo reference.' }, { status: 400 });
  }

  try {
    await del(url, { token });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Delete failed.' },
      { status: 500 }
    );
  }
}
