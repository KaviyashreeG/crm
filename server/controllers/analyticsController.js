const Lead = require('../models/Lead');

exports.getStats = async (req, res) => {
    try {
        let matchQuery = {};
        if (req.user.role === 'Executive') {
            matchQuery.assignedTo = new (require('mongoose').Types.ObjectId)(req.user.id);
        } else if (req.user.role === 'Sales Manager') {
            const User = require('../models/User');
            const teamMembers = await User.find({ manager: req.user.id }).select('_id');
            const teamIds = teamMembers.map(m => m._id);
            matchQuery.$or = [
                { assignedTo: new (require('mongoose').Types.ObjectId)(req.user.id) },
                { assignedTo: { $in: teamIds.map(id => new (require('mongoose').Types.ObjectId)(id)) } }
            ];
        }

        const totalLeads = await Lead.countDocuments(matchQuery);
        const leadsByStatus = await Lead.aggregate([
            { $match: matchQuery },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        const revenueByStatus = await Lead.aggregate([
            { $match: matchQuery },
            { $group: { _id: '$status', totalValue: { $sum: '$value' } } }
        ]);

        const monthlySales = await Lead.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: { $month: '$createdAt' },
                    totalRevenue: { $sum: '$value' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id': 1 } }
        ]);

        res.json({
            totalLeads,
            leadsByStatus,
            revenueByStatus,
            monthlySales
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
