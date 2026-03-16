import { Module } from "@nestjs/common";
import { PublicOrderController } from "./order.controller";

@Module({
    controllers: [PublicOrderController],
})
export class PublicOrderModule { }
