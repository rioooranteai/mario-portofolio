const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Tambahkan basePath ke path aset di /public, mis. "/images/x.webp". */
export function asset(path: string): string {
  if (/^(https?:)?\/\//.test(path)) return path;
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Lebar versi kecil yang dibuat oleh scripts/resize-images.mjs. */
export const IMAGE_WIDTHS = [640, 1280, 1920] as const;

/** Path versi kecil, mis. "/images/a/01.webp" -> "/images/a/01.w1280.webp" (juga .jpg). */
export function resized(path: string, width: (typeof IMAGE_WIDTHS)[number]): string {
  return asset(path.replace(/\.(webp|jpe?g)$/i, (ext) => `.w${width}${ext}`));
}

/**
 * Props untuk <img> responsif: browser memilih versi terkecil yang cukup
 * tajam untuk lebar tampilan (`sizes`) dan kepadatan layar perangkat.
 * Hanya untuk gambar .webp/.jpg di /public/images/projects.
 */
export function responsiveImage(path: string, sizes: string) {
  return {
    src: resized(path, 1280),
    srcSet: IMAGE_WIDTHS.map((w) => `${resized(path, w)} ${w}w`).join(", "),
    sizes,
  };
}
