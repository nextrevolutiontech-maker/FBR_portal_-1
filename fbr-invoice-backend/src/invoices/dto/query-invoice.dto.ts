import { IsEnum, IsOptional, IsString, IsDateString } from 'class-validator';
import { FBRStatus } from '../entities/invoice.entity';

export class QueryInvoiceDto {
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsEnum(FBRStatus)
    fbr_status?: FBRStatus;

    @IsOptional()
    @IsString()
    buyer_name?: string;

    @IsOptional()
    page?: number = 1;

    @IsOptional()
    limit?: number = 10;
}
