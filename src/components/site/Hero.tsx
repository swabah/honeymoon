'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useRef, useState } from 'react'

import type { Photo } from '@/lib/catalog'
import { heroImageUrl } from '@/lib/hero'

import { ArrowLink } from './ArrowLink'
import { Emphasis } from './Emphasis'

export interface HeroSlide {
  title: string
  /** The left half, then the right half. */
  photos: Photo[]
}

const SWIPE = 40
// Let the navbar color show through the empty top of the image, even after WebP compression.
const studioMask = 'linear-gradient(transparent min(13%, 6.5vw), black min(15%, 7.5vw))'

// The studio halves fade to the same green along their two inner edges.
function isStudioPair({ photos }: HeroSlide) {
  return photos.length === 2 && photos.every(({ url }) => /photo-hero-\d+-(left|right)-/.test(url))
}

/**
 * Fills the screen under the offer bar and stays in place while the page slides over it.
 * Two photos per slide: side by side, or stacked on upright screens.
 */
export function Hero({ slides, buttonLabel }: { slides: HeroSlide[]; buttonLabel: string }) {
  const t = useTranslations('carousel')
  const [current, setCurrent] = useState(0)
  const touchStart = useRef(0)
  const move = (step: number) =>
    setCurrent((index) => (index + step + slides.length) % slides.length)

  return (
    <section
      className="hero-screen sticky top-15.5 grid overflow-hidden bg-forest-deep text-white [--stress:var(--color-honey)] lg:top-0"
      onTouchStart={(event) => (touchStart.current = event.touches[0]!.clientX)}
      onTouchEnd={(event) => {
        const distance = event.changedTouches[0]!.clientX - touchStart.current
        if (slides.length < 2 || Math.abs(distance) < SWIPE) return
        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
        move(distance < 0 === rtl ? -1 : 1)
      }}
    >
      {slides.map((slide, index) => {
        const Title = index === 0 ? 'h1' : 'h2'
        const studio = isStudioPair(slide)
        const sizes = studio
          ? '(orientation: landscape) 50vw, 100vw'
          : `(orientation: landscape) max(${100 / slide.photos.length}vw, 100vh), 100vw`
        return (
          <div
            key={index}
            inert={index !== current}
            className={`col-start-1 row-start-1 grid min-h-0 transition-opacity duration-700 ${index === current ? '' : 'opacity-0'}`}
          >
            {/* The halves keep their sides in Arabic too, since the photos are made for them. */}
            <div
              dir="ltr"
              style={studio ? { maskImage: studioMask } : undefined}
              className="col-start-1 row-start-1 grid min-h-0 auto-rows-fr bg-forest-deep landscape:auto-cols-fr landscape:grid-flow-col"
            >
              {slide.photos.map((photo, half) => (
                <div key={photo.url} className={studio ? 'hero-studio-half relative' : 'relative'}>
                  <Image
                    src={heroImageUrl(photo.url)}
                    alt={photo.alt}
                    fill
                    sizes={sizes}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 && half === 0 ? 'high' : undefined}
                    className={
                      !studio ? 'object-cover' : half === 0 ? 'object-contain object-top-left' : 'object-contain object-bottom-right'
                    }
                  />
                </div>
              ))}
            </div>
            <div className={`relative col-start-1 row-start-1 flex flex-col items-center justify-center px-5 pb-6 text-center lg:pt-20 ${studio ? '' : 'bg-forest-deep/35'}`}>
              <Title className="hero-title max-w-[13ch] portrait:[@media(height<44rem)]:text-3xl">
                <Emphasis text={slide.title} tail={2} />
              </Title>
              <ArrowLink href="/shop" className="mt-6 lg:mt-8">
                {buttonLabel}
              </ArrowLink>
            </div>
          </div>
        )
      })}

      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-9 flex items-center justify-center gap-2 lg:bottom-12 portrait:inset-x-auto portrait:bottom-20 portrait:left-5 portrait:gap-1">
          <span aria-live="polite" className="font-medium tabular-nums">
            <bdi dir="ltr">
              {current + 1} / {slides.length}
            </bdi>
          </span>
          <span aria-hidden className="mx-1 h-0.5 w-28 bg-white/30 portrait:max-sm:hidden">
            <span
              className="block h-full bg-white transition-[width] duration-700 ease-out-soft"
              style={{ width: `${((current + 1) / slides.length) * 100}%` }}
            />
          </span>
          <button
            type="button"
            aria-label={t('previous')}
            onClick={() => move(-1)}
            className="icon-btn -me-3"
          >
            <ChevronLeft className="size-5 rtl:-scale-x-100" strokeWidth={2} aria-hidden />
          </button>
          <button type="button" aria-label={t('next')} onClick={() => move(1)} className="icon-btn">
            <ChevronRight className="size-5 rtl:-scale-x-100" strokeWidth={2} aria-hidden />
          </button>
        </div>
      )}
    </section>
  )
}
