import { useState, useEffect } from 'react';
import { productAPI, transactionAPI } from '../services/api';
import './Billing.css';

const Billing = () => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProducts();
    }, [searchTerm]);

    const fetchProducts = async () => {
        try {
            const response = await productAPI.getAll({
                search: searchTerm,
                active: true
            });
            setProducts(response.data.products);
        } catch (err) {
            console.error('Failed to fetch products:', err);
        }
    };

    const addToCart = (product) => {
        const existing = cart.find(item => item.productId === product._id);
        if (existing) {
            setCart(cart.map(item =>
                item.productId === product._id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setCart([...cart, {
                productId: product._id,
                name: product.name,
                price: product.price,
                quantity: 1
            }]);
        }
    };

    const updateQuantity = (productId, delta) => {
        setCart(cart.map(item =>
            item.productId === productId
                ? { ...item, quantity: Math.max(1, item.quantity + delta) }
                : item
        ).filter(item => item.quantity > 0));
    };

    const removeFromCart = (productId) => {
        setCart(cart.filter(item => item.productId !== productId));
    };

    const calculateTotal = () => {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    const handleCheckout = async () => {
        if (cart.length === 0) {
            setError('Cart is empty');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const transactionData = {
                items: cart.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity
                })),
                paymentMethod,
                customerName: customerName || undefined,
                customerPhone: customerPhone || undefined
            };

            const response = await transactionAPI.create(transactionData);

            setSuccess(`Invoice ${response.data.transaction.invoiceNumber} created successfully!`);
            setCart([]);
            setCustomerName('');
            setCustomerPhone('');

            // Auto-hide success message after 3 seconds
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create transaction');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>🛒 Billing</h1>
                <p className="text-muted">Quick point of sale</p>
            </div>

            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <div className="billing-grid">
                {/* Product Selection */}
                <div className="billing-section">
                    <h3>Products</h3>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="🔍 Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    <div className="products-grid">
                        {products.map((product) => (
                            <div
                                key={product._id}
                                className="product-card"
                                onClick={() => addToCart(product)}
                            >
                                <div className="product-card-name">{product.name}</div>
                                <div className="product-card-price">₹{product.price}</div>
                                <div className="product-card-stock text-muted">
                                    Stock: {product.stock} {product.unit}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Cart & Checkout */}
                <div className="billing-section">
                    <h3>Cart ({cart.length} items)</h3>

                    {cart.length > 0 ? (
                        <>
                            <div className="cart-items">
                                {cart.map((item) => (
                                    <div key={item.productId} className="cart-item">
                                        <div className="cart-item-info">
                                            <div className="cart-item-name">{item.name}</div>
                                            <div className="cart-item-price">₹{item.price}</div>
                                        </div>
                                        <div className="cart-item-actions">
                                            <button
                                                className="btn btn-sm btn-outline"
                                                onClick={() => updateQuantity(item.productId, -1)}
                                            >
                                                −
                                            </button>
                                            <span className="cart-item-quantity">{item.quantity}</span>
                                            <button
                                                className="btn btn-sm btn-outline"
                                                onClick={() => updateQuantity(item.productId, 1)}
                                            >
                                                +
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => removeFromCart(item.productId)}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                        <div className="cart-item-total">
                                            ₹{(item.price * item.quantity).toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="cart-total">
                                <span>Total:</span>
                                <span className="total-amount">₹{calculateTotal().toFixed(2)}</span>
                            </div>

                            <div className="checkout-form">
                                <div className="form-group">
                                    <label className="form-label">Customer Name (Optional)</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Enter name"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Customer Phone (Optional)</label>
                                    <input
                                        type="tel"
                                        className="form-input"
                                        placeholder="Enter phone"
                                        value={customerPhone}
                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Payment Method</label>
                                    <select
                                        className="form-select"
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                    >
                                        <option value="cash">💵 Cash</option>
                                        <option value="card">💳 Card</option>
                                        <option value="upi">📱 UPI</option>
                                        <option value="other">💰 Other</option>
                                    </select>
                                </div>

                                <button
                                    className="btn btn-primary btn-lg"
                                    onClick={handleCheckout}
                                    disabled={loading}
                                    style={{ width: '100%' }}
                                >
                                    {loading ? 'Processing...' : '✓ Complete Sale'}
                                </button>
                            </div>
                        </>
                    ) : (
                        <p className="text-muted text-center" style={{ padding: '2rem' }}>
                            Add products to cart
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Billing;
