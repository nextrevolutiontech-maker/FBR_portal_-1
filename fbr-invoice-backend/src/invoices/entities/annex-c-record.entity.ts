import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Invoice, SaleType } from './invoice.entity';

@Entity('annex_c_records')
export class AnnexCRecord {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Invoice, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'invoice_id' })
    invoice: Invoice;

    @Column()
    @Index()
    tax_period: string; // Format: YYYY-MM

    @Column()
    @Index()
    buyer_strn: string;

    @Column()
    hs_code: string;

    @Column({ type: 'enum', enum: SaleType })
    sale_type: SaleType;

    @Column()
    province: string;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    value_excl_tax: number;

    @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
    tax_amount: number;

    @CreateDateColumn({ type: 'timestamp with time zone' })
    created_at: Date;
}
