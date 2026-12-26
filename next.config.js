const { readdirSync, readFileSync, statSync } = require('node:fs')
const path = require('node:path')

// Prefer the original filename over numbered copies. Only read image data for size collisions.
function galleryFiles() {
  const folder = path.join(__dirname, 'public', 'gallery')
  const bySize = new Map()
  return readdirSync(folder, { withFileTypes: true })
    .filter(file => file.isFile() && !file.name.startsWith('.') && /\.(jpe?g|png|webp|avif)$/i.test(file.name))
    .map(file => file.name)
    .sort((a, b) => a.length - b.length || a.localeCompare(b, 'en'))
    .filter(name => {
      const file = path.join(folder, name)
      const size = statSync(file).size
      const candidates = bySize.get(size) ?? []
      if (candidates.some(other => readFileSync(other).equals(readFileSync(file)))) return false
      candidates.push(file)
      bySize.set(size, candidates)
      return true
    })
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { GALLERY_FILES: JSON.stringify(galleryFiles()) },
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
