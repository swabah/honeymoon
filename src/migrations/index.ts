import * as migration_20261227_062939_initial from './20261227_062939_initial';
import * as migration_20261228_062705_footer_details from './20261228_062705_footer_details';
import * as migration_20261228_063208_help_pages from './20261228_063208_help_pages';
import * as migration_20261228_063724_product_details from './20261228_063724_product_details';
import * as migration_20261228_073932_hero_slides from './20261228_073932_hero_slides';
import * as migration_20261228_092812_orders from './20261228_092812_orders';
import * as migration_20261228_102307_order_item_photos from './20261228_102307_order_item_photos';
import * as migration_20261228_112501_inventory_and_tracking from './20261228_112501_inventory_and_tracking';
import * as migration_20261228_124145_blob_photo_fields from './20261228_124145_blob_photo_fields';

export const migrations = [
  {
    up: migration_20261227_062939_initial.up,
    down: migration_20261227_062939_initial.down,
    name: '20261227_062939_initial',
  },
  {
    up: migration_20261228_062705_footer_details.up,
    down: migration_20261228_062705_footer_details.down,
    name: '20261228_062705_footer_details',
  },
  {
    up: migration_20261228_063208_help_pages.up,
    down: migration_20261228_063208_help_pages.down,
    name: '20261228_063208_help_pages',
  },
  {
    up: migration_20261228_063724_product_details.up,
    down: migration_20261228_063724_product_details.down,
    name: '20261228_063724_product_details',
  },
  {
    up: migration_20261228_073932_hero_slides.up,
    down: migration_20261228_073932_hero_slides.down,
    name: '20261228_073932_hero_slides',
  },
  {
    up: migration_20261228_092812_orders.up,
    down: migration_20261228_092812_orders.down,
    name: '20261228_092812_orders',
  },
  {
    up: migration_20261228_102307_order_item_photos.up,
    down: migration_20261228_102307_order_item_photos.down,
    name: '20261228_102307_order_item_photos',
  },
  {
    up: migration_20261228_112501_inventory_and_tracking.up,
    down: migration_20261228_112501_inventory_and_tracking.down,
    name: '20261228_112501_inventory_and_tracking',
  },
  {
    up: migration_20261228_124145_blob_photo_fields.up,
    down: migration_20261228_124145_blob_photo_fields.down,
    name: '20261228_124145_blob_photo_fields'
  },
];
