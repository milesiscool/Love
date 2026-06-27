import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Camryn + Miles Forever',
    short_name: 'C+M Forever',
    description: 'A cozy private journey clock for Camryn and Miles.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fff4ec',
    theme_color: '#d67788',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png'
      }
    ]
  };
}
