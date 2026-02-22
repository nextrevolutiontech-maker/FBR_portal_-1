import { IsString, IsNotEmpty, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class CreateProductDto {
    @IsString()
    @IsNotEmpty()
    hs_code: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsNotEmpty()
    unit: string;

    @IsNumber()
    @IsNotEmpty()
    default_price: number;

    @IsNumber()
    @IsNotEmpty()
    tax_rate: number;

    @IsString()
    @IsOptional()
    schedule_reference?: string;

    @IsBoolean()
    @IsOptional()
    is_active?: boolean;
}

export class UpdateProductDto extends CreateProductDto { }
