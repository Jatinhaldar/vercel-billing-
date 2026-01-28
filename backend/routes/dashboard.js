import express from 'express';
import Transaction from '../models/Transaction.js';
import Product from '../models/Product.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get dashboard summary
router.get('/summary', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const thisWeek = new Date();
        thisWeek.setDate(thisWeek.getDate() - 7);
        thisWeek.setHours(0, 0, 0, 0);

        const thisMonth = new Date();
        thisMonth.setMonth(thisMonth.getMonth() - 1);
        thisMonth.setHours(0, 0, 0, 0);

        // Today's stats
        const todayTransactions = await Transaction.find({
            createdAt: { $gte: today },
            status: 'completed'
        });

        const todayRevenue = todayTransactions.reduce((sum, t) => sum + t.total, 0);
        const todaySales = todayTransactions.length;

        // This week's stats
        const weekTransactions = await Transaction.find({
            createdAt: { $gte: thisWeek },
            status: 'completed'
        });

        const weekRevenue = weekTransactions.reduce((sum, t) => sum + t.total, 0);
        const weekSales = weekTransactions.length;

        // This month's stats
        const monthTransactions = await Transaction.find({
            createdAt: { $gte: thisMonth },
            status: 'completed'
        });

        const monthRevenue = monthTransactions.reduce((sum, t) => sum + t.total, 0);
        const monthSales = monthTransactions.length;

        // Recent transactions
        const recentTransactions = await Transaction.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('createdBy', 'name');

        // Top products
        const productSales = {};
        monthTransactions.forEach(t => {
            t.items.forEach(item => {
                const pid = item.productId.toString();
                if (!productSales[pid]) {
                    productSales[pid] = {
                        productId: item.productId,
                        name: item.name,
                        quantity: 0,
                        revenue: 0
                    };
                }
                productSales[pid].quantity += item.quantity;
                productSales[pid].revenue += item.total;
            });
        });

        const topProducts = Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        // Low stock products
        const lowStockProducts = await Product.find({
            isActive: true,
            stock: { $lte: 10, $gt: 0 }
        })
            .sort({ stock: 1 })
            .limit(5);

        res.json({
            today: {
                revenue: todayRevenue,
                sales: todaySales,
                averageOrderValue: todaySales > 0 ? todayRevenue / todaySales : 0
            },
            week: {
                revenue: weekRevenue,
                sales: weekSales,
                averageOrderValue: weekSales > 0 ? weekRevenue / weekSales : 0
            },
            month: {
                revenue: monthRevenue,
                sales: monthSales,
                averageOrderValue: monthSales > 0 ? monthRevenue / monthSales : 0
            },
            recentTransactions,
            topProducts,
            lowStockProducts
        });
    } catch (error) {
        console.error('Dashboard summary error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
});

// Get revenue trend (for charts)
router.get('/revenue-trend', async (req, res) => {
    try {
        const { days = 7 } = req.query;
        const trend = [];

        for (let i = parseInt(days) - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const dayTransactions = await Transaction.find({
                createdAt: { $gte: date, $lt: nextDate },
                status: 'completed'
            });

            const revenue = dayTransactions.reduce((sum, t) => sum + t.total, 0);

            trend.push({
                date: date.toISOString().split('T')[0],
                revenue,
                sales: dayTransactions.length
            });
        }

        res.json({ trend });
    } catch (error) {
        console.error('Revenue trend error:', error);
        res.status(500).json({ error: 'Failed to fetch revenue trend' });
    }
});

export default router;
