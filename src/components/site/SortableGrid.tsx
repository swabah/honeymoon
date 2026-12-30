'use client'

import { useTranslations } from 'next-intl'
import { useState, type ReactNode } from 'react'

import { ItemGrid, type CardItem } from './ItemCard'

type Sort = 'default' | 'low' | 'high'

/** The children are the category tabs. On computers they share a row with the count and the sorting. */
export function SortableGrid({ items, children }: { items: CardItem[]; children: ReactNode }) {
  const t = useTranslations('shop')
  const [sort, setSort] = useState<Sort>('default')

  if (items.length === 0) {
    return (
      <>
        <div className="mt-6 lg:mt-8">{children}</div>
        <p className="py-16 text-center text-muted">{t('empty')}</p>
      </>
    )
  }

  const direction = sort === 'low' ? 1 : -1
  const sorted =
    sort === 'default'
      ? items
      : items.toSorted((a, b) => direction * (a.price.amount - b.price.amount))

  return (
    <>
      <div className="mt-6 mb-4 lg:mt-8 lg:flex lg:items-center lg:justify-between lg:gap-6">
        {children}
        <div className="flex shrink-0 items-center justify-between gap-4 max-lg:mt-4 lg:gap-6">
          <p className="text-muted">{t('count', { count: items.length })}</p>
          <label className="flex items-center gap-2">
            <span className="text-muted max-sm:sr-only">{t('sort')}</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="h-11 border-0 bg-transparent text-ink underline-offset-4 hover:underline"
            >
              <option value="default">{t('sortDefault')}</option>
              <option value="low">{t('sortLow')}</option>
              <option value="high">{t('sortHigh')}</option>
            </select>
          </label>
        </div>
      </div>
      <ItemGrid items={sorted} />
    </>
  )
}
