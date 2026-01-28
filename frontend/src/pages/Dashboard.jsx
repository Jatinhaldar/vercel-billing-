import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { getSocket } from '../services/socket';
import { format } from 'date-fns';
import './Dashboard.css';

const Dashboard = () => {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const response = await dashboardAPI.getSummary();
            setSummary(response.data);
            setError('');
        } catch (err) {
            setError('Failed to load dashboard data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();

        // Setup Socket.io for real-time updates
        const socket = getSocket();

        socket.on('new-transaction', (data) => {
            console.log('New transaction received:', data);
            fetchDashboard(); // Refresh dashboard
        });

        return () => {
            socket.off('new-transaction');
        };
    }, []);

    if (loading && !summary) {
        return (
            <div className="page-container">
                <div className="flex-center" style={{ minHeight: '60vh' }}>
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    if (error && !summary) {
        return (
            <div className="page-container">
                <div className="alert alert-error">{error}</div>
            </div>
        );
    }

    const formatCurrency = (amount) => `₹${amount.toFixed(2)}`;

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>📊 Dashboard</h1>
                <p className="text-muted">Real-time overview of your business</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Today's Revenue</div>
                    <div className="stat-value">{formatCurrency(summary?.today?.revenue || 0)}</div>
                    <div className="stat-meta">
                        <span className="badge badge-success">{summary?.today?.sales || 0} sales</span>
                        <span className="text-muted">
                            Avg: {formatCurrency(summary?.today?.averageOrderValue || 0)}
                        </span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">This Week</div>
                    <div className="stat-value">{formatCurrency(summary?.week?.revenue || 0)}</div>
                    <div className="stat-meta">
                        <span className="badge badge-info">{summary?.week?.sales || 0} sales</span>
                        <span className="text-muted">
                            Avg: {formatCurrency(summary?.week?.averageOrderValue || 0)}
                        </span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">This Month</div>
                    <div className="stat-value">{formatCurrency(summary?.month?.revenue || 0)}</div>
                    <div className="stat-meta">
                        <span className="badge badge-primary">{summary?.month?.sales || 0} sales</span>
                        <span className="text-muted">
                            Avg: {formatCurrency(summary?.month?.averageOrderValue || 0)}
                        </span>
                    </div>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Recent Transactions */}
                <div className="dashboard-section">
                    <h3>Recent Transactions</h3>
                    {summary?.recentTransactions?.length > 0 ? (
                        <div className="transactions-list">
                            {summary.recentTransactions.map((txn) => (
                                <div key={txn._id} className="transaction-item">
                                    <div>
                                        <div className="transaction-invoice">{txn.invoiceNumber}</div>
                                        <div className="transaction-meta">
                                            {txn.items.length} items • {format(new Date(txn.createdAt), 'MMM dd, hh:mm a')}
                                        </div>
                                    </div>
                                    <div className="transaction-amount">{formatCurrency(txn.total)}</div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted">No transactions yet</p>
                    )}
                </div>

                {/* Top Products */}
                <div className="dashboard-section">
                    <h3>Top Products</h3>
                    {summary?.topProducts?.length > 0 ? (
                        <div className="products-list">
                            {summary.topProducts.map((product, idx) => (
                                <div key={product.productId} className="product-item">
                                    <div className="product-rank">{idx + 1}</div>
                                    <div className="product-info">
                                        <div className="product-name">{product.name}</div>
                                        <div className="product-meta">
                                            {product.quantity} units • {formatCurrency(product.revenue)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted">No sales data yet</p>
                    )}
                </div>

                {/* Low Stock Alert */}
                {summary?.lowStockProducts?.length > 0 && (
                    <div className="dashboard-section">
                        <h3>⚠️ Low Stock Alert</h3>
                        <div className="stock-list">
                            {summary.lowStockProducts.map((product) => (
                                <div key={product._id} className="stock-item">
                                    <div>
                                        <div className="stock-name">{product.name}</div>
                                        <div className="stock-sku text-muted">{product.sku}</div>
                                    </div>
                                    <span className="badge badge-warning">{product.stock} left</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
