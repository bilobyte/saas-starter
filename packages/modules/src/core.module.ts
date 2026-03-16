import { Global, Module } from "@nestjs/common";
import { DatabaseModule } from "./database";

/**
 * CoreModule provides the shared database foundation for reusable modules.
 */
@Global()
@Module({
    imports: [DatabaseModule],
    exports: [DatabaseModule],
})
export class CoreModule { }
