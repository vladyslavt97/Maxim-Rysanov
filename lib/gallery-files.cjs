const { readdirSync, readFileSync, statSync } = require('node:fs')
const path = require('node:path')
const galleryPhotos = require('./gallery-photos.json')

// Prefer the numbered gallery photo if a camera original is added again.
function galleryFiles() {
  const folder = path.join(__dirname, '..', 'public', 'gallery')
  const firstPhoto = galleryPhotos.find(photo => photo.first)?.file
  const hidden = new Set(galleryPhotos.filter(photo => photo.hidden).map(photo => photo.file))
  const bySize = new Map()
  return readdirSync(folder, { withFileTypes: true })
    .filter(file => file.isFile() && !file.name.startsWith('.') && /\.(jpe?g|png|webp|avif)$/i.test(file.name))
    .map(file => file.name)
    .filter(name => !hidden.has(name))
    .sort((a, b) => Number(/^\d+-/.test(b)) - Number(/^\d+-/.test(a)) || a.length - b.length || a.localeCompare(b, 'en'))
    .filter(name => {
      const file = path.join(folder, name)
      const size = statSync(file).size
      const candidates = bySize.get(size) ?? []
      if (candidates.some(other => readFileSync(other).equals(readFileSync(file)))) return false
      candidates.push(file)
      bySize.set(size, candidates)
      return true
    })
    .sort((a, b) => Number(b === firstPhoto) - Number(a === firstPhoto) || a.localeCompare(b, 'en', { numeric: true }))
}

module.exports = galleryFiles()
