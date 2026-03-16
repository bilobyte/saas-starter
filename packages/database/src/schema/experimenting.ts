import { getTableColumns, relations, sql } from "drizzle-orm";
import { pgTable, pgView, text, uuid } from "drizzle-orm/pg-core";

export const parentTable = pgTable("parent", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
})

export const childTable = pgTable("child", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    parent_id: uuid("parent_id").references(() => parentTable.id, { onUpdate: "cascade", onDelete: "cascade" }),
})

export const childView = pgView("child_view").as((qb) =>
    qb.select({
        ...getTableColumns(childTable),
        is_view: sql<boolean>`true`.as("is_view"),
        desco: sql<string>`${childTable.description}`.as("desco")
    }).from(childTable)
)

export const parentRelations = relations(parentTable, ({ many }) => ({
    children: many(childTable),
}));

export const childRelations = relations(childTable, ({ one }) => ({
    parent: one(parentTable, {
        relationName: "parent_children",
        fields: [childTable.parent_id],
        references: [parentTable.id],
    }),
}));