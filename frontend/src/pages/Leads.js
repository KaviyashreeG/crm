import React, { useEffect, useState } from 'react';
import { leadAPI } from '../services/api';
import { Plus, Search, MoreVertical, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

const Leads = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const { addToast } = useToast();
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        company: '',
        value: 0,
        status: 'New'
    });

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            const res = await leadAPI.getLeads();
            setLeads(res.data);
        } catch (err) {
            addToast('Failed to fetch leads', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateLead = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await leadAPI.createLead(formData);
            addToast('Lead created successfully!', 'success');
            setIsModalOpen(false);
            setFormData({ name: '', email: '', company: '', value: 0, status: 'New' });
            fetchLeads();
        } catch (err) {
            addToast(err.response?.data?.message || 'Failed to create lead', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const statusColors = {
        New: '#6366f1',
        Contacted: '#f59e0b',
        Qualified: '#22c55e',
        Converted: '#10b981',
        Lost: '#ef4444'
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    Lead Management
                </motion.h1>
                {user?.role !== 'Guest' && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        style={{
                            width: 'auto',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            background: 'var(--primary)',
                            color: 'white',
                            fontWeight: 600
                        }}
                    >
                        <Plus size={18} /> Add New Lead
                    </button>
                )}
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center' }}>
                        <Loader2 className="animate-spin" color="var(--primary)" />
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)', background: '#1e293b' }}>
                                <th style={{ padding: '1rem' }}>Name</th>
                                <th style={{ padding: '1rem' }}>Company</th>
                                <th style={{ padding: '1rem' }}>Status</th>
                                <th style={{ padding: '1rem' }}>Value</th>
                                <th style={{ padding: '1rem' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence>
                                {leads.map((lead, index) => (
                                    <motion.tr
                                        key={lead._id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        style={{ borderBottom: '1px solid var(--border)' }}
                                    >
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 600 }}>{lead.name}</div>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{lead.email}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>{lead.company}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '1rem',
                                                fontSize: '0.75rem',
                                                background: `${statusColors[lead.status]}22`,
                                                color: statusColors[lead.status],
                                                border: `1px solid ${statusColors[lead.status]}44`
                                            }}>
                                                {lead.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', fontWeight: 600 }}>${lead.value.toLocaleString()}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <button style={{ background: 'transparent', padding: '0.25rem', width: 'auto' }}>
                                                <MoreVertical size={16} color="var(--text-secondary)" />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                            {leads.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No leads found. Start by adding one!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Add New Lead"
            >
                <form onSubmit={handleCreateLead}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Full Name</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. John Doe"
                        />
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Email Address</label>
                        <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="john@company.com"
                        />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Company</label>
                            <input
                                type="text"
                                value={formData.company}
                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                placeholder="Acme Inc"
                            />
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Estimated Value</label>
                            <input
                                type="number"
                                value={formData.value}
                                onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                            />
                        </div>
                    </div>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Initial Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: '#0f172a',
                                border: '1px solid var(--border)',
                                borderRadius: '0.5rem',
                                color: 'white'
                            }}
                        >
                            {Object.keys(statusColors).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            style={{ background: 'transparent', border: '1px solid var(--border)' }}
                        >
                            Cancel
                        </button>
                        <button type="submit" disabled={submitting}>
                            {submitting ? 'Creating...' : 'Create Lead'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Leads;
