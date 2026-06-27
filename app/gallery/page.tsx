import Link from 'next/link';
import { list } from '@vercel/blob';
import { ThemeToggle } from '@/components/theme-toggle';
import { PhotoGallery, type GalleryPhoto } from '@/components/photo-gallery';
import { GALLERY_PREFIX, getBlobToken, isGalleryConfigured } from '@/lib/gallery-auth';

export const dynamic = 'force-dynamic';

export default async function GalleryPage() {
  const configured = isGalleryConfigured();
  let photos: GalleryPhoto[] = [];

  if (configured) {
    const token = getBlobToken();
    try {
      const { blobs } = await list({ prefix: GALLERY_PREFIX, token: token ?? undefined, limit: 1000 });
      photos = blobs.map((b) => ({
        url: b.url,
        pathname: b.pathname,
        uploadedAt: typeof b.uploadedAt === 'string' ? b.uploadedAt : new Date(b.uploadedAt).toISOString()
      }));
    } catch {
      photos = [];
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:py-10">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-muted">Our Story</p>
          <h1 className="font-display text-3xl sm:text-4xl">Our Photos</h1>
          <Link href="/" className="mt-1 inline-block text-sm text-accent hover:underline">
            ← Back to our timeline
          </Link>
        </div>
        <ThemeToggle />
      </header>

      <PhotoGallery photos={photos} configured={configured} />
    </main>
  );
}
