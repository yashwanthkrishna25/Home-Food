import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { Star, Clock, MapPin, ChevronLeft, ArrowRight, Share2, Heart, ShieldCheck } from 'lucide-react';
import CheckoutModal from '../components/CheckoutModal';

const FoodDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { API_URL } = useAuth();
    const [item, setItem] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [itemRes, relatedRes] = await Promise.all([
                axios.get(`${API_URL}/items/${id}`),
                axios.get(`${API_URL}/items/${id}/related`)
            ]);
            setItem(itemRes.data);
            setRelated(relatedRes.data);
        } catch (err) {
            console.error('Failed to fetch item details', err);
            navigate('/');
        } finally {
            setLoading(false);
        }
    }, [id, API_URL, navigate]);

    useEffect(() => {
        fetchData();
        window.scrollTo(0, 0);
    }, [fetchData]);

    const handleConfirmOrder = async ({ paymentMethod, address }) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/orders`, { 
                itemId: item.id, 
                type: 'one-time',
                paymentMethod,
                address
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
        } catch (err) {
            alert(err.response?.data?.error || 'Order failed');
            throw err;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-primary-orange border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!item) return null;

    return (
        <div className="space-y-12 pb-20 animate-in fade-in duration-500">
            {/* Header / Back */}
            <div className="flex items-center justify-between">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white font-bold transition-colors"
                >
                    <ChevronLeft size={20} />
                    Back to Browse
                </button>
                <div className="flex gap-4">
                    <button className="p-3 glass rounded-full hover:border-white/20 transition-all text-gray-400 hover:text-white">
                        <Share2 size={20} />
                    </button>
                    <button className="p-3 glass rounded-full hover:border-white/20 transition-all text-gray-400 hover:text-pink-500">
                        <Heart size={20} />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Image Section */}
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-main rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                    <div className="relative aspect-square rounded-3xl overflow-hidden glass">
                        <img 
                            src={item.image && item.image.startsWith('http') ? item.image : item.image ? `http://localhost:5000${item.image}` : 'https://via.placeholder.com/500x500?text=No+Image'} 
                            alt={item.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-6 left-6 flex gap-3">
                            <span className={`px-4 py-2 rounded-xl text-sm font-black backdrop-blur-md border ${item.type === 'Veg' ? 'bg-green-500/20 text-green-400 border-green-500/20' : 'bg-red-500/20 text-red-400 border-red-500/20'}`}>
                                {item.type}
                            </span>
                            <span className="px-4 py-2 rounded-xl text-sm font-black backdrop-blur-md border bg-blue-500/20 text-blue-400 border-blue-500/20">
                                {item.category}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Details Section */}
                <div className="flex flex-col justify-center space-y-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-primary-orange font-black tracking-widest uppercase text-sm">
                            <MapPin size={16} />
                            Available in your area
                        </div>
                        <h1 className="text-5xl md:text-6xl font-black leading-tight">
                            {item.name}
                        </h1>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2 bg-dark-bg/50 px-4 py-2 rounded-xl border border-white/5">
                                <Star className="text-primary-orange" size={20} fill="currentColor" />
                                <span className="text-xl font-bold">{item.rating}</span>
                                <span className="text-gray-500 text-sm">({item.numReviews} Reviews)</span>
                            </div>
                            <div className="text-4xl font-black text-white">
                                ${item.price}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="p-6 glass rounded-2xl border-white/5">
                            <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                                <ShieldCheck className="text-green-500" size={20} />
                                From {item.restaurantName}
                            </h3>
                            <p className="text-gray-400 leading-relaxed">
                                {item.description}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="glass p-4 rounded-2xl flex items-center gap-4">
                                <div className="w-12 h-12 bg-primary-orange/20 rounded-xl flex items-center justify-center text-primary-orange">
                                    <Clock size={24} />
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Prep Time</span>
                                    <span className="font-bold">25-30 Mins</span>
                                </div>
                            </div>
                            <div className="glass p-4 rounded-2xl flex items-center gap-4">
                                <div className="w-12 h-12 bg-primary-pink/20 rounded-xl flex items-center justify-center text-primary-pink">
                                    <Clock size={24} />
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Serving</span>
                                    <span className="font-bold">1-2 People</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <button 
                            onClick={() => setIsCheckoutOpen(true)}
                            className="btn-primary flex-1 py-4 text-lg flex items-center justify-center gap-3"
                        >
                            <span className="font-black">Buy Now</span>
                            <ArrowRight size={20} />
                        </button>
                        <button className="flex-1 glass py-4 text-lg font-bold border-white/5 hover:border-white/20 transition-all">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>

            {/* Related Items Section */}
            {related.length > 0 && (
                <div className="space-y-8 pt-12 border-t border-white/5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-black">Related Foods</h2>
                        <Link to="/" className="text-primary-orange font-bold flex items-center gap-2 hover:gap-3 transition-all">
                            View More <ArrowRight size={18} />
                        </Link>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {related.map(rel => (
                            <Link key={rel.id} to={`/item/${rel.id}`} className="glass-card group flex flex-col p-4">
                                <div className="h-40 rounded-xl overflow-hidden mb-4 relative">
                                    <img 
                                        src={rel.image && rel.image.startsWith('http') ? rel.image : rel.image ? `http://localhost:5000${rel.image}` : 'https://via.placeholder.com/400x160?text=No+Image'} 
                                        alt={rel.name}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <div className="absolute top-2 right-2 bg-dark-bg/80 backdrop-blur-md px-2 py-0.5 rounded-lg text-primary-orange flex items-center gap-1 text-xs font-bold">
                                        <Star size={10} fill="currentColor" />
                                        {rel.rating}
                                    </div>
                                </div>
                                <div className="flex-1 space-y-1">
                                    <h4 className="font-bold truncate group-hover:text-primary-orange transition-colors">{rel.name}</h4>
                                    <p className="text-xs text-gray-500 font-bold">{rel.restaurantName}</p>
                                    <div className="flex justify-between items-center pt-2">
                                        <span className="font-black text-white">${rel.price}</span>
                                        <span className="text-[10px] uppercase font-black text-gray-500 tracking-tighter">{rel.type}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <CheckoutModal 
                isOpen={isCheckoutOpen} 
                onClose={() => setIsCheckoutOpen(false)} 
                item={item}
                onConfirm={handleConfirmOrder}
            />
        </div>
    );
};

export default FoodDetail;
