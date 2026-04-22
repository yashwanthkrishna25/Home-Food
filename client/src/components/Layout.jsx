import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  Home, 
  Utensils, 
  ShoppingBag, 
  Users, 
  LogOut, 
  ChefHat, 
  LayoutDashboard,
  Menu,
  X
} from 'lucide-react';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Browse', path: '/', icon: <Home size={20} />, roles: ['user', 'cook', 'admin'] },
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} />, roles: ['user', 'cook', 'admin'] },
        { name: 'My Orders', path: '/orders', icon: <ShoppingBag size={20} />, roles: ['user', 'cook', 'admin'] },
    ];

    if (user?.role === 'admin') {
        navItems.push({ name: 'User Management', path: '/admin/users', icon: <Users size={20} />, roles: ['admin'] });
    }

    if (user?.role === 'cook') {
        navItems.push({ name: 'My Menu', path: '/cook/menu', icon: <Utensils size={20} />, roles: ['cook'] });
    }

    return (
        <div className="flex min-h-screen">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-dark-card border-r border-white/10 transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
                <div className="flex flex-col h-full p-6">
                    <div className="flex items-center gap-2 mb-10">
                        <div className="w-10 h-10 rounded-xl bg-gradient-main flex items-center justify-center font-bold text-xl">
                            H
                        </div>
                        <span className="text-xl font-bold tracking-tight">HomeFeast</span>
                    </div>

                    <nav className="flex-1 space-y-2">
                        {navItems.filter(item => item.roles.includes(user?.role || 'user')).map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsSidebarOpen(false)}
                                className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-gradient-main text-white' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}
                            >
                                {item.icon}
                                <span className="font-medium">{item.name}</span>
                            </NavLink>
                        ))}
                    </nav>

                    <div className="mt-auto pt-6 border-t border-white/10">
                        <div className="flex items-center gap-3 mb-6 px-4">
                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-primary-pink font-bold">
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-sm font-semibold truncate">{user?.name || 'Guest'}</p>
                                <p className="text-xs text-gray-500 capitalize">{user?.role || 'User'}</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-3 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                        >
                            <LogOut size={20} />
                            <span className="font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 relative">
                {/* Mobile Header */}
                <header className="md:hidden flex items-center justify-between p-4 border-b border-white/10 bg-dark-bg/80 backdrop-blur-md sticky top-0 z-40">
                    <div className="flex items-center gap-2">
                         <div className="w-8 h-8 rounded-lg bg-gradient-main flex items-center justify-center font-bold">
                            H
                        </div>
                        <span className="font-bold tracking-tight">HomeFeast</span>
                    </div>
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-gray-400">
                        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </header>

                <div className="p-4 md:p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
