import { OrderSummary as OrderSummary_e0eded5bc87d936e4b4906be64fe4e80 } from '@/components/admin/OrderSummary'
import { StatusCell as StatusCell_ff32efc137541c6552ed42594a323755 } from '@/components/admin/StatusCell'
import { NoField as NoField_3d88ff05e251bf75d37c983ed925ec33 } from '@/components/admin/NoField'
import { NewOrderLink as NewOrderLink_e608d797ad07f598fe91592fb69ea3ad } from '@/components/admin/NewOrderLink'
import { ProductsCsv as ProductsCsv_2e82c40c0cb5b037e6ae7914620d6158 } from '@/components/admin/ProductsCsv'
import { Nav as Nav_a9d4b87e0306b3ddfe97926a52a69591 } from '@/components/admin/Nav'
import { BrandIcon as BrandIcon_066c562e10ad4e70ff0de1a39f9b91f6 } from '@/components/admin/Brand'
import { BrandLogo as BrandLogo_066c562e10ad4e70ff0de1a39f9b91f6 } from '@/components/admin/Brand'
import { OrdersOverview as OrdersOverview_1d752c8f2bddf54903c761f57930a07e } from '@/components/admin/OrdersOverview'
import { Analytics as Analytics_8125a12f0fb1a035238912b1ee8c5989 } from '@/components/admin/Analytics'
import { InventoryView as InventoryView_c57b2017f7d47f24e94a004fa8d6e9b5 } from '@/components/admin/InventoryView'
import { NewOrderView as NewOrderView_3f9f32aa1d360f91285cc4326b4e193f } from '@/components/admin/NewOrderView'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'
import { S3ClientUploadHandler as S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24 } from '@payloadcms/storage-s3/client'
import { VercelBlobClientUploadHandler as VercelBlobClientUploadHandler_16c82c5e25f430251a3e3ba57219ff4e } from '@payloadcms/storage-vercel-blob/client'

/** @type import('payload').ImportMap */
export const importMap = {
  "@/components/admin/OrderSummary#OrderSummary": OrderSummary_e0eded5bc87d936e4b4906be64fe4e80,
  "@/components/admin/StatusCell#StatusCell": StatusCell_ff32efc137541c6552ed42594a323755,
  "@/components/admin/NoField#NoField": NoField_3d88ff05e251bf75d37c983ed925ec33,
  "@/components/admin/NewOrderLink#NewOrderLink": NewOrderLink_e608d797ad07f598fe91592fb69ea3ad,
  "@/components/admin/ProductsCsv#ProductsCsv": ProductsCsv_2e82c40c0cb5b037e6ae7914620d6158,
  "@/components/admin/Nav#Nav": Nav_a9d4b87e0306b3ddfe97926a52a69591,
  "@/components/admin/Brand#BrandIcon": BrandIcon_066c562e10ad4e70ff0de1a39f9b91f6,
  "@/components/admin/Brand#BrandLogo": BrandLogo_066c562e10ad4e70ff0de1a39f9b91f6,
  "@/components/admin/OrdersOverview#OrdersOverview": OrdersOverview_1d752c8f2bddf54903c761f57930a07e,
  "@/components/admin/Analytics#Analytics": Analytics_8125a12f0fb1a035238912b1ee8c5989,
  "@/components/admin/InventoryView#InventoryView": InventoryView_c57b2017f7d47f24e94a004fa8d6e9b5,
  "@/components/admin/NewOrderView#NewOrderView": NewOrderView_3f9f32aa1d360f91285cc4326b4e193f,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1,
  "@payloadcms/storage-s3/client#S3ClientUploadHandler": S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24,
  "@payloadcms/storage-vercel-blob/client#VercelBlobClientUploadHandler": VercelBlobClientUploadHandler_16c82c5e25f430251a3e3ba57219ff4e
}
