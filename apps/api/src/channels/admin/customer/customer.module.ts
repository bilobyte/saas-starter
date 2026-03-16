import { Module } from "@nestjs/common";
import { AdminAuthModule } from "../auth/auth.module";
import { AdminCustomerController } from "./customer.controller";

@Module({
    imports: [AdminAuthModule],
    controllers: [AdminCustomerController],
})
export class AdminCustomerModule { }
