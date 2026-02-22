export interface FbrSubmissionData {
    invoiceNumber: string;
    invoiceDate: string;
    invoiceType: string;
    saleType: string;
    buyerName: string;
    buyerStrn?: string;
    buyerType: string;
    destinationProvince: string;
    items: Array<{
        productName: string;
        hsCode: string;
        uom: string;
        quantity: number;
        unitPrice: number;
        taxRate: number;
        valueExclTax: number;
        taxAmount: number;
        valueInclTax: number;
    }>;
    subtotal: number;
    taxAmount: number;
    grandTotal: number;
}

export interface FbrSubmissionResult {
    success: boolean;
    fbrInvoiceId?: string;
    qrCodeData?: string;
    errorMessage?: string;
    rawResponse?: any;
    attemptedAt: Date;
}

export interface IFbrClient {
    submitInvoice(data: FbrSubmissionData): Promise<FbrSubmissionResult>;
}
