import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { s3Storage } from '@payloadcms/storage-s3'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { ar } from '@payloadcms/translations/languages/ar'
import { en } from '@payloadcms/translations/languages/en'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Bundles } from './collections/Bundles'
import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Orders } from './collections/Orders'
import { Pages } from './collections/Pages'
import { Products } from './collections/Products'
import { Users } from './collections/Users'
import { Homepage } from './globals/Homepage'
import { SiteSettings } from './globals/SiteSettings'
import { env } from './lib/env'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const s3Credentials =
  env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY
    ? { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY }
    : undefined

export default buildConfig({
  secret: env.PAYLOAD_SECRET,
  csrf: [env.NEXT_PUBLIC_SITE_URL],
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: dirname,
      importMapFile: path.resolve(dirname, 'app/(payload)/admin/importMap.js'),
    },
    meta: { titleSuffix: ' | Honeymoon', icons: [{ url: '/icon.png' }] },
    components: {
      graphics: {
        Logo: '@/components/admin/Brand#BrandLogo',
        Icon: '@/components/admin/Brand#BrandIcon',
      },
      Nav: '@/components/admin/Nav#Nav',
      beforeDashboard: [
        '@/components/admin/OrdersOverview#OrdersOverview',
        '@/components/admin/Analytics#Analytics',
      ],
      views: {
        inventory: {
          Component: '@/components/admin/InventoryView#InventoryView',
          path: '/inventory',
          meta: { title: 'Inventory' },
        },
        newOrder: {
          Component: '@/components/admin/NewOrderView#NewOrderView',
          path: '/new-order',
          meta: { title: 'New order' },
        },
      },
    },
  },
  collections: [Orders, Products, Bundles, Categories, Pages, Media, Users],
  globals: [Homepage, SiteSettings],
  i18n: { supportedLanguages: { ar, en }, fallbackLanguage: 'ar' },
  localization: {
    defaultLocale: 'en',
    fallback: true,
    locales: [
      { code: 'en', label: 'English' },
      { code: 'ar', label: 'العربية', rtl: true },
    ],
  },
  db: postgresAdapter({
    pool: { connectionString: env.DATABASE_URL },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Schema changes always go through a migration, in development too.
    push: false,
    prodMigrations: migrations,
  }),
  // Without a key, Payload logs that an email was not sent.
  email:
    env.RESEND_API_KEY && env.EMAIL_FROM
      ? resendAdapter({
          apiKey: env.RESEND_API_KEY,
          defaultFromAddress: env.EMAIL_FROM,
          defaultFromName: 'Honeymoon',
        })
      : undefined,
  graphQL: { disable: true },
  upload: { limits: { fileSize: 10 * 1024 * 1024 } },
  plugins: [
    s3Storage({
      enabled: Boolean(env.S3_BUCKET),
      collections: { media: true },
      bucket: env.S3_BUCKET ?? '',
      config: { region: env.S3_REGION, credentials: s3Credentials },
    }),
    vercelBlobStorage({
      enabled: Boolean(env.BLOB_READ_WRITE_TOKEN),
      token: env.BLOB_READ_WRITE_TOKEN,
      // Keeps the photo table the same with and without Blob, so one set of migrations fits both.
      alwaysInsertFields: true,
      collections: { media: true },
      // Vercel refuses requests over 4.5 MB, so the browser sends photos straight to Blob.
      clientUploads: true,
    }),
  ],
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
