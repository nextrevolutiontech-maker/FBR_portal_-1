import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, OneToMany } from 'typeorm';
import { InvoiceItem } from './invoice-item.entity';

export enum FBRStatus {
    PENDING = 'PENDING',
    VALID = 'VALID',
    REJECTED = 'REJECTED',
}

export enum BuyerType {
    REGISTERED = 'registered',
    UNREGISTERED = 'unregistered',
}

export enum InvoiceType {
    STANDARD = 'standard',
    RETURN = 'return',
    DEBIT_NOTE = 'debit_note',
}

export enum SaleType {
    TAXABLE = 'taxable',
    EXEMPT = 'exempt',
    ZERO_RATED = 'zero_rated',
}

@Entity('invoices')
export class Invoice {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToMany(() => InvoiceItem, (item) => item.invoice, { cascade: true })
    items: InvoiceItem[];

    @Index({ unique: true })
    @Column({ unique: true })
    invoice_number: string;

    @Column({ name: 'business_id', type: 'uuid', nullable: true })
    businessId: string;


    @Column({ type: 'date' })
    invoice_date: Date;

    @Column({ type: 'enum', enum: InvoiceType, default: InvoiceType.STANDARD })
    invoice_type: InvoiceType;

    @Column({ type: 'enum', enum: SaleType, default: SaleType.TAXABLE })
    sale_type: SaleType;

    @Column()
    @Index()
    buyer_name: string;

    @Column({ default: '9999999999997' })
    buyer_strn: string;

    @Column({ type: 'enum', enum: BuyerType, default: BuyerType.UNREGISTERED })
    buyer_type: BuyerType;

    @Column()
    destination_province: string;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    subtotal: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    tax_amount: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    grand_total: number;

    @Column({ default: false })
    offline_flag: boolean;

    @Index()
    @Column({ type: 'enum', enum: FBRStatus, default: FBRStatus.PENDING })
    fbr_status: FBRStatus;

    @Column({ nullable: true })
    fbr_invoice_id: string;

    @Column({ nullable: true, type: 'text' })
    fbr_qr_code: string;

    @Column({ default: 0 })
    retry_count: number;

    @Column({ nullable: true, type: 'timestamp with time zone' })
    last_submission_attempt: Date;

    @CreateDateColumn({ type: 'timestamp with time zone' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp with time zone' })
    updated_at: Date;
}
