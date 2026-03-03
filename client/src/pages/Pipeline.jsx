import React, { useEffect, useState } from 'react';
import { leadAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSocket } from '../context/SocketContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, TrendingUp, ChevronRight } from 'lucide-react';

const Pipeline = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const { addToast } = useToast();
    const socket = useSocket();

    const stages = ['New', 'Contacted', 'Qualified', 'Converted'];

    useEffect(() => {
        fetchLeads();
    }, []);

    useEffect(() => {
        if (socket) {
            socket.on('lead_created', () => {
                fetchLeads();
                addToast('New lead added to pipeline!', 'success');
            });
            socket.on('lead_updated', (updatedLead) => {
                fetchLeads();
                addToast(`Lead "${updatedLead.name}" was updated`, 'info');
            });

            return () => {
                socket.off('lead_created');
                socket.off('lead_updated');
            };
        }
    }, [socket]);

    const fetchLeads = async () => {
        try {
            const res = await leadAPI.getLeads();
            setLeads(res.data);
        } catch (err) {
            addToast('Failed to load pipeline', 'error');
        } finally {
            setLoading(false);
        }
    };

    const moveLead = async (id, newStatus) => {
        try {
            await leadAPI.updateStatus(id, newStatus);
            addToast(`Deal moved to ${newStatus}`, 'success');
            fetchLeads();
        } catch (err) {
            addToast(err.response?.data?.message || 'Update failed', 'error');
        }
    };

    if (loading) return (
        <div style={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Loader2 className="animate-spin" size={32} color="var(--primary)" />
        </div>
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <motion.h1 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    Sales Pipeline
                </motion.h1>
                <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    <TrendingUp size={18} />
                    <span>Active Pipeline Value: <strong style={{ color: 'var(--text-primary)' }}>${leads.reduce((a, b) => a + (b.status !== 'Lost' ? b.value : 0), 0).toLocaleString()}</strong></span>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', alignItems: 'flex-start' }}>
                {stages.map((stage, idx) => (
                    <motion.div
                        key={stage}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="card"
                        style={{ padding: '1rem', background: '#0f172a', minHeight: '75vh', borderTop: `2px solid ${['#6366f1', '#f59e0b', '#22c55e', '#10b981'][idx]}` }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stage}</h3>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', background: '#1e293b', padding: '0.1rem 0.5rem', borderRadius: '4px' }}>
                                {leads.filter(l => l.status === stage).length}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <AnimatePresence>
                                {leads.filter(l => l.status === stage).map((lead) => (
                                    <motion.div
                                        layout
                                        key={lead._id}
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.9, opacity: 0 }}
                                        whileHover={{ scale: 1.02 }}
                                        className="card"
                                        style={{ padding: '1rem', cursor: 'grab', background: 'var(--bg-card)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.2)' }}
                                    >
                                        <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{lead.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{lead.company || 'Private'}</div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1rem' }}>${lead.value.toLocaleString()}</span>
                                            <ChevronRight size={14} color="var(--text-secondary)" />
                                        </div>

                                        {(user?.role === 'Admin' || user?.role === 'Sales Manager') && (
                                            <select
                                                onChange={(e) => moveLead(lead._id, e.target.value)}
                                                style={{
                                                    marginTop: '0.75rem',
                                                    width: '100%',
                                                    fontSize: '0.7rem',
                                                    background: '#0f172a',
                                                    border: '1px solid var(--border)',
                                                    color: 'var(--text-secondary)',
                                                    padding: '0.25rem',
                                                    borderRadius: '4px'
                                                }}
                                                value={stage}
                                            >
                                                {stages.map(s => <option key={s} value={s}>{s}</option>)}
                                                <option value="Lost">Lost</option>
                                            </select>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Pipeline;
