/**
 * Seed Script — Populate MongoDB with hostel policy rules and their embeddings.
 * Usage: node seed_policies.js
 * Requires: MONGO_URI and GEMINI_API_KEY in .env
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Policy = require('./models/Policy');
const { generateEmbedding } = require('./services/aiService');

dotenv.config();

const HOSTEL_RULES = [
    { content: "Curfew time is 10:00 PM. All students must be inside the hostel premises by 10 PM on weekdays and 11 PM on weekends.", category: "Curfew" },
    { content: "Guests and visitors are allowed only between 5:00 PM and 7:00 PM in the common area. No overnight guests are permitted.", category: "Visitors" },
    { content: "Ragging in any form is strictly prohibited and will result in immediate expulsion from the hostel as per university anti-ragging policy.", category: "Discipline" },
    { content: "Consumption of alcohol, drugs, or any intoxicating substances inside hostel premises is strictly prohibited.", category: "Discipline" },
    { content: "Students must maintain cleanliness in their rooms. Room inspections are conducted every Saturday at 10 AM.", category: "Hygiene" },
    { content: "Mess timings are: Breakfast 7:30-9:00 AM, Lunch 12:30-2:00 PM, Snacks 4:30-5:30 PM, Dinner 7:30-9:00 PM.", category: "Mess" },
    { content: "Any damage to hostel property will be charged to the responsible student. The cost will be deducted from the security deposit.", category: "Property" },
    { content: "Wi-Fi is available 24/7. Maximum 3 devices can be connected per student. Downloading torrents or accessing prohibited content is not allowed.", category: "Internet" },
    { content: "Electrical appliances like heaters, iron boxes, and induction cooktops are not allowed in rooms. Violation will lead to confiscation and a fine of Rs. 500.", category: "Electrical" },
    { content: "Hostel fee is Rs. 75,000 per semester and must be paid before the start of each semester. Late payment incurs a penalty of Rs. 100 per day.", category: "Fees" },
    { content: "Students must carry their hostel ID card at all times. Lost ID cards must be reported to the warden within 24 hours. Replacement fee is Rs. 200.", category: "ID Card" },
    { content: "Laundry service is available Monday to Saturday from 8 AM to 6 PM. Each student is allowed up to 10 garments per laundry day.", category: "Laundry" },
    { content: "Students must register with the hostel office before going on leave. Leave applications must be submitted at least 24 hours in advance through the hostel portal.", category: "Leave" },
    { content: "Parking of two-wheelers is allowed only in the designated parking area. Four-wheelers are not permitted inside hostel premises for students.", category: "Parking" },
    { content: "In case of medical emergency, students should contact the hostel warden immediately. The campus health center operates 24/7 and an ambulance can be arranged within 10 minutes.", category: "Medical" }
];

async function seedPolicies() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/vitspect', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('MongoDB Connected for seeding...');

        // Clear existing policies
        await Policy.deleteMany({});
        console.log('Cleared existing policies.');

        console.log(`Generating embeddings for ${HOSTEL_RULES.length} rules...`);

        for (let i = 0; i < HOSTEL_RULES.length; i++) {
            const rule = HOSTEL_RULES[i];
            console.log(`  [${i + 1}/${HOSTEL_RULES.length}] Embedding: "${rule.content.substring(0, 50)}..."`);

            const embedding = await generateEmbedding(rule.content);

            await Policy.create({
                content: rule.content,
                embedding: embedding,
                category: rule.category
            });
        }

        console.log(`\n✅ Successfully seeded ${HOSTEL_RULES.length} hostel policies with embeddings!`);
        process.exit(0);
    } catch (err) {
        console.error('Seeding Error:', err.message);
        process.exit(1);
    }
}

seedPolicies();
