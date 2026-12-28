const galleryPhotos = require('./lib/gallery-photos.json')
const activeGallery = require('./lib/gallery-files.cjs')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  env: { GALLERY_FILES: JSON.stringify(activeGallery) },
  async headers() {
    return [{
      source: '/optimized/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }]
  },
  outputFileTracingIncludes: {
    '/': ['./data/concerts/*.json', './public/recordings/previews/*.mp3'],
    '/api/get-concerts': ['./data/concerts/*.json'],
  },
  redirects() {
    const pages = {
      bio: 'biography',
      concerts: 'concerts',
      recordings: 'recordings',
      media: 'media',
      reviews: 'reviews',
      gallery: 'gallery',
      contacts: 'contact',
    }
    return [
      // Keep direct links to the original gallery filenames working.
      ...galleryPhotos.filter(({ file }) => activeGallery.includes(file)).flatMap(({ file, previous }) => previous.map(name => ({
        source: '/gallery/' + encodeURIComponent(name).replace(/[()]/g, '\\$&'),
        destination: '/gallery/' + file,
        permanent: true,
      }))),
      ...Object.entries(pages).map(([path, id]) => ({
        source: '/' + path,
        destination: '/#' + id,
        permanent: false,
      })),
      {
        source: '/concerts/archive/:year',
        destination: '/?archive=:year#concerts',
        permanent: false,
      },
    ]
  },
}

module.exports = nextConfig
