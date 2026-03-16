import { Module } from "@nestjs/common";
import { AdminAuthModule } from "../auth/auth.module";
import { AdminOrderController } from "./order.controller";

@Module({
    imports: [AdminAuthModule],
    controllers: [AdminOrderController],
})
export class AdminOrderModule { }
