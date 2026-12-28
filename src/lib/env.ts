import { z } from 'zod'

const optional = z
  .string()
  .optional()
  .transform((value) => value || undefined)

export const env = z
  .object({
    DATABASE_URL: z.string().min(1),
    PAYLOAD_SECRET: z.string().min(32),
    NEXT_PUBLIC_SITE_URL: z.url().transform((url) => url.replace(/\/$/, '')),
    S3_BUCKET: optional,
    S3_REGION: optional,
    S3_ACCESS_KEY_ID: optional,
    S3_SECRET_ACCESS_KEY: optional,
    BLOB_READ_WRITE_TOKEN: optional,
    RESEND_API_KEY: optional,
    EMAIL_FROM: optional.pipe(z.email().optional()),
  })
  .refine((values) => !values.RESEND_API_KEY || values.EMAIL_FROM, {
    path: ['EMAIL_FROM'],
    message: 'Set EMAIL_FROM when RESEND_API_KEY is set',
  })
  .refine((values) => !(values.S3_BUCKET && values.BLOB_READ_WRITE_TOKEN), {
    path: ['BLOB_READ_WRITE_TOKEN'],
    message: 'Set S3_BUCKET or BLOB_READ_WRITE_TOKEN, not both',
  })
  .parse(process.env)
