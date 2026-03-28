import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSave, FiX, FiMapPin, FiStar } from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const Destinations = () => {
    const [destinations, setDestinations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingDestination, setEditingDestination] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        isPopular: false
    });

    useEffect(() => {
        fetchDestinations();
    }, []);

    const fetchDestinations = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/destinations');
            setDestinations(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch destinations');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (destination = null) => {
        if (destination) {
            setEditingDestination(destination);
            setFormData({
                name: destination.name,
                description: destination.description || '',
                isPopular: destination.isPopular || false
            });
        } else {
            setEditingDestination(null);
            setFormData({ name: '', description: '', isPopular: false });
        }
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingDestination) {
                await api.put(`/admin/destinations/${editingDestination._id}`, formData);
                toast.success('Destination updated successfully');
            } else {
                await api.post('/admin/destinations', formData);
                toast.success('Destination created successfully');
            }
            setModalOpen(false);
            fetchDestinations();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Something went wrong');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this destination?')) {
            try {
                await api.delete(`/admin/destinations/${id}`);
                toast.success('Destination deleted successfully');
                fetchDestinations();
            } catch (error) {
                toast.error('Failed to delete destination');
            }
        }
    };

    return (
        <div className="space-y-6 text-sm">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Tour Destinations</h1>
                    <p className="text-slate-500 text-sm">Manage locations like Skardu, Hunza, Swat, etc.</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20"
                >
                    <FiPlus size={14} /> Add Destination
                </button>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center p-12">
                        <div className="spinner h-8 w-8" />
                    </div>
                ) : destinations.length === 0 ? (
                    <div className="p-12 text-center text-slate-500">No destinations found. Add one to get started.</div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="text-left py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Name</th>
                                <th className="text-left py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                <th className="text-left py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
                                <th className="text-right py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {destinations.map((dest) => (
                                <tr key={dest._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 font-bold text-slate-900 flex items-center gap-2">
                                        <FiMapPin className="text-emerald-500" /> {dest.name}
                                    </td>
                                    <td className="py-4 px-6">
                                        {dest.isPopular && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-600 font-bold text-[9px] uppercase tracking-tighter border border-yellow-100">
                                                <FiStar size={10} /> Popular Area
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-4 px-6 text-slate-500 truncate max-w-xs">{dest.description || '-'}</td>
                                    <td className="py-4 px-6 text-right space-x-2">
                                        <button
                                            onClick={() => handleOpenModal(dest)}
                                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                        >
                                            <FiEdit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(dest._id)}
                                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                        >
                                            <FiTrash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )
                }
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                            <h3 className="text-lg font-black text-slate-900 tracking-tight">
                                {editingDestination ? 'Edit Destination' : 'Create Destination'}
                            </h3>
                            <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-900 transition-colors">
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Destination Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 transition-all text-xs"
                                    placeholder="e.g. Skardu Valley"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 transition-all text-xs"
                                    placeholder="Tell us about this place..."
                                />
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="isPopular"
                                    checked={formData.isPopular}
                                    onChange={(e) => setFormData({ ...formData, isPopular: e.target.checked })}
                                    className="rounded text-emerald-500 focus:ring-emerald-500"
                                />
                                <label htmlFor="isPopular" className="text-xs font-bold text-slate-600">Mark as popular destination</label>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="flex-1 px-6 py-3 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/25"
                                >
                                    <FiSave size={14} /> {editingDestination ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Destinations;
