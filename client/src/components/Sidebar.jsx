import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Kanban, LogOut, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Users, label: 'Leads', path: '/leads' },
        { icon: Kanban, label: 'Pipeline', path: '/pipeline' },
    ];

    if (user?.role === 'Admin') {
        menuItems.push({ icon: Shield, label: 'Users', path: '/users' });
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="sidebar">
            <div style={{ marginBottom: '2.5rem', padding: '0 1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontWeight: 800, color: 'white' }}>C</span>
                    </div>
                    <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem' }}>CRM PRO</h2>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', background: '#1e293b', borderRadius: '0.6rem', border: '1px solid var(--border)' }}>
                    <Shield size={16} color="var(--primary)" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {user?.role ? user.role : 'GUEST'}
                        </span>
                        <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>Current Session</span>
                    </div>
                </div>
            </div>

            <nav style={{ flex: 1 }}>
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-link ${isActive ? 'active' : ''}`}
                            style={{ position: 'relative' }}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="activeNav"
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        background: '#334155',
                                        borderRadius: '0.5rem',
                                        zIndex: -1
                                    }}
                                />
                            )}
                            <Icon size={20} color={isActive ? 'var(--primary)' : 'var(--text-secondary)'} />
                            <span style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: isActive ? 600 : 400 }}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </nav>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                <button
                    onClick={handleLogout}
                    className="nav-link"
                    style={{ background: 'transparent', border: 'none', width: '100%', cursor: 'pointer', marginBottom: 0 }}
                >
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
