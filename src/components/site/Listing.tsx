import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getCategories } from '@/lib/catalog'

import { Breadcrumbs } from './Breadcrumbs'
import type { CardItem } from './ItemCard'
import { SortableGrid } from './SortableGrid'

/** Shared by the shop, category and gift box pages. */
export async function Listing({
  locale,
  title,
  text,
  path,
  items,
}: {
  locale: Locale
  title: string
  text?: string
  path: string
  items: CardItem[]
}) {
  const [categories, t, nav] = await Promise.all([
    getCategories(locale),
    getTranslations('shop'),
    getTranslations('nav'),
  ])
  const tabs = [
    { href: '/shop', name: t('all') },
    ...categories.map((category) => ({
      href: `/categories/${category.slug}`,
      name: category.name,
    })),
    { href: '/gift-boxes', name: nav('giftBoxes') },
  ]

  return (
    <>
      <Breadcrumbs trail={[{ name: title, href: path }]} />
      <div className="wrap pb-11 lg:pb-16">
        <h1 className="page-title pt-2 lg:pt-6">{title}</h1>
        {text && <p className="mt-3 max-w-xl text-muted">{text}</p>}
        <SortableGrid key={path} items={items}>
          <nav aria-label={nav('shop')} className="min-w-0">
            <ul className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
              {tabs.map((tab) => (
                <li key={tab.href} className="shrink-0">
                  <Link
                    href={tab.href}
                    aria-current={tab.href === path ? 'page' : undefined}
                    className="pill aria-[current=page]:bg-forest-deep aria-[current=page]:text-white"
                  >
                    {tab.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </SortableGrid>
      </div>
    </>
  )
}
