// URLs for the intro stickers. Images are cached for a day, so when a
// sticker's artwork changes, bump its version here: the new ?v= address makes
// every browser fetch the new file instead of its cached copy. index.html's
// early preloads mirror this map (keep them in step).
export const stickerVersions: Record<string, number> = {
  frisbee: 2, // the updated skyler-frisbee sticker
}

export function stickerUrl(file: string, size: 'full' | 'small' = 'full'): string {
  const v = stickerVersions[file]
  return `/assets/intro/${file}${size === 'small' ? '-320' : ''}.webp${v ? `?v=${v}` : ''}`
}
