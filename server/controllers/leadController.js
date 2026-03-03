const Lead = require('../models/Lead');
const Interaction = require('../models/Interaction');

exports.createLead = async (req, res) => {
    try {
        const lead = new Lead({ ...req.body, assignedTo: req.user.id });
        await lead.save();

        req.io.emit('lead_created', lead);
        res.status(201).json(lead);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getLeads = async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'Executive') {
            query.assignedTo = req.user.id;
        } else if (req.user.role === 'Sales Manager') {
            const User = require('../models/User');
            const teamMembers = await User.find({ manager: req.user.id }).select('_id');
            const teamIds = teamMembers.map(m => m._id);
            query.$or = [
                { assignedTo: req.user.id },
                { assignedTo: { $in: teamIds } }
            ];
        }
        const leads = await Lead.find(query).populate('assignedTo', 'name email');
        res.json(leads);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.updateLeadStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const lead = await Lead.findById(req.params.id);

        if (!lead) return res.status(404).json({ message: 'Lead not found' });

        // Permission check
        const User = require('../models/User');
        const currentUser = await User.findById(req.user.id);

        let authorized = false;
        if (req.user.role === 'Admin') authorized = true;
        if (lead.assignedTo.toString() === req.user.id) authorized = true;

        if (req.user.role === 'Sales Manager') {
            const assignedUser = await User.findById(lead.assignedTo);
            if (assignedUser && assignedUser.manager && assignedUser.manager.toString() === req.user.id) {
                authorized = true;
            }
        }

        if (!authorized) {
            return res.status(403).json({ message: 'Not authorized to update this lead' });
        }

        lead.status = status;
        await lead.save();
        const populatedLead = await Lead.findById(lead._id).populate('assignedTo', 'name email');

        req.io.emit('lead_updated', populatedLead);
        res.json(populatedLead);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.addInteraction = async (req, res) => {
    try {
        const interaction = new Interaction({
            ...req.body,
            lead: req.params.id,
            performedBy: req.user.id
        });
        await interaction.save();

        req.io.emit('interaction_added', { leadId: req.params.id, interaction });
        res.status(201).json(interaction);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
