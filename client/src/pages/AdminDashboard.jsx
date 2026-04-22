import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { Users, ChefHat, ShoppingBag, PieChart, CheckCircle, ShieldCheck } from 'lucide-react';

const AdminDashboard = () => {
    const { API_URL } = useAuth();
    const [stats, setStats] = useState({});
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [view, setView] = useState('users'); // 'users' or 'orders'

    const fetchData = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const [statsRes, usersRes, ordersRes] = await Promise.all([
                axios.get(`${API_URL}/admin/stats`, { headers: { 'Authorization': `Bearer ${token}` } }),
                axios.get(`${API_URL}/admin/users`, { headers: { 'Authorization': `Bearer ${token}` } }),
                axios.get(`${API_URL}/orders/my`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            setStats(statsRes.data);
            setUsers(usersRes.data);
            setOrders(ordersRes.data);
        } catch {
            console.error('Failed to fetch admin data');
        }
    }, [API_URL]);

    useEffect(() => {
        const timeout = setTimeout(fetchData, 0);
        return () => clearTimeout(timeout);
    }, [fetchData]);

    const approveCook = async (id) => {
        const token = localStorage.getItem('token');
        try {
            await axios.patch(`${API_URL}/admin/cooks/${id}/approve`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchData();
        } catch {
            alert('Approval failed');
        }
    };

    const handleOrderStatus = async (orderId, status) => {
        const token = localStorage.getItem('token');
        try {
            await axios.patch(`${API_URL}/orders/${orderId}`, { status }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchData();
        } catch {
            alert('Failed to update status');
        }
    };

    const statCards = [
        { name: 'Total Users', value: stats.totalUsers || 0, icon: <Users className="text-blue-400" />, color: 'bg-blue-400/10' },
        { name: 'Total Cooks', value: stats.totalCooks || 0, icon: <ChefHat className="text-orange-400" />, color: 'bg-orange-400/10' },
        { name: 'Total Orders', value: stats.totalOrders || 0, icon: <ShoppingBag className="text-pink-400" />, color: 'bg-pink-400/10' },
        { name: 'Total Items', value: stats.totalItems || 0, icon: <PieChart className="text-purple-400" />, color: 'bg-purple-400/10' },
    ];

    return (
        <div className="space-y-10">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-4xl font-black bg-gradient-main bg-clip-text text-transparent italic flex items-center gap-3">
                        <ShieldCheck size={40} className="text-primary-pink" />
                        Admin Registry
                    </h1>
                    <p className="text-gray-400 font-medium font-bold">Monitor platform health and verify providers</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => (
                    <div key={i} className="glass-card hover:scale-105 transition-all cursor-default">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl ${stat.color}`}>
                                {stat.icon}
                            </div>
                            <span className="text-xs font-black uppercase tracking-tighter text-gray-500">Global</span>
                        </div>
                        <h3 className="text-sm font-bold text-gray-400 mb-1">{stat.name}</h3>
                        <p className="text-3xl font-black text-white">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* View Switcher */}
            <div className="flex gap-4 p-1.5 bg-white/5 rounded-2xl w-fit">
                <button 
                    onClick={() => setView('users')}
                    className={`px-8 py-2.5 rounded-xl text-sm font-black transition-all ${view === 'users' ? 'bg-gradient-main text-white' : 'text-gray-500 hover:text-white'}`}
                >
                    Manage Users
                </button>
                <button 
                    onClick={() => setView('orders')}
                    className={`px-8 py-2.5 rounded-xl text-sm font-black transition-all ${view === 'orders' ? 'bg-gradient-main text-white' : 'text-gray-500 hover:text-white'}`}
                >
                    Manage Orders
                </button>
            </div>

            {/* User List */}
            {view === 'users' && (
                <div className="space-y-6 animate-in fade-in duration-500">
                    <h2 className="text-2xl font-bold">Platform Users & Providers</h2>
                    <div className="glass rounded-3xl overflow-hidden border-white/5">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 border-b border-white/10 text-xs font-black uppercase tracking-widest text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">User</th>
                                        <th className="px-6 py-4">Role</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Join Date</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {users.map(u => (
                                        <tr key={u.id} className="hover:bg-white/2 backdrop-blur-sm transition-all group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center font-bold text-primary-pink">
                                                        {u.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-sm tracking-tight">{u.name}</p>
                                                        <p className="text-xs text-gray-500">{u.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded bg-white/5 text-gray-400`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${u.status === 'approved' ? 'bg-green-500/10 text-green-400' : u.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-blue-500/10 text-blue-400'}`}>
                                                    {u.status || 'Active'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-500">
                                                {new Date(u.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {u.role === 'cook' && u.status === 'pending' ? (
                                                    <button 
                                                        onClick={() => approveCook(u.id)}
                                                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-xl text-xs font-bold transition-all"
                                                    >
                                                        <CheckCircle size={14} />
                                                        Approve Cook
                                                    </button>
                                                ) : (
                                                    <span className="text-xs italic text-gray-600">No action needed</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Order List */}
            {view === 'orders' && (
                <div className="space-y-6 animate-in fade-in duration-500">
                    <h2 className="text-2xl font-bold">Platform Wide Orders</h2>
                    <div className="glass rounded-3xl overflow-hidden border-white/5">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 border-b border-white/10 text-xs font-black uppercase tracking-widest text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">Item</th>
                                        <th className="px-6 py-4">Customer</th>
                                        <th className="px-6 py-4">Restaurant</th>
                                        <th className="px-6 py-4">Payment</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {orders.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-20 text-center text-gray-500 font-bold">
                                                No orders found in the system.
                                            </td>
                                        </tr>
                                    ) : orders.map(order => (
                                        <tr key={order.id} className="hover:bg-white/2 backdrop-blur-sm transition-all group">
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="font-bold text-sm">{order.itemName}</p>
                                                    <p className="text-[10px] text-gray-500 uppercase font-black">{order.type}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-sm tracking-tight">{order.userName}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-medium text-xs text-primary-pink">{order.restaurantName || 'Home Kitchen'}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-xs font-bold text-gray-400">{order.paymentMethod || 'Online'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' : order.status === 'accepted' ? 'bg-blue-500/10 text-blue-500' : order.status === 'delivered' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                    {order.status === 'pending' && (
                                                        <button 
                                                            onClick={() => handleOrderStatus(order.id, 'accepted')}
                                                            className="p-2 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-all"
                                                            title="Accept Order"
                                                        >
                                                            <CheckCircle size={14} />
                                                        </button>
                                                    )}
                                                    {(order.status === 'accepted' || order.status === 'pending') && (
                                                        <button 
                                                            onClick={() => handleOrderStatus(order.id, 'delivered')}
                                                            className="p-2 hover:bg-green-500/20 text-green-400 rounded-lg transition-all"
                                                            title="Mark Delivered"
                                                        >
                                                            <ShoppingBag size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
