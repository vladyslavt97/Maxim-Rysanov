const path = require('node:path')
const sharp = require('sharp')
const galleryPhotos = require('./lib/gallery-photos.json')
const activeGallery = require('./lib/gallery-files.cjs')

// Keep decoded mobile photos near 32 MiB or less, including tall portraits.
// Only read headers during configuration. Never load the originals into page props.
const deviceSizes = [640, 750, 828, 1080, 1200, 1920, 2048, 2304, 3200, 3840]
async function viewerPhoto(name) {
  const { autoOrient: { width, height } } = await sharp(path.join(__dirname, 'public', 'gallery', name)).metadata()
  const maxPixels = 8_000_000
  const mobileWidth = width * height <= maxPixels ? null
    : deviceSizes.filter(size => size * size * height / width <= maxPixels).pop() ?? deviceSizes[0]
  return { name, mobileWidth, ratio: width / height }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    deviceSizes,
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

module.exports = async () => {
  const files = await Promise.all(activeGallery.map(viewerPhoto))
  return { ...nextConfig, env: { GALLERY_FILES: JSON.stringify(files) } }
}
