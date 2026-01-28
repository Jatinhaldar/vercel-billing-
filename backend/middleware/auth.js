import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verify JWT token
export const authenticate = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ error: 'Access denied. No token provided.' });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user
        const user = await User.findById(decoded.userId);

        if (!user || !user.isActive) {
            return res.status(401).json({ error: 'Invalid token or user inactive.' });
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: 'Invalid token.' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired.' });
        }
        res.status(500).json({ error: 'Authentication failed.' });
    }
};

// Check if user is owner
export const requireOwner = (req, res, next) => {
    if (req.user.role !== 'owner') {
        return res.status(403).json({
            error: 'Access denied. Owner privileges required.'
        });
    }
    next();
};

// Check if user is owner or staff
export const requireAuth = (req, res, next) => {
    if (!['owner', 'staff'].includes(req.user.role)) {
        return res.status(403).json({
            error: 'Access denied. Insufficient privileges.'
        });
    }
    next();
};
