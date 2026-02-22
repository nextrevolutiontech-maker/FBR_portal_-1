import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Invoice } from './invoice.entity';

@Entity('invoice_items')
export class InvoiceItem {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Invoice, (invoice) => invoice.items, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'invoice_id' })
    @Index()
    invoice: Invoice;

    @Column()
    product_name: string;

    @Column()
    hs_code: string;

    @Column()
    uom: string;

    @Column({ type: 'decimal', precision: 18, scale: 4, default: 1 })
    quantity: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    unit_price: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    value_excl_tax: number;

    @Column({ type: 'decimal', precision: 5, scale: 2, default: 18 })
    tax_rate: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    tax_amount: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    value_incl_tax: number;

    @CreateDateColumn({ type: 'timestamp with time zone' })
    created_at: Date;
}
