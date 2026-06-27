'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export type GalleryPhoto = {
  url: string;
  pathname: string;
  uploadedAt: string;
};

type Props = {
  photos: GalleryPhoto[];
  configured: boolean;
};

const MAX_EDGE = 2560;
const JPEG_QUALITY = 0.85;
const PASSTHROUGH = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

function imgSrc(url: string) {
  return `/api/gallery/image?u=${encodeURIComponent(url)}`;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('decode-failed'));
    };
    img.src = url;
  });
}

// Resize/recompress on the client so uploads stay small and display-safe (JPEG).
// Falls back to the original file when it's already a small, supported type.
async function prepareFile(file: File): Promise<File> {
  const small = file.size <= 1_200_000 && PASSTHROUGH.has(file.type);
  if (small) {
    return file;
  }

  try {
    const img = await loadImage(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no-canvas');
    ctx.drawImage(img, 0, 0, width, height);

    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', JPEG_QUALITY)
    );
    if (!blob) throw new Error('encode-failed');

    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    // Could not decode (e.g. HEIC on a non-Safari browser). Upload the original
    // if it's a supported type and small enough; otherwise signal failure.
    if (PASSTHROUGH.has(file.type) && file.size <= 4 * 1024 * 1024) {
      return file;
    }
    throw new Error('unsupported');
  }
}

export function PhotoGallery({ photos, configured }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<GalleryPhoto | null>(null);

  const sorted = useMemo(
    () => [...photos].sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)),
    [photos]
  );

  const onFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setError(null);
      setBusy(true);
      const files = Array.from(fileList);
      let done = 0;
      let failed = 0;

      for (const file of files) {
        setStatus(`Uploading ${done + failed + 1} of ${files.length}…`);
        try {
          const prepared = await prepareFile(file);
          const fd = new FormData();
          fd.append('file', prepared);
          const res = await fetch('/api/gallery/upload', { method: 'POST', body: fd });
          if (!res.ok) {
            const body = (await res.json().catch(() => null)) as { error?: string } | null;
            throw new Error(body?.error || 'Upload failed');
          }
          done += 1;
        } catch (err) {
          failed += 1;
          setError(err instanceof Error ? err.message : 'Some photos could not be uploaded.');
        }
      }

      setBusy(false);
      setStatus(null);
      if (inputRef.current) inputRef.current.value = '';
      if (done > 0) router.refresh();
    },
    [router]
  );

  const onDelete = useCallback(
    async (photo: GalleryPhoto) => {
      if (!window.confirm('Remove this photo?')) return;
      try {
        const res = await fetch('/api/gallery/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: photo.url })
        });
        if (!res.ok) throw new Error('Delete failed');
        if (lightbox?.pathname === photo.pathname) setLightbox(null);
        router.refresh();
      } catch {
        setError('Could not remove that photo.');
      }
    },
    [router, lightbox]
  );

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-border/80 bg-card/58 p-6 shadow-[0_24px_48px_rgba(90,38,38,0.16)] backdrop-blur-xl">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-muted">Just Ours</p>
          <h2 className="font-display mt-2 text-3xl">Our Photos</h2>
          <p className="mt-2 text-sm text-muted">A private little folder for our favorite moments.</p>
        </div>
        {configured && (
          <div className="flex flex-col items-end gap-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent px-5 py-2.5 text-sm font-medium text-paper shadow-[0_10px_24px_rgba(94,38,56,0.22)] transition hover:brightness-105 disabled:opacity-60"
            >
              {busy ? status ?? 'Uploading…' : '＋ Add photos'}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => void onFiles(e.target.files)}
            />
          </div>
        )}
      </header>

      {error && (
        <p className="mb-4 rounded-xl border border-accent/40 bg-paper/70 px-4 py-2 text-sm text-accent">{error}</p>
      )}

      {!configured ? (
        <div className="rounded-2xl border border-border/80 bg-paper/60 p-6 text-sm text-muted">
          <p className="font-medium text-ink">Photo storage isn’t set up yet.</p>
          <p className="mt-2">
            Add a Vercel Blob store to this project (Vercel dashboard → Storage → Create → Blob). That adds a{' '}
            <code className="rounded bg-card/80 px-1">BLOB_READ_WRITE_TOKEN</code> automatically, and uploads will turn on
            here — no code changes needed.
          </p>
        </div>
      ) : sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-paper/50 p-10 text-center text-sm text-muted">
          No photos yet. Tap <span className="font-medium text-ink">Add photos</span> to start our little gallery. 💕
        </div>
      ) : (
        <div className="[column-fill:_balance] columns-2 gap-3 sm:columns-3 lg:columns-4">
          {sorted.map((photo) => (
            <figure key={photo.pathname} className="group relative mb-3 break-inside-avoid">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgSrc(photo.url)}
                alt="Our memory"
                loading="lazy"
                onClick={() => setLightbox(photo)}
                className="w-full cursor-zoom-in rounded-2xl border border-border/60 bg-paper/40 shadow-[0_8px_20px_rgba(90,38,38,0.12)] transition group-hover:brightness-105"
              />
              <button
                type="button"
                onClick={() => void onDelete(photo)}
                aria-label="Remove photo"
                className="absolute right-2 top-2 hidden h-8 w-8 items-center justify-center rounded-full bg-ink/70 text-paper backdrop-blur transition hover:bg-ink group-hover:flex"
              >
                ✕
              </button>
            </figure>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc(lightbox.url)}
            alt="Our memory"
            className="max-h-[90vh] max-w-full rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.4)]"
          />
        </div>
      )}
    </section>
  );
}
