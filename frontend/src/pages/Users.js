import React, { useEffect, useState } from 'react';
import { authAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { UserPlus, Trash2, Edit2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '../components/Modal';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'Executive',
        manager: ''
    });
    const { addToast } = useToast();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await authAPI.getUsers();
            setUsers(res.data);
        } catch (err) {
            addToast('Failed to fetch users', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (user) => {
        setSelectedUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            role: user.role,
            manager: user.manager?._id || ''
        });
        setIsEditModalOpen(true);
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        try {
            await authAPI.updateUser(selectedUser._id, formData);
            addToast('User updated successfully', 'success');
            setIsEditModalOpen(false);
            fetchUsers();
        } catch (err) {
            addToast('Failed to update user', 'error');
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await authAPI.deleteUser(id);
            addToast('User deleted successfully', 'success');
            fetchUsers();
        } catch (err) {
            addToast('Failed to delete user', 'error');
        }
    };

    const roles = ['Admin', 'Sales Manager', 'Executive'];
    const managers = users.filter(u => u.role === 'Sales Manager');

    return (
        <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    User Management
                </motion.h1>
            </div>

            <div className="card" style={{ padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', background: '#1e293b' }}>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>User</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Role</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Reporting To</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ fontWeight: 600 }}>{user.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{user.email}</div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.2rem 0.6rem',
                                        borderRadius: '0.4rem',
                                        fontSize: '0.75rem',
                                        background: user.role === 'Admin' ? '#ef444422' : '#6366f122',
                                        color: user.role === 'Admin' ? '#ef4444' : '#6366f1'
                                    }}>
                                        {user.role}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    {user.manager ? user.manager.name : <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>None</span>}
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <button
                                        onClick={() => handleEditClick(user)}
                                        style={{ background: 'transparent', padding: '0.5rem', marginRight: '0.5rem', width: 'auto' }}
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteUser(user._id)}
                                        style={{ background: 'transparent', padding: '0.5rem', color: 'var(--danger)', width: 'auto' }}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit User">
                <form onSubmit={handleUpdateUser}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label>Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                        <label>Email</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                        <label>Role</label>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            className="select-custom"
                        >
                            {roles.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>
                    {formData.role === 'Executive' && (
                        <div style={{ marginBottom: '1rem' }}>
                            <label>Assign to Manager</label>
                            <select
                                value={formData.manager}
                                onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                                className="select-custom"
                            >
                                <option value="">None</option>
                                {managers.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                            </select>
                        </div>
                    )}
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                        <button type="button" onClick={() => setIsEditModalOpen(false)} style={{ background: 'transparent', border: '1px solid var(--border)' }}>Cancel</button>
                        <button type="submit">Update User</button>
                    </div>
                </form>
            </Modal>

            <style>{`
                .select-custom {
                    width: 100%;
                    padding: 0.75rem;
                    background: #0f172a;
                    border: 1px solid var(--border);
                    border-radius: 0.5rem;
                    color: white;
                }
            `}</style>
        </div>
    );
};

export default Users;
