import { Module } from "@nestjs/common";
import { PublicCatalogController } from "./catalog.controller";
import { CatalogModule } from "@starter/modules";

@Module({
    imports: [CatalogModule],
    providers: [
        
    ],
    controllers: [
        PublicCatalogController,
    ],
})
export class PublicCatalogModule { }