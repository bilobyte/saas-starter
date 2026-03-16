import { Module } from "@nestjs/common";
import {
    ProductService,
    CategoryService,
    ModifierService,
    TagService,
    PriceService,
    ProductDefinitionService,
    CategoryDefinitionService,
    ModifierDefinitionService,
} from "./services";
import {
    ProductRepository,
    ProductDefinitionRepository,
    CategoryRepository,
    CategoryDefinitionRepository,
    ModifierRepository,
    ModifierDefinitionRepository,
    TagRepository,
    PriceRepository,
} from "./repositories";

@Module({
    providers: [
        CategoryDefinitionRepository,
        CategoryRepository,
        ProductDefinitionRepository,
        ProductRepository,
        PriceRepository,
        ModifierDefinitionRepository,
        ModifierRepository,
        TagRepository,

        CategoryService,
        CategoryDefinitionService,
        ProductService,
        ProductDefinitionService,
        PriceService,
        ModifierService,
        ModifierDefinitionService,
        TagService,
    ],
    exports: [
        ProductService,
        ProductDefinitionService,
        CategoryService,
        CategoryDefinitionService,
        ModifierService,
        ModifierDefinitionService,
        TagService,
    ]
})
export class CatalogModule { }
