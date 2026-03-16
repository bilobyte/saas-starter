import { sql } from "drizzle-orm";
import { catalogSchema } from "../_schema";
import { productsTable } from "../product/product";
import { productDefinitionsTable } from "../product/product-definition";
import { aliasedColumn } from "../../../utils";
import { categoriesTable } from "./category";
import { categoryDefinitionsTable } from "./category-definition";

export const categoryView = catalogSchema.view("category_view").as((qb) =>
    qb
        .select({
            category_id: aliasedColumn(categoriesTable.id, "category_id"),
            category_definition_id: aliasedColumn(categoriesTable.category_definition_id, "category_definition_id"),
            category_location_id: aliasedColumn(categoriesTable.location_id, "category_location_id"),
            category_visibility: aliasedColumn(categoriesTable.visibility, "category_visibility"),
            category_position: aliasedColumn(categoriesTable.position, "category_position"),
            category_created_at: aliasedColumn(categoriesTable.created_at, "category_created_at"),
            category_updated_at: aliasedColumn(categoriesTable.updated_at, "category_updated_at"),
            category_deleted_at: aliasedColumn(categoriesTable.deleted_at, "category_deleted_at"),

            category_definition_id_ref: aliasedColumn(categoryDefinitionsTable.id, "category_definition_id_ref"),
            category_definition_managed_by: aliasedColumn(categoryDefinitionsTable.managed_by, "category_definition_managed_by"),
            category_definition_owner_location_id: aliasedColumn(
                categoryDefinitionsTable.owner_location_id,
                "category_definition_owner_location_id",
            ),
            category_definition_name: aliasedColumn(categoryDefinitionsTable.name, "category_definition_name"),
            category_definition_kind: aliasedColumn(categoryDefinitionsTable.kind, "category_definition_kind"),
            category_definition_created_at: aliasedColumn(categoryDefinitionsTable.created_at, "category_definition_created_at"),
            category_definition_updated_at: aliasedColumn(categoryDefinitionsTable.updated_at, "category_definition_updated_at"),
            category_definition_deleted_at: aliasedColumn(categoryDefinitionsTable.deleted_at, "category_definition_deleted_at"),

            name: aliasedColumn(categoryDefinitionsTable.name, "name"),
            kind: aliasedColumn(categoryDefinitionsTable.kind, "kind"),
            product_count: sql<number>`
                count(distinct ${productsTable.id})
                filter (
                    where ${productsTable.deleted_at} is null
                    and ${productDefinitionsTable.id} is not null
                )::int
            `.as("product_count"),
        })
        .from(categoriesTable)
        .innerJoin(
            categoryDefinitionsTable,
            sql`${categoryDefinitionsTable.id} = ${categoriesTable.category_definition_id} and ${categoryDefinitionsTable.deleted_at} is null`,
        )
        .leftJoin(
            productsTable,
            sql`${productsTable.location_id} = ${categoriesTable.location_id} and ${productsTable.deleted_at} is null`,
        )
        .leftJoin(
            productDefinitionsTable,
            sql`
                ${productDefinitionsTable.id} = ${productsTable.product_definition_id}
                and ${productDefinitionsTable.category_definition_id} = ${categoriesTable.category_definition_id}
                and ${productDefinitionsTable.deleted_at} is null
            `,
        )
        .where(sql`${categoriesTable.deleted_at} IS NULL`)
        .groupBy(
            categoriesTable.id,
            categoriesTable.category_definition_id,
            categoriesTable.location_id,
            categoriesTable.visibility,
            categoriesTable.position,
            categoriesTable.created_at,
            categoriesTable.updated_at,
            categoriesTable.deleted_at,
            categoryDefinitionsTable.id,
            categoryDefinitionsTable.managed_by,
            categoryDefinitionsTable.owner_location_id,
            categoryDefinitionsTable.name,
            categoryDefinitionsTable.kind,
            categoryDefinitionsTable.created_at,
            categoryDefinitionsTable.updated_at,
            categoryDefinitionsTable.deleted_at,
        ),
);
