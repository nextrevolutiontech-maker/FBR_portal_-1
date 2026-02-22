import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice, FBRStatus } from '../invoices/entities/invoice.entity';

@Injectable()
export class AnnexCService {
    constructor(
        @InjectRepository(Invoice)
        private invoicesRepository: Repository<Invoice>,
    ) { }

    async getReport(period: string) {
        const [year, month] = period.split('-').map(Number);
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        const queryBuilder = this.invoicesRepository
            .createQueryBuilder('invoice')
            .leftJoinAndSelect('invoice.items', 'item')
            .where('invoice.fbr_status = :status', { status: FBRStatus.VALID })
            .andWhere('invoice.invoice_date BETWEEN :start AND :end', {
                start: startDate,
                end: endDate,
            });

        const invoices = await queryBuilder.getMany();

        // Aggregation
        const totalTaxableAmount = invoices.reduce((sum, inv) => sum + Number(inv.subtotal || 0), 0);
        const totalTaxCollected = invoices.reduce((sum, inv) => sum + Number(inv.tax_amount || 0), 0);

        return {
            period,
            stats: {
                total_invoices: invoices.length,
                total_taxable_amount: totalTaxableAmount,
                total_tax_collected: totalTaxCollected,
                grand_total: totalTaxableAmount + totalTaxCollected,
            },
            data: invoices.map((inv) => ({
                id: inv.id,
                invoice_number: inv.invoice_number,
                invoice_date: inv.invoice_date,
                buyer_name: inv.buyer_name,
                buyer_strn: inv.buyer_strn,
                taxable_amount: inv.subtotal,
                tax_amount: inv.tax_amount,
                grand_total: inv.grand_total,
                fbr_invoice_id: inv.fbr_invoice_id,
                destination_province: inv.destination_province,
            })),
        };
    }

    async exportToExcel(period: string) {
        // Mock implementation for Excel export
        return {
            message: `Excel export for period ${period} generated successfully (Mock)`,
            download_url: `/exports/annex-c-${period}.xlsx`,
            timestamp: new Date().toISOString(),
        };
    }

    async exportToPdf(period: string) {
        // Mock implementation for PDF export
        return {
            message: `PDF report for period ${period} generated successfully (Mock)`,
            download_url: `/exports/annex-c-${period}.pdf`,
            timestamp: new Date().toISOString(),
        };
    }
}
