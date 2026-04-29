import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, Trash2, Edit2, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';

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

interface Product {
    id: number;
    hs_code: string;
    name: string;
    description: string;
    unit: string;
    default_price: number;
    tax_rate: number;
    schedule_reference: string;
}

export function Products() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [productToDelete, setProductToDelete] = useState<number | null>(null);

    // Form State
    const [form, setForm] = useState({
        hs_code: '',
        name: '',
        description: '',
        unit: 'PCS',
        default_price: 0,
        tax_rate: 18,
        schedule_reference: ''
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:3001/products', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            });
            if (!response.ok) throw new Error('Failed to fetch products');
            const data = await response.json();
            setProducts(data);
        } catch (err) {
            setError('Could not load products.');
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setForm({
            hs_code: '',
            name: '',
            description: '',
            unit: 'PCS',
            default_price: 0,
            tax_rate: 18,
            schedule_reference: ''
        });
        setEditingProduct(null);
    };

    const openAddModal = () => {
        resetForm();
        setShowModal(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        setForm({
            hs_code: product.hs_code,
            name: product.name,
            description: product.description || '',
            unit: product.unit,
            default_price: Number(product.default_price),
            tax_rate: Number(product.tax_rate),
            schedule_reference: product.schedule_reference || ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const url = editingProduct 
                ? `http://localhost:3001/products/${editingProduct.id}`
                : 'http://localhost:3001/products';
            
            const method = editingProduct ? 'PATCH' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify(form),
            });

            if (!response.ok) throw new Error('Failed to save product');

            toast.success(editingProduct ? 'Product updated successfully' : 'Product saved successfully');
            await fetchProducts();
            setShowModal(false);
            resetForm();
        } catch (err) {
            toast.error('Error saving product');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteClick = (id: number) => {
        setProductToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (productToDelete === null) return;
        try {
            const response = await fetch(`http://localhost:3001/products/${productToDelete}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            });
            if (!response.ok) throw new Error('Failed to delete');
            setProducts(products.filter(p => p.id !== productToDelete));
            toast.success('Product deleted successfully');
        } catch (err) {
            toast.error('Error deleting product');
        } finally {
            setIsDeleteDialogOpen(false);
            setProductToDelete(null);
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.hs_code.includes(searchQuery)
    );

    return (
        <div className="max-w-[1400px]">
            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Product</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this product? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setProductToDelete(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Product Management</h1>
                    <p className="text-slate-600">Manage your items, HS codes, and tax rates</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-md hover:bg-[#2d5280] transition-colors shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    Add New Product
                </button>
            </div>

            <div className="bg-white rounded-sm border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name or HS code..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f]"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">HS Code</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Product Name</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Unit</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Default Rate</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Tax %</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-[#1e3a5f]" />
                                        Loading products...
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                        No products found. Start by adding one!
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => (
                                    <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                {product.hs_code}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-slate-900">{product.name}</div>
                                            <div className="text-xs text-slate-500">{product.description}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{product.unit}</td>
                                        <td className="px-6 py-4 text-sm text-slate-900 text-right font-medium">
                                            PKR {Number(product.default_price).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-center">
                                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-sm font-bold">
                                                {product.tax_rate}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => openEditModal(product)}
                                                    className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors border border-transparent hover:border-blue-200 rounded-sm"
                                                    title="Edit Product"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(product.id)}
                                                    className="p-1.5 text-slate-400 hover:text-red-600 transition-colors border border-transparent hover:border-red-200 rounded-sm"
                                                    title="Delete Product"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Product Modal (Add/Edit) */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-sm shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                            <h2 className="text-xl font-bold text-[#1e3a5f] uppercase tracking-wider">
                                {editingProduct ? 'Edit Product' : 'Add New Product'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">HS Code *</label>
                                    <input
                                        required
                                        type="text"
                                        value={form.hs_code}
                                        onChange={(e) => setForm({ ...form, hs_code: e.target.value })}
                                        placeholder="e.g. 8479.89.00"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Product Name *</label>
                                    <input
                                        required
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="Industrial Machinery Part"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Description</label>
                                    <textarea
                                        rows={2}
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        placeholder="Brief details about the product..."
                                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Unit</label>
                                    <select
                                        value={form.unit}
                                        onChange={(e) => setForm({ ...form, unit: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all"
                                    >
                                        <option value="PCS">PCS</option>
                                        <option value="KG">KG</option>
                                        <option value="METERS">METERS</option>
                                        <option value="BOX">BOX</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Tax Rate (%) *</label>
                                    <input
                                        required
                                        type="number"
                                        value={form.tax_rate}
                                        onChange={(e) => setForm({ ...form, tax_rate: +e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Default Price (PKR)</label>
                                    <input
                                        type="number"
                                        value={form.default_price}
                                        onChange={(e) => setForm({ ...form, default_price: +e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">FBR Reference</label>
                                    <input
                                        type="text"
                                        value={form.schedule_reference}
                                        onChange={(e) => setForm({ ...form, schedule_reference: e.target.value })}
                                        placeholder="e.g. SCH-III"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-6 py-2 border border-slate-300 text-slate-600 rounded-sm hover:bg-slate-50 uppercase text-xs font-bold transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    disabled={isSubmitting}
                                    type="submit"
                                    className="px-8 py-2 bg-[#1e3a5f] text-white rounded-sm hover:bg-[#2d5280] disabled:opacity-50 flex items-center gap-2 uppercase text-xs font-bold shadow-lg transition-all"
                                >
                                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {editingProduct ? 'Update Product' : 'Save Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
