import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { Plus, Trash2, Edit3, Camera, Utensils, Tag } from 'lucide-react';

const CookDashboard = () => {
    const { API_URL } = useAuth();
    const [items, setItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newItem, setNewItem] = useState({
        name: '', description: '', price: '', type: 'Veg', image: null
    });
    const [editingItemId, setEditingItemId] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const [itemsRes, ordersRes] = await Promise.all([
                axios.get(`${API_URL}/items`),
                axios.get(`${API_URL}/orders/my`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            // Filter items owned by this cook
            const user = JSON.parse(localStorage.getItem('user'));
            setItems(itemsRes.data.filter(i => i.cookId === user.id));
            setOrders(ordersRes.data);
        } catch {
            console.error('Failed to fetch data');
        }
    }, [API_URL]);

    useEffect(() => {
        const timeout = setTimeout(fetchData, 0);
        return () => clearTimeout(timeout);
    }, [fetchData]);

    const handleEditClick = (item) => {
        setNewItem({
            name: item.name,
            description: item.description,
            price: item.price,
            type: item.type,
            image: null // Let user decide if they want to change image
        });
        setEditingItemId(item.id);
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const formData = new FormData();
        
        formData.append('name', newItem.name);
        formData.append('description', newItem.description);
        formData.append('price', newItem.price);
        formData.append('type', newItem.type);
        if (newItem.image) {
            formData.append('image', newItem.image);
        }

        try {
            if (editingItemId) {
                await axios.patch(`${API_URL}/items/${editingItemId}`, formData, {
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });
            } else {
                await axios.post(`${API_URL}/items`, formData, {
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });
            }
            setShowModal(false);
            setEditingItemId(null);
            setNewItem({ name: '', description: '', price: '', type: 'Veg', image: null });
            fetchData();
        } catch {
            alert(editingItemId ? 'Failed to update item' : 'Failed to add item');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`${API_URL}/items/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchData();
        } catch {
            alert('Failed to delete item');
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

    return (
        <div className="space-y-10">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-4xl font-black bg-gradient-main bg-clip-text text-transparent italic">Cook Dashboard</h1>
                    <p className="text-gray-400 font-medium">Manage your kitchen and incoming orders</p>
                </div>
                <button 
                    onClick={() => {
                        setEditingItemId(null);
                        setNewItem({ name: '', description: '', price: '', type: 'Veg', image: null });
                        setShowModal(true);
                    }}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Item
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Menu Items */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Utensils className="text-primary-pink" size={24} />
                        Your Menu
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {items.map((item) => (
                            <div key={item.id} className="glass-card flex flex-col group border-white/5">
                                <div className="h-48 overflow-hidden rounded-xl mb-4 relative">
                                    <img 
                                        src={item.image ? (item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`) : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80'} 
                                        alt={item.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-all"
                                    />
                                    <div className="absolute top-3 left-3">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${item.type === 'Veg' ? 'bg-green-500/80' : 'bg-red-500/80'}`}>
                                            {item.type}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-lg">{item.name}</h3>
                                        <span className="font-black text-primary-pink">${item.price}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">{item.description}</p>
                                </div>
                                <div className="flex gap-2 border-t border-white/5 pt-4">
                                    <button 
                                        onClick={() => handleEditClick(item)}
                                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm font-bold text-gray-400 transition-all"
                                    >
                                        <Edit3 size={16} /> Edit
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(item.id)}
                                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-red-400/5 hover:bg-red-400/10 text-sm font-bold text-red-400 transition-all"
                                    >
                                        <Trash2 size={16} /> Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Orders Panel */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Tag className="text-primary-purple" size={24} />
                        Recent Orders
                    </h2>
                    <div className="space-y-4">
                        {orders.length === 0 ? (
                            <div className="glass p-10 text-center rounded-2xl text-gray-500">
                                No orders yet
                            </div>
                        ) : [
                            ...orders.filter(o => o.status === 'pending'),
                            ...orders.filter(o => o.status === 'accepted'),
                            ...orders.filter(o => o.status !== 'pending' && o.status !== 'accepted')
                        ].map(order => (
                            <div key={order.id} className="glass p-5 rounded-2xl border-white/5 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-bold">{order.itemName}</p>
                                        <p className="text-xs text-gray-500">From: {order.userName}</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' : order.status === 'accepted' ? 'bg-blue-500/10 text-blue-500' : order.status === 'delivered' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div className="text-xs text-gray-400 bg-white/5 p-2 rounded">
                                    Type: <span className="font-bold capitalized">{order.type}</span> {order.subscriptionType && `(${order.subscriptionType})`}
                                </div>
                                <div className="flex gap-2">
                                    {order.status === 'pending' && (
                                        <>
                                            <button 
                                                onClick={() => handleOrderStatus(order.id, 'accepted')}
                                                className="flex-1 py-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg text-xs font-bold transition-all"
                                            >
                                                Accept
                                            </button>
                                            <button 
                                                onClick={() => handleOrderStatus(order.id, 'rejected')}
                                                className="flex-1 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-bold transition-all"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                    {order.status === 'accepted' && (
                                        <button 
                                            onClick={() => handleOrderStatus(order.id, 'delivered')}
                                            className="flex-1 py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-xs font-bold transition-all"
                                        >
                                            Mark Delivered
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Add/Edit Item Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-lg relative">
                        <h2 className="text-2xl font-black mb-8 bg-gradient-main bg-clip-text text-transparent italic">
                            {editingItemId ? 'Edit Menu Item' : 'Add New Menu Item'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Food Name</label>
                                <input 
                                    required value={newItem.name} 
                                    onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                                    className="input-field" placeholder="e.g. Grandma's Lasagna"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-500">Price ($)</label>
                                    <input 
                                        required type="number" step="0.01" value={newItem.price}
                                        onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                                        className="input-field" placeholder="15.00"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-500">Meal Type</label>
                                    <select 
                                        value={newItem.type}
                                        onChange={(e) => setNewItem({...newItem, type: e.target.value})}
                                        className="input-field appearance-none"
                                    >
                                        <option value="Veg">Veg</option>
                                        <option value="Non-Veg">Non-Veg</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Description</label>
                                <textarea 
                                    required rows="3" value={newItem.description}
                                    onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                                    className="input-field pt-3" placeholder="Tell customers what's in the box..."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Food Image {editingItemId && '(Optional)'}</label>
                                <div className="relative group cursor-pointer">
                                    <input 
                                        type="file" accept="image/*"
                                        onChange={(e) => setNewItem({...newItem, image: e.target.files[0]})}
                                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center gap-3 group-hover:bg-white/5 group-hover:border-white/20 transition-all">
                                        <Camera size={32} className="text-gray-500" />
                                        <span className="text-sm font-bold text-gray-500">
                                            {newItem.image ? newItem.image.name : (editingItemId ? 'Leave blank to keep current' : 'Click to upload photo')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button 
                                    type="button" onClick={() => {
                                        setShowModal(false);
                                        setEditingItemId(null);
                                    }}
                                    className="flex-1 py-3 rounded-lg border border-white/5 hover:bg-white/5 font-bold text-gray-400 transition-all"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary flex-1 py-3">
                                    {editingItemId ? 'Save Changes' : 'Create Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CookDashboard;
