import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserPlus, Mail, Lock, User, MapPin, ChefHat, Info, AlertCircle } from 'lucide-react';

const Register = () => {
    const [role, setRole] = useState('user');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        cuisine: '',
        location: '',
        description: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register({ ...formData, role });
            alert(role === 'cook' ? 'Cook registration successful! Please wait for admin approval.' : 'Registration successful! Please login.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg flex items-center justify-center p-4 relative overflow-hidden py-12">
            {/* Background blobs */}
            <div className="absolute top-1/4 -left-20 w-80 h-80 bg-primary-orange/10 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-primary-purple/10 rounded-full blur-[100px]"></div>

            <div className="w-full max-w-2xl glass-card z-10">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-black mb-3 bg-gradient-main bg-clip-text text-transparent">Join HomeFeast</h1>
                    <p className="text-gray-400 font-medium text-lg">Choose your journey and start today</p>
                </div>

                {/* Role Selector */}
                <div className="flex gap-4 mb-10">
                    <button 
                        onClick={() => setRole('user')}
                        className={`flex-1 p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${role === 'user' ? 'border-primary-pink bg-primary-pink/10' : 'border-white/5 bg-white/5 hover:border-white/20'}`}
                    >
                        <User size={32} className={role === 'user' ? 'text-primary-pink' : 'text-gray-500'} />
                        <span className="font-bold">Customer</span>
                    </button>
                    <button 
                        onClick={() => setRole('cook')}
                        className={`flex-1 p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${role === 'cook' ? 'border-primary-orange bg-primary-orange/10' : 'border-white/5 bg-white/5 hover:border-white/20'}`}
                    >
                        <ChefHat size={32} className={role === 'cook' ? 'text-primary-orange' : 'text-gray-500'} />
                        <span className="font-bold">Cook / Provider</span>
                    </button>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-400/10 border border-red-400/20 rounded-xl flex items-center gap-3 text-red-400">
                        <AlertCircle size={20} />
                        <span className="text-sm font-medium">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 col-span-2 md:col-span-1">
                        <label className="text-sm font-semibold text-gray-400 ml-1">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                            <input 
                                name="name"
                                required 
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="John Doe"
                                className="input-field pl-12"
                            />
                        </div>
                    </div>

                    <div className="space-y-2 col-span-2 md:col-span-1">
                        <label className="text-sm font-semibold text-gray-400 ml-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                            <input 
                                name="email"
                                type="email" 
                                required 
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="john@example.com"
                                className="input-field pl-12"
                            />
                        </div>
                    </div>

                    <div className="space-y-2 col-span-2">
                        <label className="text-sm font-semibold text-gray-400 ml-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                            <input 
                                name="password"
                                type="password" 
                                required 
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Minimum 6 characters"
                                className="input-field pl-12"
                            />
                        </div>
                    </div>

                    {role === 'cook' && (
                        <>
                            <div className="space-y-2 col-span-2 md:col-span-1">
                                <label className="text-sm font-semibold text-gray-400 ml-1">Specialty Cuisine</label>
                                <div className="relative">
                                    <ChefHat className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                    <input 
                                        name="cuisine"
                                        required 
                                        value={formData.cuisine}
                                        onChange={handleChange}
                                        placeholder="Indian, Chinese, etc."
                                        className="input-field pl-12"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 col-span-2 md:col-span-1">
                                <label className="text-sm font-semibold text-gray-400 ml-1">Location</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                    <input 
                                        name="location"
                                        required 
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="City / Area"
                                        className="input-field pl-12"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 col-span-2">
                                <label className="text-sm font-semibold text-gray-400 ml-1">Tell us about your service</label>
                                <div className="relative">
                                    <Info className="absolute left-4 top-4 text-gray-500" size={20} />
                                    <textarea 
                                        name="description"
                                        required 
                                        rows="3"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="What make your food special?"
                                        className="input-field pl-12 pt-3"
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <div className="col-span-2 mt-4">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="btn-primary w-full py-4 flex items-center justify-center gap-2 text-lg"
                        >
                            {loading ? 'Creating Account...' : (
                                <>
                                    <UserPlus size={22} />
                                    Create My Account
                                </>
                            )}
                        </button>
                    </div>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-gray-400 font-medium">
                        Already have an account? {' '}
                        <Link to="/login" className="text-primary-pink hover:text-primary-orange font-bold transition-colors">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
