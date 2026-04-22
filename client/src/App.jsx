import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';

// Pages (We will create these next)
const Browse = React.lazy(() => import('./pages/Home'));
const FoodDetail = React.lazy(() => import('./pages/FoodDetail'));
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));
const CookDashboard = React.lazy(() => import('./pages/CookDashboard'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const UserDashboard = React.lazy(() => import('./pages/Home')); // Combined for now
const Orders = React.lazy(() => import('./pages/Orders'));

const PrivateRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();
    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-12 h-12 border-4 border-primary-orange border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
    if (!user) return <Navigate to="/login" />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
    return <Layout>{children}</Layout>;
};

const App = () => {
    return (
        <AuthProvider>
            <Router>
                <React.Suspense fallback={
                    <div className="flex items-center justify-center min-h-screen bg-dark-bg">
                        <div className="w-12 h-12 border-4 border-primary-orange border-t-transparent rounded-full animate-spin"></div>
                    </div>
                }>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        
                        <Route path="/" element={
                            <PrivateRoute roles={['user', 'cook', 'admin']}>
                                <Browse />
                            </PrivateRoute>
                        } />

                        <Route path="/item/:id" element={
                            <PrivateRoute roles={['user', 'cook', 'admin']}>
                                <FoodDetail />
                            </PrivateRoute>
                        } />

                        <Route path="/orders" element={
                            <PrivateRoute roles={['user', 'cook', 'admin']}>
                                <Orders />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard" element={
                            <PrivateRoute roles={['user', 'cook', 'admin']}>
                                <Browse /> {/* Standard users see browse for now */}
                            </PrivateRoute>
                        } />

                        <Route path="/cook/menu" element={
                            <PrivateRoute roles={['cook']}>
                                <CookDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/users" element={
                            <PrivateRoute roles={['admin']}>
                                <AdminDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </React.Suspense>
            </Router>
        </AuthProvider>
    );
};

export default App;
