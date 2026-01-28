import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => location.pathname === path;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <div className="navbar-brand">
                    <h2>💳 QuickBill</h2>
                </div>

                <div className="navbar-menu">
                    <Link
                        to="/dashboard"
                        className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                    >
                        📊 Dashboard
                    </Link>
                    <Link
                        to="/billing"
                        className={`nav-link ${isActive('/billing') ? 'active' : ''}`}
                    >
                        🛒 Billing
                    </Link>
                    <Link
                        to="/products"
                        className={`nav-link ${isActive('/products') ? 'active' : ''}`}
                    >
                        📦 Products
                    </Link>
                    <Link
                        to="/transactions"
                        className={`nav-link ${isActive('/transactions') ? 'active' : ''}`}
                    >
                        📄 Transactions
                    </Link>
                </div>

                <div className="navbar-user">
                    <div className="user-info">
                        <span className="user-name">{user?.name}</span>
                        <span className="user-role badge badge-primary">{user?.role}</span>
                    </div>
                    <button onClick={handleLogout} className="btn btn-sm btn-danger">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
