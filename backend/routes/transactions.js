import express from 'express';
import { body, validationResult } from 'express-validator';
import Transaction from '../models/Transaction.js';
import Product from '../models/Product.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Generate invoice number
const generateInvoiceNumber = async () => {
    const prefix = process.env.INVOICE_PREFIX || 'INV';
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    // Get count of transactions today
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const count = await Transaction.countDocuments({
        createdAt: { $gte: startOfDay }
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `${prefix}-${year}${month}-${sequence}`;
};

// Create transaction (make a sale)
router.post('/', [
    body('items').isArray({ min: 1 }).withMessage('Transaction must have at least one item'),
    body('items.*.productId').notEmpty().withMessage('Product ID is required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('paymentMethod').optional().isIn(['cash', 'card', 'upi', 'other'])
], async (req, res) => {
    try {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { items, paymentMethod, customerName, customerPhone, notes, discount } = req.body;

        // Validate products and calculate totals
        const transactionItems = [];
        let subtotal = 0;

        for (const item of items) {
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    error: `Product not found: ${item.productId}`
                });
            }

            if (!product.isActive) {
                return res.status(400).json({
                    error: `Product is inactive: ${product.name}`
                });
            }

            const itemTotal = product.price * item.quantity;

            transactionItems.push({
                productId: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
                total: itemTotal
            });

            subtotal += itemTotal;

            // Update stock if tracked
            if (product.stock !== undefined) {
                product.stock = Math.max(0, product.stock - item.quantity);
                await product.save();
            }
        }

        // Calculate final total
        const taxRate = parseFloat(process.env.DEFAULT_TAX_RATE) || 0;
        const tax = subtotal * taxRate;
        const discountAmount = discount || 0;
        const total = subtotal + tax - discountAmount;

        // Generate invoice number
        const invoiceNumber = await generateInvoiceNumber();

        // Create transaction
        const transaction = new Transaction({
            invoiceNumber,
            items: transactionItems,
            subtotal,
            tax,
            discount: discountAmount,
            total,
            paymentMethod: paymentMethod || 'cash',
            customerName,
            customerPhone,
            notes,
            createdBy: req.user._id
        });

        await transaction.save();

        // Emit real-time update
        const io = req.app.get('io');
        io.emit('new-transaction', {
            transaction,
            user: req.user.name
        });

        res.status(201).json({
            message: 'Transaction created successfully',
            transaction
        });
    } catch (error) {
        console.error('Create transaction error:', error);
        res.status(500).json({ error: 'Failed to create transaction' });
    }
});

// Get all transactions
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            search,
            startDate,
            endDate,
            paymentMethod
        } = req.query;

        const query = {};

        // Search by invoice number or customer
        if (search) {
            query.$or = [
                { invoiceNumber: { $regex: search, $options: 'i' } },
                { customerName: { $regex: search, $options: 'i' } },
                { customerPhone: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by date range
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        // Filter by payment method
        if (paymentMethod) {
            query.paymentMethod = paymentMethod;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const transactions = await Transaction.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .populate('createdBy', 'name');

        const total = await Transaction.countDocuments(query);

        res.json({
            transactions,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
});

// Get single transaction
router.get('/:id', async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!transaction) {
            return res.status(404).json({ error: 'Transaction not found' });
        }

        res.json({ transaction });
    } catch (error) {
        console.error('Get transaction error:', error);
        res.status(500).json({ error: 'Failed to fetch transaction' });
    }
});

// Get transaction by invoice number
router.get('/invoice/:invoiceNumber', async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            invoiceNumber: req.params.invoiceNumber
        }).populate('createdBy', 'name email businessName');

        if (!transaction) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        res.json({ transaction });
    } catch (error) {
        console.error('Get invoice error:', error);
        res.status(500).json({ error: 'Failed to fetch invoice' });
    }
});

// Get sales report
router.get('/reports/sales', async (req, res) => {
    try {
        const { period = 'today' } = req.query;

        let startDate = new Date();

        switch (period) {
            case 'today':
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'week':
                startDate.setDate(startDate.getDate() - 7);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'month':
                startDate.setMonth(startDate.getMonth() - 1);
                startDate.setHours(0, 0, 0, 0);
                break;
        }

        const transactions = await Transaction.find({
            createdAt: { $gte: startDate },
            status: 'completed'
        });

        // Calculate summary
        const summary = {
            totalSales: transactions.length,
            totalRevenue: transactions.reduce((sum, t) => sum + t.total, 0),
            totalItems: transactions.reduce((sum, t) => {
                return sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
            }, 0),
            averageOrderValue: 0,
            paymentMethods: {}
        };

        summary.averageOrderValue = summary.totalSales > 0
            ? summary.totalRevenue / summary.totalSales
            : 0;

        // Group by payment method
        transactions.forEach(t => {
            summary.paymentMethods[t.paymentMethod] =
                (summary.paymentMethods[t.paymentMethod] || 0) + 1;
        });

        res.json({ summary, transactions });
    } catch (error) {
        console.error('Sales report error:', error);
        res.status(500).json({ error: 'Failed to generate sales report' });
    }
});

export default router;
