import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { HealthController } from './health/health.controller';

import { InvoicesModule } from './invoices/invoices.module';
import { SyncModule } from './sync/sync.module';
import { AnnexCModule } from './annex-c/annex-c.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
      autoLoadEntities: true,
      synchronize: true,
    }),
    InvoicesModule,
    SyncModule,
    AnnexCModule,
    UsersModule,
    AuthModule,
    ProductsModule,
  ],
  controllers: [AppController, HealthController],
})
export class AppModule { }




