import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { FbrSyncQueue, SyncStatus } from '../invoices/entities/fbr-sync-queue.entity';
import { Invoice, FBRStatus } from '../invoices/entities/invoice.entity';
import { FbrApiService } from './fbr-api.service';

@Injectable()
export class SyncQueueService {
    constructor(
        @InjectRepository(FbrSyncQueue)
        private syncQueueRepository: Repository<FbrSyncQueue>,
        @InjectRepository(Invoice)
        private invoicesRepository: Repository<Invoice>,
        private fbrApiService: FbrApiService,
        private dataSource: DataSource,
    ) { }

    async processSync(invoiceId: string): Promise<FbrSyncQueue> {
        const queueItem = await this.syncQueueRepository.findOne({
            where: { invoice: { id: invoiceId } },
            relations: ['invoice', 'invoice.items'],
        });

        if (!queueItem) {
            throw new NotFoundException(`Sync queue entry for invoice ${invoiceId} not found`);
        }

        // Idempotency: Don't process if already successful or already in-flight
        if (queueItem.status === SyncStatus.SUCCESS || queueItem.status === SyncStatus.SUBMITTED) {
            return queueItem;
        }

        // Prevent infinite retries (Production Hardening)
        const MAX_RETRIES = 5;
        if (queueItem.retry_count >= MAX_RETRIES) {
            return queueItem;
        }

        // Set to SUBMITTED to prevent double submission
        queueItem.status = SyncStatus.SUBMITTED;
        queueItem.last_attempt_at = new Date();
        queueItem.retry_count += 1;
        await this.syncQueueRepository.save(queueItem);

        const submissionData = this.mapToFbrData(queueItem.invoice);
        const result = await this.fbrApiService.submitInvoice(submissionData);

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            if (result.success) {
                queueItem.status = SyncStatus.SUCCESS;
                queueItem.error_message = null;

                await queryRunner.manager.update(Invoice, invoiceId, {
                    fbr_status: FBRStatus.VALID,
                    fbr_invoice_id: result.fbrInvoiceId,
                    fbr_qr_code: result.qrCodeData,
                    retry_count: queueItem.retry_count,
                    last_submission_attempt: result.attemptedAt,
                });
            } else {
                queueItem.status = SyncStatus.FAILED;
                queueItem.error_message = result.errorMessage ?? 'Unknown error';

                await queryRunner.manager.update(Invoice, invoiceId, {
                    fbr_status: FBRStatus.REJECTED,
                    retry_count: queueItem.retry_count,
                    last_submission_attempt: result.attemptedAt,
                });
            }

            const savedQueueItem = await queryRunner.manager.save(FbrSyncQueue, queueItem);
            await queryRunner.commitTransaction();
            return savedQueueItem;
        } catch (err) {
            await queryRunner.rollbackTransaction();
            // Revert status to FAILED if DB update fails so it can be retried
            queueItem.status = SyncStatus.FAILED;
            await this.syncQueueRepository.save(queueItem);
            throw new InternalServerErrorException('Failed to update sync status in database');
        } finally {
            await queryRunner.release();
        }
    }

    private mapToFbrData(invoice: Invoice): any {
        return {
            invoiceNumber: invoice.invoice_number,
            invoiceDate: invoice.invoice_date,
            invoiceType: invoice.invoice_type,
            saleType: invoice.sale_type,
            buyerName: invoice.buyer_name,
            buyerStrn: invoice.buyer_strn,
            buyerType: invoice.buyer_type,
            destinationProvince: invoice.destination_province,
            items: invoice.items.map(item => ({
                productName: item.product_name,
                hsCode: item.hs_code,
                uom: item.uom,
                quantity: item.quantity,
                unitPrice: item.unit_price,
                taxRate: item.tax_rate,
                valueExclTax: item.value_excl_tax,
                taxAmount: item.tax_amount,
                valueInclTax: item.value_incl_tax,
            })),
            subtotal: invoice.subtotal,
            taxAmount: invoice.tax_amount,
            grandTotal: invoice.grand_total,
        };
    }


    async retryAllFailed(): Promise<{ processed: number }> {
        const pendingItems = await this.syncQueueRepository.find({
            where: { status: In([SyncStatus.QUEUED, SyncStatus.FAILED]) },
            relations: ['invoice'],
        });

        for (const item of pendingItems) {
            await this.processSync(item.invoice.id);
        }

        return { processed: pendingItems.length };
    }

    async findAll(query: { status?: SyncStatus; page?: number; limit?: number }) {
        const { status, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const [data, total] = await this.syncQueueRepository.findAndCount({
            where: status ? { status } : {},
            relations: ['invoice'],
            skip,
            take: limit,
            order: { created_at: 'DESC' },
        });

        return {
            data,
            meta: {
                total,
                page,
                last_page: Math.ceil(total / limit),
            },
        };
    }
}
