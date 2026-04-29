import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './components/login';
import { DashboardLayout } from './components/dashboard-layout';
import { Dashboard } from './components/dashboard';
import { CreateInvoice } from './components/create-invoice';
import { InvoiceList } from './components/invoice-list';
import { InvoicePreview } from './components/invoice-preview';
import { FBRDetails } from './components/fbr-details';
import { AnnexC } from './components/annex-c';
import { Products } from './components/products';
import { Toaster } from 'sonner';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  const handleLogin = (token: string) => {
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  if (isAuthenticated === null) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <DashboardLayout onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create-invoice" element={<CreateInvoice />} />
          <Route path="/invoices" element={<InvoiceList />} />
          <Route path="/invoice-preview/:id" element={<InvoicePreview />} />
          <Route path="/fbr-details/:id" element={<FBRDetails />} />
          <Route path="/annex-c" element={<AnnexC />} />
          <Route path="/products" element={<Products />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DashboardLayout>
      <Toaster position="top-right" richColors />
    </Router>
  );
}

export default App;

