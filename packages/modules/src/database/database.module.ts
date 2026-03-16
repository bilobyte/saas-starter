import { Global, Module } from "@nestjs/common";
import { SupabaseModule } from "./supabase";
import { DatabaseService } from "./database.service";

/**
 * DatabaseModule - Provides database services globally
 * 
 * Exports SupabaseModule so all domain modules can access database services
 * without explicit imports.
 */
@Global()
@Module({
    imports: [SupabaseModule],
    exports: [SupabaseModule, DatabaseService],
    providers: [DatabaseService],
})
export class DatabaseModule { }