import { existsSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { heroImageUrl } from '@/lib/hero'

describe('homepage studio images', () => {
  it('serves all six previous references from the corresponding bundled files', () => {
    const previous = ['60162491', 'cda66a6e', '3a6281a4', '8bb69850', 'e7f18362', '2a51476b']
    previous.forEach((hash, index) => {
      const slot = `${Math.floor(index / 2) + 1}-${index % 2 ? 'right' : 'left'}`
      const file = `photo-hero-${slot}-${hash}.webp`
      const src = heroImageUrl(`/api/media/file/${file}?v=1`)
      expect(src).toMatch(`/brand/hero/photo-hero-${slot}-`)
      expect(src).not.toContain(hash)
      expect(existsSync(`public${src}`)).toBe(true)
      expect(heroImageUrl(src.replace('/brand/hero/', '/api/media/file/'))).toBe(src)
    })
  })

  it('keeps newer imports and manually selected pictures', () => {
    for (const src of ['/api/media/file/photo-hero-2-left-12345678.webp', '/api/media/file/gift.jpg']) {
      expect(heroImageUrl(src)).toBe(src)
    }
  })
})
