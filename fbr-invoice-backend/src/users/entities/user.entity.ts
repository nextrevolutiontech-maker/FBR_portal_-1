import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ length: 100 })
    full_name: string;

    @Index({ unique: true })
    @Column({ length: 255, unique: true })
    email: string;

    @Column({ select: false }) // Security: Don't return password hash by default
    password_hash: string;

    @Column({ default: true })
    is_active: boolean;




    @Column({ type: 'timestamptz', nullable: true })
    last_login_at: Date;

    @CreateDateColumn({ type: 'timestamptz' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updated_at: Date;
}
