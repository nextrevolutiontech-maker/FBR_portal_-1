import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AnnexCService } from './annex-c.service';
import { AnnexCQueryDto } from './dto/annex-c-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('annex-c')
@UseGuards(JwtAuthGuard)
export class AnnexCController {
    constructor(private readonly annexCService: AnnexCService) { }

    @Get()
    getReport(@Query() query: AnnexCQueryDto) {
        return this.annexCService.getReport(query.period);
    }

    @Get('export-excel')
    exportExcel(@Query() query: AnnexCQueryDto) {
        return this.annexCService.exportToExcel(query.period);
    }

    @Get('export-pdf')
    exportPdf(@Query() query: AnnexCQueryDto) {
        return this.annexCService.exportToPdf(query.period);
    }
}
