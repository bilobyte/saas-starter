import { Module } from "@nestjs/common";
import { PublicCheckoutController } from "./checkout.controller";

@Module({
    controllers: [PublicCheckoutController],
})
export class PublicCheckoutModule { }
