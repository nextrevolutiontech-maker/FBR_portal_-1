import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, Index } from 'typeorm';
import { Invoice } from './invoice.entity';

export enum SyncStatus {
    QUEUED = 'QUEUED',
    SUBMITTED = 'SUBMITTED',
    FAILED = 'FAILED',
    SUCCESS = 'SUCCESS',
}


@Entity('fbr_sync_queue')
export class FbrSyncQueue {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => Invoice, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'invoice_id' })
    @Index({ unique: true })
    invoice: Invoice;

    @Column({ type: 'enum', enum: SyncStatus, default: SyncStatus.QUEUED })
    @Index()
    status: SyncStatus;

    @Column({ default: 0 })
    retry_count: number;

    @Column({ nullable: true, type: 'timestamp with time zone' })
    last_attempt_at: Date | null;

    @Column({ nullable: true, type: 'text' })
    error_message: string | null;


    @CreateDateColumn({ type: 'timestamp with time zone' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp with time zone' })
    updated_at: Date;
}
