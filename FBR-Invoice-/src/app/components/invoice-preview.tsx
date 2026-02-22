import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Eye, Loader2, AlertCircle } from 'lucide-react';

interface InvoiceItem {
  product_name: string;
  hs_code: string;
  quantity: number;
  uom: string;
  unit_price: number;
  tax_rate: number;
  tax_amount: number;
  value_incl_tax: number;
}

interface InvoiceData {
  id: string;
  invoice_number: string;
  fbr_invoice_id: string;
  invoice_date: string;
  buyer_name: string;
  buyer_strn: string;
  destination_province: string;
  subtotal: number;
  tax_amount: number;
  grand_total: number;
  fbr_qr_code?: string;
  items: InvoiceItem[];
}

export function InvoicePreview() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Seller Information (Usually from settings, here keeping as constant)
  const seller = {
    name: 'Al Aiza Enterprises',
    ntn: '1234567-8',
    strn: '32-00-0000-000-00',
    address: "Suite # 437, 4th Floor, Bhayani Shopping Centre, Block 'M', North Nazimabad, Karachi.",
  };

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`http://localhost:3001/invoices/${id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (!response.ok) throw new Error('Failed to fetch invoice');
        const data = await response.json();
        setInvoice(data);
      } catch (err) {
        setError('Could not load invoice details.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  const handleDownload = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 animate-spin text-[#1e3a5f] mb-4" />
        <p className="text-slate-600 font-medium">Loading invoice details...</p>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-4">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-slate-900 mb-2">Error</h2>
        <p className="text-slate-600 mb-6">{error || 'Invoice not found'}</p>
        <Link to="/invoices" className="text-[#1e3a5f] font-bold hover:underline">
          Back to Invoice List
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px]">
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <Link
            to="/invoices"
            className="p-2 hover:bg-slate-100 rounded-sm text-slate-600"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl lg:text-2xl text-slate-900 mb-1">Invoice Preview</h1>
            <p className="text-sm text-slate-600">{invoice.invoice_number}</p>
          </div>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-sm hover:bg-slate-50 flex-1 sm:flex-initial"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Download PDF</span>
            <span className="sm:hidden">Download</span>
          </button>
          <Link
            to={`/fbr-details/${id}`}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-sm hover:bg-[#2d5280] flex-1 sm:flex-initial"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">View FBR Details</span>
            <span className="sm:hidden">FBR Details</span>
          </Link>
        </div>
      </div>

      {/* Invoice Document */}
      <div className="bg-white border-2 border-slate-300 shadow-lg mx-auto overflow-x-auto printable-area" style={{ maxWidth: '210mm' }}>
        {/* Header */}
        <div className="border-b-2 border-slate-900 px-6 lg:px-12 py-6">
          <div className="text-center mb-4">
            <h1 className="text-2xl lg:text-3xl text-slate-900 tracking-tight mb-1">SALES TAX INVOICE</h1>
            <p className="text-sm text-slate-600">FBR Digital Invoice System</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <div>
              <h2 className="text-xs text-slate-600 mb-2">SELLER INFORMATION</h2>
              <p className="text-sm text-slate-900 mb-0.5">{seller.name}</p>
              <p className="text-xs text-slate-700">NTN: {seller.ntn}</p>
              <p className="text-xs text-slate-700">STRN: {seller.strn}</p>
              <p className="text-xs text-slate-700 mt-1 uppercase leading-relaxed">{seller.address}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-600 mb-1">Invoice Number</p>
              <p className="text-base font-bold text-slate-900 mb-3">{invoice.invoice_number}</p>
              <p className="text-xs text-slate-600 mb-1">FBR Invoice Number</p>
              <p className="text-sm text-slate-900 mb-3">{invoice.fbr_invoice_id || 'Pending Validation'}</p>
              <p className="text-xs text-slate-600 mb-1">Date</p>
              <p className="text-sm text-slate-900">
                {new Date(invoice.invoice_date).toLocaleDateString('en-PK', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Buyer Information */}
        <div className="border-b border-slate-300 px-6 lg:px-12 py-6">
          <h2 className="text-xs text-slate-600 mb-2">BUYER INFORMATION</h2>
          <p className="text-sm text-slate-900 font-bold mb-0.5">{invoice.buyer_name}</p>
          <p className="text-xs text-slate-700">STRN: {invoice.buyer_strn || 'Not Provided'}</p>
          <p className="text-xs text-slate-700 mt-1">Destination: <span className="text-slate-900 font-medium">{invoice.destination_province}</span></p>
        </div>

        {/* Items Table */}
        <div className="px-6 lg:px-12 py-6 overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b-2 border-slate-900">
                <th className="text-left text-xs text-slate-900 pb-2 pr-4">Description</th>
                <th className="text-left text-xs text-slate-900 pb-2 pr-4">HS Code</th>
                <th className="text-right text-xs text-slate-900 pb-2 pr-4">Qty</th>
                <th className="text-left text-xs text-slate-900 pb-2 pr-4">Unit</th>
                <th className="text-right text-xs text-slate-900 pb-2 pr-4">Rate (PKR)</th>
                <th className="text-right text-xs text-slate-900 pb-2">Amount (PKR)</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={index} className="border-b border-slate-200">
                  <td className="py-3 pr-4 text-xs text-slate-900">{item.product_name}</td>
                  <td className="py-3 pr-4 text-xs text-slate-700 font-mono">{item.hs_code}</td>
                  <td className="py-3 pr-4 text-xs text-slate-900 text-right">{Number(item.quantity).toLocaleString()}</td>
                  <td className="py-3 pr-4 text-xs text-slate-700">{item.uom}</td>
                  <td className="py-3 pr-4 text-xs text-slate-900 text-right">
                    {Number(item.unit_price).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 text-xs text-slate-900 text-right">
                    {Number(item.value_incl_tax - item.tax_amount).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tax Summary */}
        <div className="px-6 lg:px-12 pb-8">
          <div className="flex justify-end">
            <div className="w-full sm:w-80">
              <div className="flex justify-between py-2 border-b border-slate-300">
                <span className="text-sm text-slate-700">Subtotal:</span>
                <span className="text-sm text-slate-900 font-medium">
                  PKR {Number(invoice.subtotal).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-300">
                <span className="text-sm text-slate-700">Sales Tax (Total):</span>
                <span className="text-sm text-slate-900 font-medium">
                  PKR {Number(invoice.tax_amount).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between py-3 bg-slate-900 text-white px-4 mt-2">
                <span className="text-base font-bold">Total Amount:</span>
                <span className="text-lg font-bold">
                  PKR {Number(invoice.grand_total).toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-300 px-6 lg:px-12 py-6 bg-slate-50">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-600 mb-4">
                This is a computer-generated invoice. No signature required.
                Verified by Federal Board of Revenue (FBR), Government of Pakistan.
              </p>
              <p className="text-[10px] text-slate-500">
                Report generated on {new Date().toLocaleString()}
              </p>
            </div>
            <div className="text-right flex flex-col items-end justify-center">
              {/* QR Code Placeholder (If QR exists in DB) */}
              {invoice.fbr_qr_code ? (
                <div className="p-2 border border-slate-200 bg-white inline-block">
                  <img src={invoice.fbr_qr_code} alt="QR Code" className="w-20 h-20" />
                </div>
              ) : (
                <div className="w-20 h-20 bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-[8px] text-slate-400 text-center px-1">
                  FBR QR Code Placeholder
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
