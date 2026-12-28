// An open homepage can still hold the previous Payload URLs after a photo import.
// Serve both releases from the same bundled files. Later imports and admin uploads
// keep their own URLs.
const studioFiles = new Map<string, string>()
for (const [slot, previous, current] of [
  ['1-left', '60162491', '69fa43db'],
  ['1-right', 'cda66a6e', 'e84950a0'],
  ['2-left', '3a6281a4', '9bba77cf'],
  ['2-right', '8bb69850', '16da85cb'],
  ['3-left', 'e7f18362', '619b1b3c'],
  ['3-right', '2a51476b', '33f23151'],
]) {
  const file = `photo-hero-${slot}-${current}.webp`
  const path = `/brand/hero/${file}`
  studioFiles.set(file, path)
  studioFiles.set(`photo-hero-${slot}-${previous}.webp`, path)
}

export function heroImageUrl(url: string): string {
  const file = url.split(/[?#]/, 1)[0]?.split('/').pop()
  return (file && studioFiles.get(file)) || url
}
