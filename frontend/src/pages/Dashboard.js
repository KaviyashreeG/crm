import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DollarSign, Users, Target, Activity, ArrowUpRight } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const socket = useSocket();

    const fetchStats = async () => {
        try {
            const res = await analyticsAPI.getStats();
            setStats(res.data);
        } catch (err) {
            console.error('Error fetching stats:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    useEffect(() => {
        if (socket) {
            socket.on('lead_created', fetchStats);
            socket.on('lead_updated', fetchStats);

            return () => {
                socket.off('lead_created', fetchStats);
                socket.off('lead_updated', fetchStats);
            };
        }
    }, [socket]);

    if (loading) return <div>Loading dashboard...</div>;

    const totalRevenue = stats?.revenueByStatus.reduce((acc, curr) => acc + curr.totalValue, 0) || 0;

    // Calculate metrics dynamically
    const getStatusCount = (status) => stats?.leadsByStatus.find(s => s._id === status)?.count || 0;
    const totalLeads = stats?.totalLeads || 0;
    const convertedCount = getStatusCount('Converted');
    const conversionRate = totalLeads > 0 ? ((convertedCount / totalLeads) * 100).toFixed(1) : 0;
    const activeDeals = totalLeads - convertedCount - getStatusCount('Lost');

    // Simple trend calculation based on monthly sales data
    const calculateTrend = (dataKey) => {
        if (!stats?.monthlySales || stats.monthlySales.length < 2) return "0.0%";
        const sales = stats.monthlySales;
        const current = sales[sales.length - 1][dataKey] || 0;
        const previous = sales[sales.length - 2][dataKey] || 0;
        if (previous === 0) return current > 0 ? "+100%" : "0.0%";
        const change = ((current - previous) / previous) * 100;
        return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
    };

    const leadTrend = calculateTrend('count');
    const revenueTrend = calculateTrend('totalRevenue');

    const cards = [
        { label: 'Total Leads', value: totalLeads, icon: Users, color: '#6366f1', trend: leadTrend },
        { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: '#22c55e', trend: revenueTrend },
        { label: 'Conversion Rate', value: `${conversionRate}%`, icon: Target, color: '#f59e0b', trend: '0.0%' }, // Trend for rate is complex with current data
        { label: 'Active Deals', value: activeDeals, icon: Activity, color: '#ef4444', trend: '0.0%' },
    ];

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div variants={container} initial="hidden" animate="show">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Dashboard Overview</h1>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Updated: {new Date().toLocaleDateString()}
                </div>
            </div>

            <div className="grid">
                {cards.map((card, i) => (
                    <motion.div
                        key={i}
                        variants={item}
                        whileHover={{ scale: 1.02 }}
                        className="card"
                        style={{ display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative' }}
                    >
                        <div style={{ padding: '0.75rem', background: `${card.color}22`, borderRadius: '0.5rem' }}>
                            <card.icon color={card.color} size={24} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{card.label}</p>
                            <h3 style={{ fontSize: '1.5rem', margin: '0.25rem 0' }}>{card.value}</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: card.trend.startsWith('+') ? 'var(--success)' : 'var(--danger)' }}>
                                <ArrowUpRight size={12} />
                                <span>{card.trend} vs last month</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                <motion.div variants={item} className="card">
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                        Monthly Sales Distribution
                        <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-secondary)' }}>Revenue (USD)</span>
                    </h3>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats?.monthlySales}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis dataKey="_id" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <Tooltip
                                    cursor={{ fill: '#ffffff11' }}
                                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                                    itemStyle={{ color: '#f8fafc' }}
                                />
                                <Bar dataKey="totalRevenue" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40}>
                                    {stats?.monthlySales.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === stats.monthlySales.length - 1 ? '#818cf8' : '#6366f1'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                <motion.div variants={item} className="card">
                    <h3 style={{ marginBottom: '1.5rem' }}>Pipeline Breakdown</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {stats?.leadsByStatus.map((item, i) => {
                            const percentage = (item.count / (stats.totalLeads || 1)) * 100;
                            return (
                                <div key={i}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{item._id}</span>
                                        <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{item.count}</span>
                                    </div>
                                    <div style={{ height: '6px', background: '#334155', borderRadius: '3px', overflow: 'hidden' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${percentage}%` }}
                                            transition={{ duration: 1, delay: 0.5 }}
                                            style={{
                                                height: '100%',
                                                background: ['#6366f1', '#f59e0b', '#22c55e', '#10b981'][i % 4] || 'var(--primary)',
                                                borderRadius: '3px'
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default Dashboard;
