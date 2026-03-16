import { uuid, text, timestamp, boolean } from 'drizzle-orm/pg-core';
import { orgSchema } from './_schema';
import { timestampColumns } from '../../common/timestamp-columns';

export const locationsTable = orgSchema.table('location', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),

    address_line1: text('address_line1').notNull(),
    address_line2: text('address_line2'),
    city: text('city').notNull(),
    postal_code: text('postal_code').notNull(),
    country_code: text('country_code').notNull(),
    country: text('country').notNull(),

    currency_code: text('currency_code').notNull().default('EUR'),
    timezone: text('timezone').notNull().default('Europe/Berlin'),
    is_active: boolean('is_active').notNull().default(true),

    ...timestampColumns(),
});