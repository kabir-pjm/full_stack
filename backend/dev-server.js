/**
 * DEV SERVER — Runs with In-Memory MongoDB (no external DB needed)
 * Auto-seeds test users, complaints, and policies.
 * Usage: node dev-server.js
 */

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key_2026';

async function startDevServer() {
    console.log('🚀 Starting In-Memory MongoDB...');
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    console.log(`✅ In-Memory MongoDB running at: ${uri}`);

    await mongoose.connect(uri);
    console.log('✅ Mongoose connected');

    // Import models
    const User = require('./models/User');
    const Complaint = require('./models/Complaint');
    const Policy = require('./models/Policy');

    // ===== SEED DATA =====
    console.log('\n📦 Seeding test data...');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create test users
    const student = await User.create({
        name: 'Aarushi Student',
        email: 'student@test.com',
        password: hashedPassword,
        role: 'student',
        hostelBlock: 'A'
    });

    const warden = await User.create({
        name: 'Dr. Kumar (Warden)',
        email: 'warden@test.com',
        password: hashedPassword,
        role: 'warden'
    });

    const admin = await User.create({
        name: 'Admin User',
        email: 'admin@test.com',
        password: hashedPassword,
        role: 'admin'
    });

    console.log('  ✅ Created 3 test users');

    // Create test complaints with AI triage data
    const complaints = [
        { type: 'plumbing', description: 'Water pipe burst in room 203, flooding the entire floor. Water is leaking into electrical outlets.', isEmergency: true, roomNumber: '203', ai_priority: 'High', ai_category: 'Plumbing', ai_sentiment: 'Panic' },
        { type: 'electric', description: 'Complete power outage in Block A, 3rd floor. No electricity since morning.', isEmergency: true, roomNumber: '301', ai_priority: 'High', ai_category: 'Electrical', ai_sentiment: 'Angry' },
        { type: 'internet', description: 'Wi-Fi has been extremely slow for the past 3 days. Cannot attend online classes.', isEmergency: false, roomNumber: '105', ai_priority: 'Medium', ai_category: 'Internet', ai_sentiment: 'Frustrated' },
        { type: 'furniture', description: 'Chair leg is broken in room 412. Need replacement.', isEmergency: false, roomNumber: '412', ai_priority: 'Low', ai_category: 'Furniture', ai_sentiment: 'Neutral' },
        { type: 'cleaning', description: 'Washroom on 2nd floor has not been cleaned for 2 days. Very unhygienic.', isEmergency: false, roomNumber: '', ai_priority: 'Medium', ai_category: 'Cleaning', ai_sentiment: 'Angry' },
        { type: 'security', description: 'Broken lock on main entrance gate. Anyone can walk in at night.', isEmergency: true, roomNumber: '', ai_priority: 'High', ai_category: 'Security', ai_sentiment: 'Panic' },
        { type: 'civil', description: 'Ceiling plaster falling in room 208. Small cracks visible.', isEmergency: false, roomNumber: '208', ai_priority: 'Medium', ai_category: 'Civil', ai_sentiment: 'Neutral' },
        { type: 'electric', description: 'Fan making loud noise in room 315, cannot sleep.', isEmergency: false, roomNumber: '315', ai_priority: 'Low', ai_category: 'Electrical', ai_sentiment: 'Frustrated' },
        { type: 'plumbing', description: 'Hot water not working in Block B washroom.', isEmergency: false, roomNumber: '', ai_priority: 'Medium', ai_category: 'Plumbing', ai_sentiment: 'Neutral' },
        { type: 'other', description: 'Mosquito problem in ground floor rooms. Need fumigation.', isEmergency: false, roomNumber: '102', ai_priority: 'Low', ai_category: 'Other', ai_sentiment: 'Neutral' },
    ];

    for (const c of complaints) {
        await Complaint.create({ ...c, studentId: student._id, status: c.ai_priority === 'High' ? 'pending' : (Math.random() > 0.5 ? 'resolved' : 'pending') });
    }
    console.log(`  ✅ Created ${complaints.length} test complaints with AI triage data`);

    // Create mock policies (with dummy embeddings since no Gemini key needed for dev)
    const dummyEmbedding = new Array(768).fill(0).map(() => Math.random() * 2 - 1);
    const policies = [
        { content: "Curfew time is 10:00 PM. All students must be inside the hostel premises by 10 PM on weekdays and 11 PM on weekends.", category: "Curfew" },
        { content: "Guests and visitors are allowed only between 5:00 PM and 7:00 PM in the common area. No overnight guests are permitted.", category: "Visitors" },
        { content: "Ragging in any form is strictly prohibited and will result in immediate expulsion from the hostel.", category: "Discipline" },
        { content: "Consumption of alcohol, drugs, or any intoxicating substances inside hostel premises is strictly prohibited.", category: "Discipline" },
        { content: "Students must maintain cleanliness in their rooms. Room inspections are conducted every Saturday at 10 AM.", category: "Hygiene" },
        { content: "Mess timings are: Breakfast 7:30-9:00 AM, Lunch 12:30-2:00 PM, Snacks 4:30-5:30 PM, Dinner 7:30-9:00 PM.", category: "Mess" },
        { content: "Any damage to hostel property will be charged to the responsible student.", category: "Property" },
        { content: "Wi-Fi is available 24/7. Maximum 3 devices can be connected per student.", category: "Internet" },
        { content: "Electrical appliances like heaters, iron boxes, and induction cooktops are not allowed in rooms. Fine: Rs. 500.", category: "Electrical" },
        { content: "Hostel fee is Rs. 75,000 per semester and must be paid before the start of each semester.", category: "Fees" },
        { content: "Students must carry their hostel ID card at all times. Replacement fee is Rs. 200.", category: "ID Card" },
        { content: "Laundry service is available Monday to Saturday from 8 AM to 6 PM.", category: "Laundry" },
        { content: "Leave applications must be submitted at least 24 hours in advance through the hostel portal.", category: "Leave" },
        { content: "Parking of two-wheelers is allowed only in the designated parking area.", category: "Parking" },
        { content: "In case of medical emergency, contact the hostel warden immediately. Campus health center operates 24/7.", category: "Medical" },
    ];

    for (const p of policies) {
        // Generate slightly different dummy embeddings for variety
        const emb = new Array(768).fill(0).map(() => Math.random() * 2 - 1);
        await Policy.create({ ...p, embedding: emb });
    }
    console.log(`  ✅ Created ${policies.length} hostel policies (with dummy embeddings)`);

    // ===== EXPRESS APP =====
    const app = express();
    const PORT = process.env.PORT || 5000;

    app.use(cors());
    app.use(express.json());

    // Routes
    app.use('/api/auth', require('./routes/auth'));
    app.use('/api/complaints', require('./routes/complaints'));
    app.use('/api/inspections', require('./routes/inspections'));
    app.use('/api/chat', require('./routes/chat'));

    app.get('/', (req, res) => {
        res.send('IHMS Dev Server — In-Memory MongoDB Active');
    });

    app.listen(PORT, () => {
        console.log(`\n🎉 ========================================`);
        console.log(`   IHMS Dev Server running on port ${PORT}`);
        console.log(`   ========================================`);
        console.log(`\n📋 TEST ACCOUNTS (password: password123):`);
        console.log(`   Student: student@test.com`);
        console.log(`   Warden:  warden@test.com`);
        console.log(`   Admin:   admin@test.com`);
        console.log(`\n🌐 Frontend: http://localhost:5173`);
        console.log(`   API:      http://localhost:${PORT}`);
        console.log(`\n⚠️  Note: Chatbot uses dummy embeddings in dev mode.`);
        console.log(`   For real AI, add GEMINI_API_KEY to .env and use server.js\n`);
    });
}

startDevServer().catch(err => {
    console.error('Failed to start dev server:', err);
    process.exit(1);
});
