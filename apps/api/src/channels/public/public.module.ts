import { Module } from "@nestjs/common";
import { PublicAuthModule } from "./auth/public-auth.module";

@Module({
    imports: [
        PublicAuthModule,
    ],
})
export class PublicModule { }
