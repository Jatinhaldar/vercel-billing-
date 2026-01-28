import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Billing from './pages/Billing';
import Products from './pages/Products';
import Transactions from './pages/Transactions';
import Navbar from './components/Navbar';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return isAuthenticated ? children : <Navigate to="/login" />;
};

const AppRoutes = () => {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            <Route path="/login" element={
                isAuthenticated ? <Navigate to="/dashboard" /> : <Login />
            } />
            <Route path="/register" element={
                isAuthenticated ? <Navigate to="/dashboard" /> : <Register />
            } />

            <Route path="/" element={<Navigate to="/dashboard" />} />

            <Route path="/dashboard" element={
                <ProtectedRoute>
                    <><Navbar /><Dashboard /></>
                </ProtectedRoute>
            } />

            <Route path="/billing" element={
                <ProtectedRoute>
                    <><Navbar /><Billing /></>
                </ProtectedRoute>
            } />

            <Route path="/products" element={
                <ProtectedRoute>
                    <><Navbar /><Products /></>
                </ProtectedRoute>
            } />

            <Route path="/transactions" element={
                <ProtectedRoute>
                    <><Navbar /><Transactions /></>
                </ProtectedRoute>
            } />
        </Routes>
    );
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </Router>
    );
}

export default App;
