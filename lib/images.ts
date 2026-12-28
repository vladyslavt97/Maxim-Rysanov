import manifest from "./image-manifest.json";

type Asset = { id?: string; width: number; height: number; widths: number[] };
const images: Record<string, Asset> = manifest;

// Public source URLs are stable keys. Only content-versioned derivatives enter srcSet.
export function variants(src: string) {
    const asset = images[src];
    if (!asset?.id) return [];
    return asset.widths.map(width => ({ width, url: `/optimized/${asset.id}-${width}.webp` }));
}

export function responsiveImage(src: string) {
    const candidates = variants(src);
    const fallback = candidates.find(item => item.width >= 640) ?? candidates.at(-1);
    return {
        fallback: fallback?.url ?? src,
        srcSet: candidates.map(item => `${item.url} ${item.width}w`).join(", ") || undefined,
    };
}

export function dimensions(src: string) {
    const { width, height } = images[src];
    return { width, height };
}
