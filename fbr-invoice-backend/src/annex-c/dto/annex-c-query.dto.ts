import { IsNotEmpty, Matches } from 'class-validator';

export class AnnexCQueryDto {
    @IsNotEmpty()
    @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
        message: 'Period must be in YYYY-MM format (e.g., 2026-01)',
    })
    period: string;
}
