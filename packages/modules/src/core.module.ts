import { Global, Module } from "@nestjs/common";
import { ModulesContainer } from "./common/container";
import { DatabaseModule } from "./database";

/**
 * CoreModule - The foundational module for RMS
 * 
 * Provides:
 * - ModulesContainer (global singleton for service resolution in workflows)
 * 
 * MUST be imported in the root application module:
 */
@Global()
@Module({
    imports: [
        DatabaseModule
    ],
    providers: [ModulesContainer],
    exports: [
        ModulesContainer,
        DatabaseModule
    ],
})
export class CoreModule { }
//Maybe deprecate this