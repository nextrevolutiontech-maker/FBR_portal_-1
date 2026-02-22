import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SyncQueueService } from './sync-queue.service';
import { SyncQueueController } from './sync-queue.controller';
import { FbrApiService } from './fbr-api.service';
import { SyncTaskService } from './sync-task.service';
import { FbrSyncQueue } from '../invoices/entities/fbr-sync-queue.entity';
import { Invoice } from '../invoices/entities/invoice.entity';

@Module({
    imports: [TypeOrmModule.forFeature([FbrSyncQueue, Invoice])],
    controllers: [SyncQueueController],
    providers: [SyncQueueService, FbrApiService, SyncTaskService],
    exports: [SyncQueueService, SyncTaskService],
})

export class SyncModule { }
