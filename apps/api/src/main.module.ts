import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './channels/admin/admin.module';
import { RequestModule } from './request/request.module';
import { PublicModule } from './channels/public/public.module';
import { DatabaseModule } from '@repo/modules';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    RequestModule,
    DatabaseModule,
    AdminModule,
    PublicModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
