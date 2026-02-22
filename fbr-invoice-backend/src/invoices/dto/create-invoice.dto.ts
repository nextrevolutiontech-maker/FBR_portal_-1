import { IsArray, IsBoolean, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { InvoiceType, SaleType, BuyerType } from '../entities/invoice.entity';

export class CreateInvoiceItemDto {
    @IsString()
    @IsNotEmpty()
    product_name: string;

    @IsString()
    @IsNotEmpty()
    hs_code: string;

    @IsString()
    @IsNotEmpty()
    uom: string;

    @IsNumber()
    quantity: number;

    @IsNumber()
    unit_price: number;

    @IsNumber()
    tax_rate: number;
}

export class CreateInvoiceDto {
    @IsString()
    @IsNotEmpty()
    invoice_number: string;

    @IsDateString()
    invoice_date: string;

    @IsEnum(InvoiceType)
    invoice_type: InvoiceType;

    @IsEnum(SaleType)
    sale_type: SaleType;

    @IsString()
    @IsNotEmpty()
    buyer_name: string;

    @IsString()
    @IsOptional()
    buyer_strn?: string;

    @IsEnum(BuyerType)
    buyer_type: BuyerType;

    @IsString()
    @IsNotEmpty()
    destination_province: string;

    @IsBoolean()
    @IsOptional()
    offline_flag?: boolean;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateInvoiceItemDto)
    items: CreateInvoiceItemDto[];
}
