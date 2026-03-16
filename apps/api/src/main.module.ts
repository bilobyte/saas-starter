import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './channels/admin/admin.module';
import { AuthnModule } from './authn/authn.module';
import { PublicModule } from './channels/public/public.module';
import { DatabaseModule } from '@starter/modules';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    AuthnModule,
    DatabaseModule,
    AdminModule,
    PublicModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
