import { pgTable, text, timestamp, index, uuid } from 'drizzle-orm/pg-core'

export const product = pgTable(
    'product',
    {
        id: text('id').primaryKey(),
        productCode: text('product_code').notNull(),
        organizationId: text('organization_id'),
        createdAt: timestamp('created_at'),
    },
    () => [],
)
