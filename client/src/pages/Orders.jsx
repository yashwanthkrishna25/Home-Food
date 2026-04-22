import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { ShoppingBag, Calendar, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const Orders = () => {
    const { API_URL } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/orders/my`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setOrders(res.data);
        } catch {
            console.error('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    }, [API_URL]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    return (
        <div className="space-y-10">
            <div className="mb-10">
                <h1 className="text-4xl font-black bg-gradient-main bg-clip-text text-transparent italic">Your Orders</h1>
                <p className="text-gray-400 font-medium">Track your meal subscriptions and one-time orders</p>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[1,2,3].map(i => (
                        <div key={i} className="glass-card h-32 animate-pulse"></div>
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="glass p-20 text-center rounded-3xl border-dashed border-white/5">
                    <ShoppingBag size={48} className="mx-auto text-gray-700 mb-4" />
                    <p className="text-gray-500 text-xl font-bold">No orders found.</p>
                    <p className="text-gray-600">Start browsing your favorite tiffins!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {orders.map((order) => (
                        <div key={order.id} className="glass-card flex flex-col md:flex-row md:items-center justify-between gap-6 border-white/5">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-main flex items-center justify-center font-bold text-2xl shadow-lg">
                                    {order.itemName.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-1">{order.itemName}</h3>
                                    <div className="flex items-center gap-4 text-xs text-gray-500 font-bold">
                                        <span className="flex items-center gap-1">
                                            <Calendar size={14} />
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded ${order.type === 'subscription' ? 'bg-primary-purple/10 text-primary-purple' : 'bg-white/5 text-gray-400'}`}>
                                            {order.type} {order.subscriptionType && `(${order.subscriptionType})`}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col md:items-end gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-lg font-black">${order.itemPrice}</span>
                                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${
                                        order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                                        order.status === 'accepted' ? 'bg-blue-500/10 text-blue-500' :
                                        order.status === 'rejected' ? 'bg-red-500/10 text-red-400' :
                                        'bg-green-500/10 text-green-500'
                                    }`}>
                                        {order.status === 'pending' && <Clock size={12} />}
                                        {order.status === 'accepted' && <CheckCircle size={12} />}
                                        {order.status === 'rejected' && <AlertTriangle size={12} />}
                                        {order.status === 'delivered' && <CheckCircle size={12} />}
                                        {order.status}
                                    </div>
                                </div>
                                <p className="text-xs text-gray-600 font-medium">Order ID: {order.id.split('-')[0]}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Orders;
