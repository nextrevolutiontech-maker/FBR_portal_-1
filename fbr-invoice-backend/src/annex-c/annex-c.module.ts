import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnnexCService } from './annex-c.service';
import { AnnexCController } from './annex-c.controller';
import { Invoice } from '../invoices/entities/invoice.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Invoice])],
    controllers: [AnnexCController],
    providers: [AnnexCService],
})
export class AnnexCModule { }
