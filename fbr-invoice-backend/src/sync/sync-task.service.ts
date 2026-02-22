import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SyncQueueService } from './sync-queue.service';

@Injectable()
export class SyncTaskService {
    private readonly logger = new Logger(SyncTaskService.name);

    constructor(private readonly syncQueueService: SyncQueueService) { }

    /**
     * Automatically process the sync queue every minute.
     * This ensures that invoices created offline are submitted as soon as net is available.
     */
    @Cron(CronExpression.EVERY_MINUTE)
    async handleCron() {
        this.logger.log('Running automated FBR background sync...');

        try {
            const result = await this.syncQueueService.retryAllFailed();
            if (result.processed > 0) {
                this.logger.log(`Automated sync completed. Processed ${result.processed} invoices.`);
            }
        } catch (error) {
            this.logger.error('Error during automated background sync:', error.message);
        }
    }
}
