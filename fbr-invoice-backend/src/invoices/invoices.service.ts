import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between, Like } from 'typeorm';
import { Invoice, FBRStatus } from './entities/invoice.entity';
import { InvoiceItem } from './entities/invoice-item.entity';
import { FbrSyncQueue, SyncStatus } from './entities/fbr-sync-queue.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { QueryInvoiceDto } from './dto/query-invoice.dto';


@Injectable()
export class InvoicesService {
    constructor(
        @InjectRepository(Invoice)
        private invoicesRepository: Repository<Invoice>,
        private dataSource: DataSource,
    ) { }

    async create(createInvoiceDto: CreateInvoiceDto): Promise<Invoice> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const { items: itemsDto, ...invoiceData } = createInvoiceDto;

            let subtotal = 0;
            let taxAmount = 0;

            const invoice = queryRunner.manager.create(Invoice, {
                ...invoiceData,
                fbr_status: FBRStatus.PENDING,
            });

            // Temporary save to get ID if needed, but cascade works
            const savedInvoice = await queryRunner.manager.save(invoice);

            const items = itemsDto.map((itemDto) => {
                const itemSubtotal = Number(itemDto.quantity) * Number(itemDto.unit_price);
                const itemTax = (itemSubtotal * Number(itemDto.tax_rate)) / 100;

                subtotal += itemSubtotal;
                taxAmount += itemTax;

                return queryRunner.manager.create(InvoiceItem, {
                    ...itemDto,
                    value_excl_tax: itemSubtotal,
                    tax_amount: itemTax,
                    value_incl_tax: itemSubtotal + itemTax,
                    invoice: savedInvoice,
                });
            });

            await queryRunner.manager.save(InvoiceItem, items);

            savedInvoice.subtotal = subtotal;
            savedInvoice.tax_amount = taxAmount;
            savedInvoice.grand_total = subtotal + taxAmount;
            savedInvoice.items = items;

            const finalInvoice = await queryRunner.manager.save(savedInvoice);

            // Add to sync queue if offline_flag is true
            if (finalInvoice.offline_flag) {
                const syncQueueEntry = queryRunner.manager.create(FbrSyncQueue, {
                    invoice: finalInvoice,
                    status: SyncStatus.QUEUED,
                });
                await queryRunner.manager.save(syncQueueEntry);
            }

            await queryRunner.commitTransaction();
            return finalInvoice;

        } catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        } finally {
            await queryRunner.release();
        }
    }

    async findAll(query: QueryInvoiceDto) {
        const { startDate, endDate, fbr_status, buyer_name, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (startDate && endDate) {
            where.invoice_date = Between(new Date(startDate), new Date(endDate));
        } else if (startDate) {
            where.invoice_date = Between(new Date(startDate), new Date());
        }

        if (fbr_status) {
            where.fbr_status = fbr_status;
        }

        if (buyer_name) {
            where.buyer_name = Like(`%${buyer_name}%`);
        }

        const [data, total] = await this.invoicesRepository.findAndCount({
            where,
            skip,
            take: limit,
            order: { created_at: 'DESC' },
            select: [
                'id', 'invoice_number', 'invoice_date', 'buyer_name',
                'grand_total', 'fbr_status', 'created_at'
            ],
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

    async getStats() {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const totalInvoicesToday = await this.invoicesRepository.count({
            where: { invoice_date: Between(startOfToday, now) }
        });

        const monthInvoices = await this.invoicesRepository.find({
            where: { invoice_date: Between(startOfMonth, now) }
        });

        const totalInvoicesMonth = monthInvoices.length;
        const totalTaxMonth = monthInvoices.reduce((sum, inv) => sum + Number(inv.tax_amount), 0);

        const fbrValidCount = await this.invoicesRepository.count({
            where: { fbr_status: FBRStatus.VALID }
        });

        const fbrPendingCount = await this.invoicesRepository.count({
            where: { fbr_status: Between(FBRStatus.PENDING, FBRStatus.REJECTED) }
        });

        const recentActivity = await this.invoicesRepository.find({
            order: { created_at: 'DESC' },
            take: 5,
            select: ['invoice_number', 'buyer_name', 'grand_total', 'fbr_status', 'created_at']
        });

        return {
            totalInvoicesToday,
            totalInvoicesMonth,
            totalTaxMonth,
            fbrSubmissions: {
                sent: fbrValidCount,
                pending: fbrPendingCount
            },
            recentActivity: recentActivity.map(act => ({
                invoice: act.invoice_number,
                buyer: act.buyer_name,
                amount: `PKR ${act.grand_total.toLocaleString('en-PK', { minimumFractionDigits: 2 })}`,
                status: act.fbr_status === FBRStatus.VALID ? 'Sent' : 'Pending',
                time: act.created_at
            }))
        };
    }

    async findOne(id: string): Promise<Invoice> {
        const invoice = await this.invoicesRepository.findOne({
            where: { id },
            relations: ['items'],
        });

        if (!invoice) {
            throw new NotFoundException(`Invoice with ID ${id} not found`);
        }

        return invoice;
    }

    async update(id: string, updateData: any): Promise<Invoice> {
        const invoice = await this.findOne(id);

        if (invoice.fbr_status === FBRStatus.VALID) {
            throw new ForbiddenException('Cannot edit an invoice that is already FBR-validated');
        }

        // Logic for updating (could be complex with items, for now simple update)
        Object.assign(invoice, updateData);
        return this.invoicesRepository.save(invoice);
    }

    async remove(id: string): Promise<void> {
        const invoice = await this.findOne(id);

        if (invoice.fbr_status === FBRStatus.VALID) {
            throw new ForbiddenException('Cannot delete an invoice that is already FBR-validated');
        }

        await this.invoicesRepository.remove(invoice);
    }
}
