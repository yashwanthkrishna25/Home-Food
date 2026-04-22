import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { Search, SlidersHorizontal, Star, Clock, Calendar, MapPin } from 'lucide-react';

const Home = () => {
    const { API_URL } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('All');
    const [priceRange, setPriceRange] = useState(500);

    const fetchItems = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_URL}/items`, {
                params: { q: search, type: typeFilter, maxPrice: priceRange }
            });
            setItems(res.data);
        } catch (err) {
            console.error('Failed to fetch items:', err.response?.data?.error || err.message);
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [API_URL, search, typeFilter, priceRange]);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchItems();
    };


    return (
        <div className="space-y-10">
            {/* Hero Section */}
            <div className="relative rounded-3xl overflow-hidden glass p-8 md:p-12 mb-10 overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary-orange/20 to-transparent"></div>
                <div className="relative z-10 max-w-2xl">
                    <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
                        Fresh. Homemade. <br />
                        <span className="bg-gradient-main bg-clip-text text-transparent italic">Delivered to You.</span>
                    </h1>
                    <p className="text-gray-400 text-lg md:text-xl font-medium mb-8">
                        Experience the taste of home with our local tiffin providers. Freshly cooked, healthy meals for your daily needs.
                    </p>
                    
                    <form onSubmit={handleSearch} className="flex gap-4 p-2 bg-dark-bg/50 backdrop-blur-xl border border-white/10 rounded-2xl max-w-lg">
                        <div className="flex-1 flex items-center gap-3 pl-4">
                            <Search className="text-gray-500" size={20} />
                            <input 
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search for food, cuisines..." 
                                className="bg-transparent border-none outline-none w-full text-white"
                            />
                        </div>
                        <button type="submit" className="btn-primary">Search</button>
                    </form>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                <div className="flex gap-4">
                    {['All', 'Veg', 'Non-Veg'].map((type) => (
                        <button 
                            key={type}
                            onClick={() => setTypeFilter(type)}
                            className={`px-6 py-2.5 rounded-xl font-bold transition-all ${typeFilter === type ? 'bg-gradient-main text-white' : 'glass hover:border-white/20 text-gray-400'}`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
                
                <div className="flex items-center gap-6 glass px-6 py-3 rounded-2xl w-full md:w-auto">
                    <div className="flex items-center gap-2 text-gray-400 font-bold">
                        <SlidersHorizontal size={18} />
                        <span>Price: Up to ${priceRange}</span>
                    </div>
                    <input 
                        type="range" min="0" max="500" step="10"
                        value={priceRange}
                        onChange={(e) => setPriceRange(e.target.value)}
                        className="accent-primary-pink cursor-pointer"
                    />
                </div>
            </div>

            {/* Food Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1,2,3,4,5,6].map(i => (
                        <div key={i} className="glass-card animate-pulse h-96"></div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {items.length > 0 ? items.map((item) => (
                        <div key={item.id} className="glass-card flex flex-col group overflow-hidden hover:border-primary-orange/30 transition-all duration-300">
                            <Link to={`/item/${item.id}`} className="block relative h-56 rounded-xl overflow-hidden mb-5">
                                <img 
                                    src={item.image && item.image.startsWith('http') ? item.image : item.image ? `http://localhost:5000${item.image}` : 'https://via.placeholder.com/300x300?text=No+Image'} 
                                    alt={item.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute top-4 left-4 flex gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md border ${item.type === 'Veg' ? 'bg-green-500/20 text-green-400 border-green-500/20' : 'bg-red-500/20 text-red-400 border-red-500/20'}`}>
                                        {item.type}
                                    </span>
                                </div>
                                <div className="absolute top-4 right-4 bg-dark-bg/80 backdrop-blur-md px-3 py-1 rounded-full text-primary-orange flex items-center gap-1 text-sm font-bold border border-white/5">
                                    <Star size={14} fill="currentColor" />
                                    {item.rating || '4.5'}
                                </div>
                            </Link>

                            <div className="flex-1 space-y-3 px-1">
                                <div className="flex justify-between items-start">
                                    <Link to={`/item/${item.id}`}>
                                        <h3 className="text-xl font-bold truncate pr-2 hover:text-primary-orange transition-colors">{item.name}</h3>
                                    </Link>
                                    <span className="text-2xl font-black text-white">${item.price}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-400 font-bold mb-1">
                                    <MapPin size={12} className="text-primary-pink" />
                                    <span>{item.restaurantName}</span>
                                </div>
                                <p className="text-gray-400 text-sm line-clamp-2 leading-relaxed">
                                    {item.description}
                                </p>
                            </div>

                            <div className="mt-6">
                                <Link 
                                    to={`/item/${item.id}`}
                                    className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm font-black"
                                >
                                    Order Now
                                </Link>
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-full py-20 text-center">
                            <p className="text-gray-500 text-xl font-medium">No items found matching your filters.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Home;
