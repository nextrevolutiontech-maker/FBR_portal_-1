import React, { useState, useEffect } from 'react';
import { FileText, DollarSign, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:3001/invoices/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/';
        return;
      }

      if (!response.ok) throw new Error('Failed to fetch dashboard stats');

      const data = await response.json();
      setStats(data);
    } catch (err) {
      setError('Could not load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  };

  const summaryData = stats ? [
    {
      title: 'Total Invoices Today',
      value: stats.totalInvoicesToday.toString(),
      icon: FileText,
      color: 'text-primary',
      bgColor: 'bg-primary/5',
    },
    {
      title: 'Total Invoices This Month',
      value: stats.totalInvoicesMonth.toString(),
      icon: FileText,
      color: 'text-[#1e3a5f]',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Total Tax Amount (Month)',
      value: `PKR ${stats.totalTaxMonth.toLocaleString('en-PK', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-green-700',
      bgColor: 'bg-green-50',
    },
    {
      title: 'FBR Submissions',
      value: `${stats.fbrSubmissions.sent} Sent`,
      subtitle: `${stats.fbrSubmissions.pending} Pending`,
      icon: CheckCircle2,
      color: 'text-green-700',
      bgColor: 'bg-green-50',
    },
  ] : [];

  const recentActivity = stats?.recentActivity || [];

  return (
    <div className="max-w-[1600px]">
      <div className="mb-6">
        <h1 className="text-xl lg:text-2xl text-slate-900 mb-1">Dashboard</h1>
        <p className="text-sm text-slate-600">Al Aiza Enterprises</p>
      </div>

      {/* Summary Cards */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-sm mb-8">
          <Loader2 className="w-10 h-10 animate-spin text-[#1e3a5f] mb-4" />
          <p className="text-slate-600">Loading Dashboard stats...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-red-50 border border-red-200 rounded-sm mb-8">
          <p className="text-red-700">{error}</p>
          <button
            onClick={fetchStats}
            className="mt-4 px-4 py-2 bg-red-600 text-white text-sm rounded-sm"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6 mb-6 lg:mb-8">
            {summaryData.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="bg-white border border-slate-200 rounded-sm p-5 lg:p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-2.5 rounded-sm ${item.bgColor}`}>
                      <Icon className={`w-5 h-5 lg:w-6 lg:h-6 ${item.color}`} />
                    </div>
                  </div>
                  <h3 className="text-sm text-slate-600 mb-2">{item.title}</h3>
                  <p className="text-xl lg:text-2xl text-slate-900 mb-1">{item.value}</p>
                  {item.subtitle && (
                    <p className="text-xs text-slate-500">{item.subtitle}</p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Recent Activity */}
          <div className="bg-white border border-slate-200 rounded-sm shadow-sm">
            <div className="px-4 lg:px-6 py-4 border-b border-slate-200">
              <h2 className="text-base lg:text-lg text-slate-900">Recent Invoice Activity</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs text-slate-600">Invoice Number</th>
                    <th className="px-6 py-3 text-left text-xs text-slate-600">Buyer Name</th>
                    <th className="px-6 py-3 text-left text-xs text-slate-600">Amount</th>
                    <th className="px-6 py-3 text-left text-xs text-slate-600">FBR Status</th>
                    <th className="px-6 py-3 text-left text-xs text-slate-600">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentActivity.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-500 text-sm">
                        No recent activity found.
                      </td>
                    </tr>
                  ) : (
                    recentActivity.map((activity: any, index: number) => (
                      <tr key={index} className="hover:bg-slate-50">
                        <td className="px-6 py-3.5 text-sm text-slate-900">{activity.invoice}</td>
                        <td className="px-6 py-3.5 text-sm text-slate-700">{activity.buyer}</td>
                        <td className="px-6 py-3.5 text-sm text-slate-900">{activity.amount}</td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs ${activity.status === 'Sent'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-amber-100 text-amber-800'
                              }`}
                          >
                            {activity.status === 'Sent' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <AlertCircle className="w-3 h-3" />
                            )}
                            {activity.status}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-sm text-slate-600">
                          {new Date(activity.time).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}