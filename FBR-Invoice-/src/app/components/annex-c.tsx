import React, { useState, useEffect } from 'react';
import { Download, FileSpreadsheet, AlertCircle, Loader2 } from 'lucide-react';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "./ui/alert-dialog";

interface AnnexCEntry {
    invoiceNumber: string;
    fbrInvoiceNumber: string;
    date: string;
    buyerName: string;
    buyerSTRN: string;
    taxableAmount: number;
    taxAmount: number;
    totalAmount: number;
    province: string;
}


export function AnnexC() {
    const [selectedMonth, setSelectedMonth] = useState('2026-02');
    const [annexCData, setAnnexCData] = useState<AnnexCEntry[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [exportConfirmType, setExportConfirmType] = useState<'excel' | 'pdf' | null>(null);

    useEffect(() => {
        fetchReport();
    }, [selectedMonth]);

    const fetchReport = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:3001/annex-c?period=${selectedMonth}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            });

            if (response.status === 401) {
                localStorage.removeItem('token');
                window.location.href = '/';
                return;
            }
            if (!response.ok) throw new Error('Failed to fetch Annex-C data');

            const result = await response.json();
            const dataToMap = result.data || [];

            const mappedData: AnnexCEntry[] = dataToMap.map((rec: any) => ({
                invoiceNumber: rec.invoice_number,
                fbrInvoiceNumber: rec.fbr_invoice_id,
                date: rec.invoice_date,
                buyerName: rec.buyer_name,
                buyerSTRN: rec.buyer_strn,
                taxableAmount: parseFloat(rec.taxable_amount),
                taxAmount: parseFloat(rec.tax_amount),
                totalAmount: parseFloat(rec.grand_total),
                province: rec.destination_province || 'N/A',
            }));

            setAnnexCData(mappedData);
        } catch (err) {
            setError('Could not load report data.');
        } finally {
            setIsLoading(false);
        }
    };


    const calculateTotals = () => {
        return annexCData.reduce(
            (acc: { taxableAmount: number; taxAmount: number; totalAmount: number }, entry: AnnexCEntry) => ({
                taxableAmount: acc.taxableAmount + entry.taxableAmount,
                taxAmount: acc.taxAmount + entry.taxAmount,
                totalAmount: acc.totalAmount + entry.totalAmount,
            }),
            { taxableAmount: 0, taxAmount: 0, totalAmount: 0 }
        );
    };

    const totals = calculateTotals();

    const executeExcelExport = () => {
        const worksheet = XLSX.utils.json_to_sheet(annexCData.map(entry => ({
            'Invoice No.': entry.invoiceNumber,
            'FBR Invoice No.': entry.fbrInvoiceNumber,
            'Date': new Date(entry.date).toLocaleDateString('en-PK'),
            'Buyer Name': entry.buyerName,
            'Buyer STRN': entry.buyerSTRN,
            'Province': entry.province,
            'Taxable Amount': entry.taxableAmount,
            'Tax Amount': entry.taxAmount,
            'Total Amount': entry.totalAmount,
        })));

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Annex-C');
        XLSX.writeFile(workbook, `Annex-C_Report_${selectedMonth}.xlsx`);
    };

    const executePDFExport = () => {
        const doc = new jsPDF('landscape');
        doc.setFontSize(20);
        doc.text('Al Aiza Enterprises - Annex-C Report', 14, 15);
        doc.setFontSize(12);
        doc.text(`Tax Period: ${selectedMonth}`, 14, 22);
        doc.text(`Generated on: ${new Date().toLocaleString('en-PK')}`, 14, 28);

        autoTable(doc, {
            startY: 35,
            head: [['Invoice No.', 'FBR Invoice No.', 'Date', 'Buyer Name', 'Buyer STRN', 'Province', 'Taxable Amt', 'Tax Amt', 'Total Amt']],
            body: annexCData.map(entry => [
                entry.invoiceNumber,
                entry.fbrInvoiceNumber,
                new Date(entry.date).toLocaleDateString('en-PK'),
                entry.buyerName,
                entry.buyerSTRN,
                entry.province,
                entry.taxableAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 }),
                entry.taxAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 }),
                entry.totalAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })
            ]),
            foot: [['TOTAL', '', '', '', '', '', 
                totals.taxableAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 }),
                totals.taxAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 }),
                totals.totalAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })
            ]],
            theme: 'striped',
            headStyles: { fillStyle: '#1e3a5f' },
            footStyles: { fillStyle: '#f1f5f9', textColor: '#000000', fontStyle: 'bold' }
        });

        doc.save(`Annex-C_Report_${selectedMonth}.pdf`);
    };

    const handleConfirmExport = () => {
        if (exportConfirmType === 'excel') executeExcelExport();
        else if (exportConfirmType === 'pdf') executePDFExport();
        setExportConfirmType(null);
    };

    const handleExportExcel = () => {
        setExportConfirmType('excel');
    };

    const handleExportPDF = () => {
        setExportConfirmType('pdf');
    };

    return (
        <div className="max-w-[1600px]">
            {/* Confirmation Dialog */}
            <AlertDialog open={exportConfirmType !== null} onOpenChange={(open) => !open && setExportConfirmType(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Export</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to export the Annex-C report for {selectedMonth} as {exportConfirmType === 'excel' ? 'Excel' : 'PDF'}?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmExport} className="bg-[#1e3a5f] hover:bg-[#2d5280]">
                            Yes, Export
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <div className="mb-6">
                <h1 className="text-xl lg:text-2xl text-slate-900 mb-1">Annex-C Report</h1>
                <p className="text-sm text-slate-600">Auto-generated from FBR-validated invoices only</p>
            </div>

            {/* Warning Banner */}
            <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6">
                <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                        <h3 className="text-sm font-medium text-amber-900 mb-1">Read-Only Report</h3>
                        <p className="text-sm text-amber-800">
                            This Annex-C is auto-generated from FBR-validated invoices only. Manual editing is not allowed.
                            Provisional, draft, or rejected invoices are excluded from this report.
                        </p>
                    </div>
                </div>
            </div>

            {/* Filters and Export */}
            <div className="bg-white border border-slate-200 rounded-sm shadow-sm mb-6">
                <div className="px-4 lg:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div>
                            <label className="block text-xs text-slate-600 mb-1">Tax Period</label>
                            <input
                                type="month"
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="px-3 py-2 border border-slate-300 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
                            />
                        </div>
                        <div className="pt-5">
                            <button className="px-4 py-2 bg-[#1e3a5f] text-white text-sm rounded-sm hover:bg-[#2d5280]">
                                Generate Report
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={handleExportExcel}
                            disabled={annexCData.length === 0 || isLoading}
                            className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 text-sm rounded-sm hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FileSpreadsheet className="w-4 h-4" />
                            <span className="hidden sm:inline">Export Excel</span>
                            <span className="sm:hidden">Excel</span>
                        </button>
                        <button
                            onClick={handleExportPDF}
                            disabled={annexCData.length === 0 || isLoading}
                            className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 text-sm rounded-sm hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline">Export PDF</span>
                            <span className="sm:hidden">PDF</span>
                        </button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="px-4 lg:px-6 py-4 bg-slate-50 border-b border-slate-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white border border-slate-200 rounded-sm p-4">
                            <p className="text-xs text-slate-600 mb-1">Total Invoices</p>
                            <p className="text-2xl text-slate-900">{annexCData.length}</p>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-sm p-4">
                            <p className="text-xs text-slate-600 mb-1">Total Taxable Amount</p>
                            <p className="text-2xl text-slate-900">
                                PKR {totals.taxableAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-sm p-4">
                            <p className="text-xs text-slate-600 mb-1">Total Tax Collected</p>
                            <p className="text-2xl text-green-700">
                                PKR {totals.taxAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Annex-C Table */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px]">
                        <thead className="bg-slate-50 border-b-2 border-slate-300">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs text-slate-700 font-medium">Invoice No.</th>
                                <th className="px-4 py-3 text-left text-xs text-slate-700 font-medium">FBR Invoice No.</th>
                                <th className="px-4 py-3 text-left text-xs text-slate-700 font-medium">Date</th>
                                <th className="px-4 py-3 text-left text-xs text-slate-700 font-medium">Buyer Name</th>
                                <th className="px-4 py-3 text-left text-xs text-slate-700 font-medium">Buyer STRN</th>
                                <th className="px-4 py-3 text-left text-xs text-slate-700 font-medium">Province</th>
                                <th className="px-4 py-3 text-right text-xs text-slate-700 font-medium">Taxable Amount</th>
                                <th className="px-4 py-3 text-right text-xs text-slate-700 font-medium">Tax Amount</th>
                                <th className="px-4 py-3 text-right text-xs text-slate-700 font-medium">Total Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={9} className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
                                            <p>Generating Annex-C Report...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={9} className="px-6 py-12 text-center text-red-600">
                                        <p>{error}</p>
                                    </td>
                                </tr>
                            ) : annexCData.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="px-6 py-12 text-center text-slate-500">
                                        No validated invoices found for the selected period.
                                    </td>
                                </tr>
                            ) : (
                                annexCData.map((entry, index) => (
                                    <tr key={index} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 text-sm text-slate-900">{entry.invoiceNumber}</td>
                                        <td className="px-4 py-3 text-sm text-slate-700">{entry.fbrInvoiceNumber}</td>
                                        <td className="px-4 py-3 text-sm text-slate-700">
                                            {new Date(entry.date).toLocaleDateString('en-PK', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric',
                                            })}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-900">{entry.buyerName}</td>
                                        <td className="px-4 py-3 text-sm text-slate-700 font-mono">{entry.buyerSTRN}</td>
                                        <td className="px-4 py-3 text-sm text-slate-700">{entry.province}</td>
                                        <td className="px-4 py-3 text-sm text-slate-900 text-right">
                                            {entry.taxableAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-900 text-right">
                                            {entry.taxAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-900 text-right">
                                            {entry.totalAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>

                        <tfoot className="bg-slate-100 border-t-2 border-slate-300">
                            <tr>
                                <td colSpan={6} className="px-4 py-3 text-sm font-medium text-slate-900">
                                    TOTAL
                                </td>
                                <td className="px-4 py-3 text-sm font-medium text-slate-900 text-right">
                                    PKR {totals.taxableAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="px-4 py-3 text-sm font-medium text-green-700 text-right">
                                    PKR {totals.taxAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="px-4 py-3 text-sm font-medium text-slate-900 text-right">
                                    PKR {totals.totalAmount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Footer Note */}
                <div className="px-4 lg:px-6 py-4 bg-slate-50 border-t border-slate-200">
                    <p className="text-xs text-slate-600">
                        <strong>Note:</strong> This report includes only FBR-validated invoices for the selected period.
                        Invoices with status "Provisional", "Pending", "Draft", or "Rejected" are automatically excluded.
                        Report generated on {new Date().toLocaleString('en-PK')}.
                    </p>
                </div>
            </div>
        </div>
    );
}
