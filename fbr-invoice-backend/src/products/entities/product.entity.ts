import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('products')
export class Product {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    hs_code: string;

    @Column()
    name: string;

    @Column({ nullable: true })
    description: string;

    @Column()
    unit: string;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    default_price: number;

    @Column({ type: 'decimal', precision: 5, scale: 2 })
    tax_rate: number;

    @Column({ nullable: true })
    schedule_reference: string;

    @Column({ default: true })
    is_active: boolean;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
