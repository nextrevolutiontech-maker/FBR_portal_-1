import { Injectable, Logger } from '@nestjs/common';
import { FbrSubmissionData, FbrSubmissionResult, IFbrClient } from './interfaces/fbr-client.interface';

@Injectable()
export class FbrApiService implements IFbrClient {
    private readonly logger = new Logger(FbrApiService.name);

    /**
     * Mock FBR API submission.
     * In a real scenario, this would use HttpService to call FBR endpoints.
     */
    async submitInvoice(invoice: FbrSubmissionData): Promise<FbrSubmissionResult> {
        this.logger.log(`Submitting invoice ${invoice.invoiceNumber} to FBR...`);

        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Mock success/failure (80% success rate)
        const isSuccess = Math.random() > 0.2;

        if (isSuccess) {
            return {
                success: true,
                fbrInvoiceId: `FBR-${Math.random().toString(36).substring(7).toUpperCase()}`,
                qrCodeData: `https://fbr.gov.pk/verify/${Math.random().toString(36).substring(10)}`,
                attemptedAt: new Date(),
            };
        } else {
            return {
                success: false,
                errorMessage: 'FBR API temporarily unavailable or invalid data format',
                attemptedAt: new Date(),
            };
        }
    }
}

