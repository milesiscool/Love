import { getBlobToken, hasGalleryAccess, isVercelBlobUrl } from '@/lib/gallery-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Streams a private Vercel Blob through our own auth gate, so the underlying
// blob URL is never usable without a valid session. The `u` param is the private
// blob URL (which is itself useless without the server-only token).
export async function GET(request: Request) {
  if (!(await hasGalleryAccess())) {
    return new Response('Unauthorized', { status: 401 });
  }

  const token = getBlobToken();
  if (!token) {
    return new Response('Photo storage is not configured.', { status: 503 });
  }

  const target = new URL(request.url).searchParams.get('u');
  if (!target || !isVercelBlobUrl(target)) {
    return new Response('Bad request', { status: 400 });
  }

  const upstream = await fetch(target, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store'
  }).catch(() => null);

  if (!upstream || !upstream.ok || !upstream.body) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      'Content-Type': upstream.headers.get('content-type') ?? 'image/jpeg',
      'Cache-Control': 'private, max-age=86400',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
