import { Module } from "@nestjs/common";
import { TagsController } from "./controllers/tags.controller";
import { AdminAuthModule } from "../auth/auth.module";
import { CatalogModule } from "@starter/modules";
import { ProductDefinitionController } from "./controllers/product-definition.controller";
import { CategoryDefinitionController } from "./controllers/category-definition.controller";
import { ModifierDefinitionController } from "./controllers/modifier-definition.controller";
import { ProductController } from "./controllers/product.controller";
import { CategoryController } from "./controllers/category.controller";
import { ModifierController } from "./controllers/modifier.controller";

@Module({
    imports: [AdminAuthModule, CatalogModule],
    controllers: [
        ProductController,
        CategoryController,
        ModifierController,
        CategoryDefinitionController,
        ProductDefinitionController,
        ModifierDefinitionController,
        TagsController,
    ],
    providers: []
})
export class AdminCatalogModule { }
