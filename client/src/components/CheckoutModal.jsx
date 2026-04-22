import React, { useState } from 'react';
import { X, CreditCard, Banknote, House, CheckCircle2 } from 'lucide-react';

const CheckoutModal = ({ isOpen, onClose, item, onConfirm }) => {
    const [paymentMethod, setPaymentMethod] = useState('Online');
    const [address, setAddress] = useState('');
    const [step, setStep] = useState('details'); // details, success

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!address) return alert('Please enter your delivery address');
        
        await onConfirm({ paymentMethod, address });
        setStep('success');
    };

    if (step === 'success') {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <div className="glass-card w-full max-w-md p-8 text-center space-y-6 animate-in zoom-in-95 duration-300">
                    <div className="flex justify-center">
                        <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center animate-bounce">
                            <CheckCircle2 size={48} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-black">Order Placed!</h2>
                    <p className="text-gray-400">Your delicious meal from <span className="text-white font-bold">{item.restaurantName}</span> is being prepared.</p>
                    <button 
                        onClick={onClose}
                        className="btn-primary w-full py-3"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="glass-card w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                <div className="flex justify-between items-center p-6 border-b border-white/10">
                    <h2 className="text-2xl font-black">Checkout</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Item Summary */}
                    <div className="flex gap-4 p-4 bg-white/5 rounded-2xl">
                        <img src={item.image && item.image.startsWith('http') ? item.image : item.image ? `http://localhost:5000${item.image}` : 'https://via.placeholder.com/80x80?text=No+Image'} alt={item.name} className="w-20 h-20 object-cover rounded-xl" />
                        <div>
                            <h3 className="font-bold text-lg">{item.name}</h3>
                            <p className="text-sm text-gray-400">{item.restaurantName}</p>
                            <p className="text-primary-orange font-black mt-1">${item.price}</p>
                        </div>
                    </div>

                    {/* Address */}
                    <div className="space-y-3">
                        <label className="flex items-center gap-2 text-sm font-bold text-gray-400">
                            <House size={16} />
                            Delivery Address
                        </label>
                        <textarea 
                            required
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Enter your full address..."
                            className="w-full bg-dark-bg/50 border border-white/10 rounded-xl p-4 text-white focus:border-primary-orange outline-none transition-colors min-h-[100px]"
                        />
                    </div>

                    {/* Payment Method */}
                    <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-400">Payment Method</label>
                        <div className="grid grid-cols-2 gap-4">
                            <button 
                                type="button"
                                onClick={() => setPaymentMethod('Online')}
                                className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all ${paymentMethod === 'Online' ? 'border-primary-orange bg-primary-orange/10 text-primary-orange' : 'border-white/10 glass hover:border-white/20 text-gray-400'}`}
                            >
                                <CreditCard size={24} />
                                <span className="font-bold">Online Payment</span>
                            </button>
                            <button 
                                type="button"
                                onClick={() => setPaymentMethod('COD')}
                                className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all ${paymentMethod === 'COD' ? 'border-primary-orange bg-primary-orange/10 text-primary-orange' : 'border-white/10 glass hover:border-white/20 text-gray-400'}`}
                            >
                                <Banknote size={24} />
                                <span className="font-bold">Cash on Delivery</span>
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn-primary w-full py-4 text-lg font-black mt-4">
                        Pay ${item.price}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CheckoutModal;
