const { readdirSync } = require('node:fs')
const path = require('node:path')

// Inline filenames only. Importing the originals would duplicate the gallery in the build.
const galleryFiles = readdirSync(path.join(__dirname, 'public', 'gallery'), { withFileTypes: true })
  .filter(file => file.isFile() && !file.name.startsWith('.') && /\.(jpe?g|png|webp|avif)$/i.test(file.name))
  .map(file => file.name)

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { GALLERY_FILES: JSON.stringify(galleryFiles) },
  reactStrictMode: true,
  images: {
    // Use one high-quality setting for all responsive photos, covers and artwork.
    qualities: [95],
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
