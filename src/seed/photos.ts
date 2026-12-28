/**
 * Puts the files in /photos on the site: `bun run photos`.
 * The file name decides where a photo goes. Running it again replaces photos added by an earlier run.
 * Photos uploaded in the admin under other names stay in the library.
 */
import { createHash } from 'node:crypto'
import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { Media } from '@/payload-types'

const DIR = path.resolve(process.cwd(), 'photos')
const context = { skipRevalidate: true }
const heroOnly = process.argv[2] === 'hero'

interface Slot {
  alt: { en: string; ar: string }
  collection?: 'products' | 'categories' | 'bundles'
  slug?: string
}

const product = (slug: string, en: string, ar: string): Slot => ({ collection: 'products', slug, alt: { en, ar } })
const category = (slug: string, en: string, ar: string): Slot => ({ collection: 'categories', slug, alt: { en, ar } })
const bundle = (slug: string, en: string, ar: string): Slot => ({ collection: 'bundles', slug, alt: { en, ar } })
const home = (en: string, ar: string): Slot => ({ alt: { en, ar } })

const SLOTS: Record<string, Slot> = {
  'sidr-honey': product('sidr-honey', 'Honeymoon Sidr honey jar', 'برطمان عسل السدر من شهر العسل'),
  'wildflower-honey': product('wildflower-honey', 'Honeymoon wildflower honey jar', 'برطمان عسل أزهار برية من شهر العسل'),
  'natural-honey': product('natural-honey', 'Honeymoon natural honey jar', 'برطمان عسل طبيعي من شهر العسل'),
  'manuka-umf20': product('kare-manuka-umf-20', 'KĀRE Mānuka honey UMF 20+', 'عسل مانوكا كاري UMF 20+\u200e'),
  'manuka-umf25': product('kare-manuka-umf-25', 'KĀRE Mānuka honey UMF 25+', 'عسل مانوكا كاري UMF 25+\u200e'),
  'category-sidr': category('sidr', 'Sidr honey', 'عسل السدر'),
  'category-natural': category('natural', 'Wildflower and natural honey', 'عسل الأزهار البرية والعسل الطبيعي'),
  'category-manuka': category('manuka', 'Mānuka honey', 'عسل المانوكا'),
  'gift-honey-trio': bundle('honey-trio', 'Sidr, wildflower and natural honey jars', 'برطمانات عسل السدر والأزهار البرية والعسل الطبيعي'),
  'gift-manuka-20-pair': bundle('manuka-umf-20-pair', 'Two jars of Mānuka UMF 20+', 'برطمانان من مانوكا UMF 20+\u200e'),
  'gift-manuka-25-pair': bundle('manuka-umf-25-pair', 'Two jars of Mānuka UMF 25+', 'برطمانان من مانوكا UMF 25+\u200e'),
  'hero-1-left': home('Sidr and wildflower honey with honeycomb', 'عسل السدر والأزهار البرية مع قرص عسل'),
  'hero-1-right': home('Natural honey and Mānuka UMF 20+', 'عسل طبيعي وعسل مانوكا UMF 20+\u200e'),
  'hero-2-left': home('Sidr honey with fresh sidr leaves', 'عسل السدر مع أوراق السدر الطازجة'),
  'hero-2-right': home('Honey, Arabic coffee and dates', 'عسل وقهوة عربية وتمر'),
  'hero-3-left': home('Mānuka UMF 20+ with mānuka blossoms', 'عسل مانوكا UMF 20+ مع أزهار المانوكا'),
  'hero-3-right': home('Mānuka UMF 25+ with dark amber honey', 'عسل مانوكا UMF 25+ مع عسل عنبري داكن'),
  'use-1': home('Honey for breakfast', 'عسل للفطور'),
  'use-2': home('Honey with tea', 'عسل مع الشاي'),
  'use-3': home('Honey for the majlis', 'عسل للمجلس'),
  'use-4': home('Mānuka honey', 'عسل المانوكا'),
  story: home('Honeycomb', 'قرص عسل'),
  corporate: home('Honey gift boxes', 'صناديق هدايا العسل'),
}

/**
 * The banner slides after the first one, and for every slide the photos to use until its own
 * "hero-1-left" and "hero-1-right" exist.
 */
const MORE_SLIDES = [
  { en: 'Rich Sidr for the majlis', ar: 'عسل سدر غني للمجلس' },
  { en: 'Mānuka from New Zealand', ar: 'مانوكا من نيوزيلندا' },
]
const STAND_INS = [
  ['story', 'wildflower-honey-detail'],
  ['use-3', 'sidr-honey-detail'],
  ['category-manuka', 'manuka-umf20-detail'],
]

const DETAIL_ALT = { en: 'Honey close up', ar: 'صورة مقرّبة للعسل' }

/**
 * "sidr-honey-2" is the second gallery photo of "sidr-honey", and "sidr-honey-500g" the photo of
 * its 500 g jar. "sidr-honey-detail" is the honey close up on the product page. Exact names such as "use-1" win.
 */
function findSlot(name: string): { key: string; position: number; grams?: number; detail?: boolean } | undefined {
  if (SLOTS[name]) return { key: name, position: 0 }
  const [, product, grams] = /^(.+)-(\d+)g$/.exec(name) ?? []
  if (product && grams && SLOTS[product]?.collection === 'products') return { key: product, position: 0, grams: Number(grams) }
  const detail = name.endsWith('-detail') ? name.slice(0, -'-detail'.length) : undefined
  if (detail && SLOTS[detail]?.collection === 'products') return { key: detail, position: 0, detail: true }
  const [, key, number] = /^(.+)-([2-9])$/.exec(name) ?? []
  const slot = key ? SLOTS[key] : undefined
  if (!key || !number || (slot?.collection !== 'products' && slot?.collection !== 'bundles')) return undefined
  return { key, position: Number(number) - 1 }
}

const payload = await getPayload({ config })
const idOf = (value: Media | number) => (typeof value === 'object' ? value.id : value)

type Half = 'left' | 'right'

async function saveMedia(name: string, file: string, alt: Slot['alt'], half?: Half): Promise<number> {
  const filePath = path.join(DIR, file)
  const { docs } = await payload.find({ collection: 'media', pagination: false, depth: 0 })
  const ours = new RegExp(`^photo-${name}(-[0-9a-f]{8})?\\.webp$`)
  const existing = docs.find((doc) => doc.filename && ours.test(doc.filename))
  const data = await sharpFile(filePath, name, half)
  const saved = existing
    ? await payload.update({ collection: 'media', id: existing.id, data: { alt: alt.en }, file: data, overwriteExistingFiles: true, locale: 'en', context })
    : await payload.create({ collection: 'media', data: { alt: alt.en }, file: data, locale: 'en', context })
  await payload.update({ collection: 'media', id: saved.id, data: { alt: alt.ar }, locale: 'ar', context })
  return saved.id
}

/** Image generators export very large PNG files. WebP keeps the look at a fraction of the size. */
async function sharpFile(filePath: string, name: string, half?: Half) {
  const { default: sharp } = await import('sharp')
  const image = sharp(filePath)
  if (half) {
    const { width, height } = await image.metadata()
    if (width !== height * 2) throw new Error(`Expected a 2:1 hero image: ${filePath}`)
    image.extract({ left: half === 'left' ? 0 : height, top: 0, width: height, height })
  }
  const data = await image
    .resize(2000, 2500, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer()
  // Browsers and Next.js cache images by address, so a changed photo needs a new name.
  const version = createHash('sha256').update(data).digest('hex').slice(0, 8)
  return { data, mimetype: 'image/webp', name: `photo-${name}-${version}.webp`, size: data.length }
}

// Oldest first, so when "hero.webp" and "hero.png" both exist the newest one ends up on the site.
const images = (await readdir(DIR)).filter((file) =>
  /\.(png|jpe?g|webp|avif)$/i.test(file) && (!heroOnly || /^hero-[1-3]-(wide|left|right)\./.test(file)),
)
const dated = await Promise.all(
  images.map(async (file) => ({ file, time: (await stat(path.join(DIR, file))).mtimeMs })),
)
const files = dated.sort((a, b) => a.time - b.time).map(({ file }) => file)
const galleries: Record<string, number[]> = {}
const weights: Record<string, Record<number, number>> = {}
const details: Record<string, number> = {}
const homePhotos: Record<string, number> = {}
const byName: Record<string, number> = {}

for (const file of files) {
  const { name } = path.parse(file)
  // Split before resizing so each half retains its full resolution on portrait screens.
  const wide = /^(hero-[1-3])-wide$/.exec(name)
  if (wide) {
    for (const half of ['left', 'right'] as const) {
      const key = `${wide[1]}-${half}`
      byName[key] = await saveMedia(key, file, SLOTS[key]!.alt, half)
    }
    continue
  }
  const match = findSlot(name)
  const slot = match && SLOTS[match.key]
  if (!match || !slot) {
    payload.logger.warn(`Skipped ${file}: the name matches no place on the site.`)
    continue
  }
  const id = await saveMedia(name, file, match.detail ? DETAIL_ALT : slot.alt)
  byName[name] = id
  if (match.detail) {
    details[match.key] = id
  } else if (match.grams) {
    ;(weights[match.key] ??= {})[match.grams] = id
  } else if (slot.collection === 'products' || slot.collection === 'bundles') {
    ;(galleries[match.key] ??= [])[match.position] = id
  } else if (slot.collection === 'categories') {
    await payload.update({ collection: 'categories', where: { slug: { equals: slot.slug } }, data: { image: id }, context })
  } else {
    homePhotos[name] = id
  }
}

for (const [key, ids] of Object.entries(galleries)) {
  const { collection, slug } = SLOTS[key]!
  if (collection !== 'products' && collection !== 'bundles') continue
  await payload.update({
    collection,
    where: { slug: { equals: slug } },
    data: { photos: ids.filter((id) => id !== undefined) },
    context,
  })
}

for (const [key, photos] of Object.entries(weights)) {
  const slug = SLOTS[key]!.slug
  const { docs } = await payload.find({ collection: 'products', where: { slug: { equals: slug } }, depth: 0 })
  const doc = docs[0]
  if (!doc) continue
  for (const grams of Object.keys(photos)) {
    if (!doc.variants.some((variant) => variant.grams === Number(grams))) payload.logger.warn(`${slug} has no ${grams} g weight, so its photo is not shown.`)
  }
  await payload.update({
    collection: 'products',
    id: doc.id,
    data: { variants: doc.variants.map((variant) => ({ ...variant, photo: photos[variant.grams] ?? variant.photo })) },
    context,
  })
}

for (const [key, image] of Object.entries(details)) {
  await payload.update({
    collection: 'products',
    where: { slug: { equals: SLOTS[key]!.slug } },
    data: { highlights: { image } },
    context,
  })
}

const homepage = await payload.findGlobal({ slug: 'homepage', depth: 0, locale: 'en' })
const oldSlides = homepage.hero.slides ?? []
const heroPhotos = (index: number) =>
  ['left', 'right']
    .map((side, half) => {
      const old = index === 0 ? homepage.hero.images : oldSlides[index - 1]?.images
      const current = oldSlides.length > 0 ? old?.[half] : undefined
      return byName[`hero-${index + 1}-${side}`] ?? (current && idOf(current)) ?? byName[STAND_INS[index]?.[half] ?? '']
    })
    .filter((id) => id !== undefined)
const slides = oldSlides.length > 0 ? oldSlides : MORE_SLIDES.map(({ en }) => ({ title: en }))
const otherSections = heroOnly ? {} : {
  uses: {
    ...homepage.uses,
    cards: homepage.uses?.cards?.map((card, index) => ({ ...card, image: homePhotos[`use-${index + 1}`] ?? card.image })),
  },
  story: { ...homepage.story, image: homePhotos.story ?? homepage.story?.image },
  corporate: { ...homepage.corporate, image: homePhotos.corporate ?? homepage.corporate?.image },
}
await payload.updateGlobal({
  slug: 'homepage',
  locale: 'en',
  depth: 0,
  context,
  data: {
    hero: {
      ...homepage.hero,
      images: heroPhotos(0),
      slides: slides.map((slide, index) => ({ ...slide, images: heroPhotos(index + 1) })),
    },
    ...otherSections,
  } as never,
})

if (oldSlides.length === 0) {
  // Translations go on the rows just made, so their ids are needed.
  const { hero } = await payload.findGlobal({ slug: 'homepage', depth: 0, locale: 'ar', fallbackLocale: false })
  await payload.updateGlobal({
    slug: 'homepage',
    locale: 'ar',
    depth: 0,
    context,
    data: { hero: { ...hero, slides: hero.slides?.map((slide, index) => ({ ...slide, title: MORE_SLIDES[index]!.ar })) } } as never,
  })
}

payload.logger.info(`Added ${Object.keys(byName).length} photos. If the site is already running in production, save any page in the admin to refresh it.`)
process.exit(0)
