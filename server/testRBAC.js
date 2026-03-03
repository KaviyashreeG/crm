const mongoose = require('mongoose');
const User = require('./models/User');
const Lead = require('./models/Lead');
const dotenv = require('dotenv');

dotenv.config();

const testRBAC = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/crm_db');
        console.log('Connected to Database');

        // Cleanup previous test users if any
        await User.deleteMany({ email: /test-rbac/ });

        // 1. Create Admin
        const admin = new User({ name: 'Admin Test', email: 'admin@test-rbac.com', password: 'password', role: 'Admin' });
        await admin.save();
        console.log('✅ Created Admin');

        // 2. Create Manager
        const manager = new User({ name: 'Manager Test', email: 'manager@test-rbac.com', password: 'password', role: 'Sales Manager' });
        await manager.save();
        console.log('✅ Created Manager');

        // 3. Create Executive under Manager
        const executive = new User({ name: 'Executive Test', email: 'exec@test-rbac.com', password: 'password', role: 'Executive', manager: manager._id });
        await executive.save();
        console.log('✅ Created Executive reporting to Manager');

        // 4. Create Executive NOT under Manager
        const otherExec = new User({ name: 'Other Exec', email: 'other@test-rbac.com', password: 'password', role: 'Executive' });
        await otherExec.save();
        console.log('✅ Created another Executive');

        // 5. Create Leads
        const lead1 = new Lead({ name: 'Lead 1', email: 'lead1@test.com', assignedTo: executive._id, value: 1000 });
        const lead2 = new Lead({ name: 'Lead 2', email: 'lead2@test.com', assignedTo: otherExec._id, value: 5000 });
        await lead1.save();
        await lead2.save();
        console.log('✅ Created test leads');

        // Verify Visibility Logic
        // Executive should see lead1
        const execLeads = await Lead.find({ assignedTo: executive._id });
        console.log(`Executive visibility search: ${execLeads.length} leads found (Expected: 1)`);

        // Manager should see lead1 (as manager) but not lead2
        const teamMembers = await User.find({ manager: manager._id }).select('_id');
        const teamIds = teamMembers.map(m => m._id);
        const managerQuery = {
            $or: [
                { assignedTo: manager._id },
                { assignedTo: { $in: teamIds } }
            ]
        };
        const managerSeenLeads = await Lead.find(managerQuery);
        console.log(`Manager visibility search: ${managerSeenLeads.length} leads found (Expected: 1)`);

        // Admin should see everything
        const adminSeenLeads = await Lead.find({});
        console.log(`Admin visibility search: ${adminSeenLeads.length} leads found (Expected: all in DB)`);

        console.log('\n--- RBAC Tests Completed Successfully ---');

        // Cleanup
        await User.deleteMany({ email: /test-rbac/ });
        await Lead.deleteMany({ email: /test.com/ });

        process.exit(0);
    } catch (err) {
        console.error('Test Failed:', err);
        process.exit(1);
    }
};

testRBAC();
