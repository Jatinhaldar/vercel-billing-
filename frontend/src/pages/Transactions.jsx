import { useState, useEffect } from 'react';
import { transactionAPI } from '../services/api';
import { format } from 'date-fns';
import './Transactions.css';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('');
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchTransactions();
    }, [pagination.page, searchTerm, startDate, endDate, paymentMethod]);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            const response = await transactionAPI.getAll({
                page: pagination.page,
                limit: pagination.limit,
                search: searchTerm,
                startDate,
                endDate,
                paymentMethod
            });
            setTransactions(response.data.transactions);
            setPagination(response.data.pagination);
        } catch (err) {
            console.error('Failed to fetch transactions:', err);
        } finally {
            setLoading(false);
        }
    };

    const viewInvoice = async (transaction) => {
        setSelectedTransaction(transaction);
    };

    const closeInvoice = () => {
        setSelectedTransaction(null);
    };

    const printInvoice = () => {
        window.print();
    };

    const formatCurrency = (amount) => `₹${amount.toFixed(2)}`;

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>📄 Transactions</h1>
                <p className="text-muted">View and manage all transactions</p>
            </div>

            <div className="transactions-filters">
                <input
                    type="text"
                    className="form-input"
                    placeholder="🔍 Search invoice, customer..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <input
                    type="date"
                    className="form-input"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                />

                <input
                    type="date"
                    className="form-input"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />

                <select
                    className="form-select"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                >
                    <option value="">All Payments</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="upi">UPI</option>
                    <option value="other">Other</option>
                </select>
            </div>

            {loading && !transactions.length ? (
                <div className="flex-center" style={{ minHeight: '40vh' }}>
                    <div className="spinner"></div>
                </div>
            ) : (
                <>
                    <div className="transactions-table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Invoice</th>
                                    <th>Date</th>
                                    <th>Customer</th>
                                    <th>Items</th>
                                    <th>Payment</th>
                                    <th>Total</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((txn) => (
                                    <tr key={txn._id}>
                                        <td className="invoice-cell">{txn.invoiceNumber}</td>
                                        <td>{format(new Date(txn.createdAt), 'MMM dd, yyyy hh:mm a')}</td>
                                        <td>
                                            {txn.customerName ? (
                                                <div>
                                                    <div>{txn.customerName}</div>
                                                    {txn.customerPhone && (
                                                        <div className="text-muted" style={{ fontSize: '0.875rem' }}>
                                                            {txn.customerPhone}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-muted">—</span>
                                            )}
                                        </td>
                                        <td>{txn.items.length} items</td>
                                        <td>
                                            <span className="badge badge-info">
                                                {txn.paymentMethod.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="amount-cell">{formatCurrency(txn.total)}</td>
                                        <td>
                                            <button
                                                className="btn btn-sm btn-outline"
                                                onClick={() => viewInvoice(txn)}
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {pagination.pages > 1 && (
                        <div className="pagination">
                            <button
                                className="btn btn-outline"
                                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                                disabled={pagination.page === 1}
                            >
                                Previous
                            </button>
                            <span className="pagination-info">
                                Page {pagination.page} of {pagination.pages}
                            </span>
                            <button
                                className="btn btn-outline"
                                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                                disabled={pagination.page === pagination.pages}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Invoice Modal */}
            {selectedTransaction && (
                <div className="modal-overlay" onClick={closeInvoice}>
                    <div className="modal-content invoice-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Invoice Details</h2>
                            <button className="modal-close" onClick={closeInvoice}>✕</button>
                        </div>

                        <div className="invoice-content">
                            <div className="invoice-header">
                                <div>
                                    <h3>{selectedTransaction.createdBy?.businessName || 'Business Name'}</h3>
                                    <p className="text-muted">Point of Sale</p>
                                </div>
                                <div className="invoice-number">
                                    <div className="text-muted">Invoice #</div>
                                    <div className="invoice-number-value">{selectedTransaction.invoiceNumber}</div>
                                </div>
                            </div>

                            <div className="invoice-info">
                                <div>
                                    <strong>Date:</strong> {format(new Date(selectedTransaction.createdAt), 'MMMM dd, yyyy hh:mm a')}
                                </div>
                                <div>
                                    <strong>Payment Method:</strong> {selectedTransaction.paymentMethod.toUpperCase()}
                                </div>
                                {selectedTransaction.customerName && (
                                    <div>
                                        <strong>Customer:</strong> {selectedTransaction.customerName}
                                        {selectedTransaction.customerPhone && ` (${selectedTransaction.customerPhone})`}
                                    </div>
                                )}
                            </div>

                            <table className="invoice-table">
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th>Price</th>
                                        <th>Qty</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedTransaction.items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td>{item.name}</td>
                                            <td>{formatCurrency(item.price)}</td>
                                            <td>{item.quantity}</td>
                                            <td>{formatCurrency(item.total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="invoice-totals">
                                <div className="invoice-total-row">
                                    <span>Subtotal:</span>
                                    <span>{formatCurrency(selectedTransaction.subtotal)}</span>
                                </div>
                                {selectedTransaction.tax > 0 && (
                                    <div className="invoice-total-row">
                                        <span>Tax:</span>
                                        <span>{formatCurrency(selectedTransaction.tax)}</span>
                                    </div>
                                )}
                                {selectedTransaction.discount > 0 && (
                                    <div className="invoice-total-row">
                                        <span>Discount:</span>
                                        <span className="text-danger">-{formatCurrency(selectedTransaction.discount)}</span>
                                    </div>
                                )}
                                <div className="invoice-total-row invoice-grand-total">
                                    <span>Total:</span>
                                    <span>{formatCurrency(selectedTransaction.total)}</span>
                                </div>
                            </div>

                            {selectedTransaction.notes && (
                                <div className="invoice-notes">
                                    <strong>Notes:</strong> {selectedTransaction.notes}
                                </div>
                            )}
                        </div>

                        <div className="modal-actions">
                            <button className="btn btn-outline" onClick={closeInvoice}>
                                Close
                            </button>
                            <button className="btn btn-primary" onClick={printInvoice}>
                                🖨️ Print
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Transactions;
