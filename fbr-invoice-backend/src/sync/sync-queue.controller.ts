import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { SyncQueueService } from './sync-queue.service';
import { SyncStatus } from '../invoices/entities/fbr-sync-queue.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncQueueController {
    constructor(private readonly syncQueueService: SyncQueueService) { }

    @Post('process/:invoiceId')
    processSync(@Param('invoiceId') invoiceId: string) {
        return this.syncQueueService.processSync(invoiceId);
    }

    @Post('retry-failed')
    retryFailed() {
        return this.syncQueueService.retryAllFailed();
    }

    @Get('queue')
    findAll(@Query() query: { status?: SyncStatus; page?: number; limit?: number }) {
        return this.syncQueueService.findAll(query);
    }
}
