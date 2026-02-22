import { Injectable, ConflictException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService implements OnModuleInit {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) { }

    async onModuleInit() {
        const userCount = await this.usersRepository.count();
        if (userCount === 0) {
            console.log('No users found. Creating default admin user...');
            const salt = await bcrypt.genSalt();
            const hashedPassword = await bcrypt.hash('admin123', salt);
            const admin = this.usersRepository.create({
                full_name: 'System Admin',
                email: 'admin@fbr.gov.pk',
                password_hash: hashedPassword,
                is_active: true,
            });
            await this.usersRepository.save(admin);
            console.log('Default admin user created: admin@fbr.gov.pk / admin123');
        }
    }


    async create(createUserDto: CreateUserDto): Promise<User> {
        const existingUser = await this.usersRepository.findOne({
            where: { email: createUserDto.email },
        });

        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

        const user = this.usersRepository.create({
            ...createUserDto,
            password_hash: hashedPassword,
        });

        const { password_hash: _, ...userWithoutPassword } = await this.usersRepository.save(user);
        return userWithoutPassword as User;
    }


    async findByEmail(email: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { email },
            select: ['id', 'email', 'password_hash', 'is_active', 'full_name'], // Explicitly select password_hash for auth
        });
    }

    async findById(id: string): Promise<User | null> {
        return this.usersRepository.findOne({ where: { id } });
    }

    async findAll(): Promise<User[]> {
        return this.usersRepository.find();
    }

    async updateLastLogin(id: string): Promise<void> {
        await this.usersRepository.update(id, { last_login_at: new Date() });
    }
}
