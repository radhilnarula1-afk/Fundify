"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIO = getIO;
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const app_js_1 = require("./app.js");
const prisma_js_1 = require("./prisma.js");
dotenv_1.default.config();
const PORT = process.env.PORT || 5000;
const app = (0, app_js_1.createApp)();
const httpServer = (0, http_1.createServer)(app);
// Initialize Socket.io with permissive CORS for development
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});
// Provide a global accessor for the Socket.io instance
let socketIOInstance = null;
socketIOInstance = io;
function getIO() {
    return socketIOInstance;
}
// Handle real-time user channel subscriptions
io.on('connection', (socket) => {
    console.log(`🔌 Real-time client connected: ${socket.id}`);
    // Join a dedicated channel named after the user's ID
    socket.on('join', (userId) => {
        if (userId) {
            socket.join(userId);
            console.log(`👤 User joined real-time channel: ${userId}`);
        }
    });
    socket.on('disconnect', () => {
        console.log(`🔌 Real-time client disconnected: ${socket.id}`);
    });
});
async function seedDatabaseIfEmpty() {
    try {
        console.log('🌱 Checking seed users...');
        // Ensure primary test founder user exists
        await prisma_js_1.prisma.user.upsert({
            where: { id: 'abcd1@gmail.com' },
            update: {},
            create: {
                id: 'abcd1@gmail.com',
                email: 'abcd1@gmail.com',
                name: 'Startup Founder',
                role: 'FOUNDER'
            }
        });
        // Ensure primary test investor user exists
        await prisma_js_1.prisma.user.upsert({
            where: { id: 'investor-user-1' },
            update: {},
            create: {
                id: 'investor-user-1',
                email: 'investor1@vanguard.vc',
                name: 'Vanguard Cyber & Health Ventures',
                role: 'INVESTOR'
            }
        });
        // Seed default investor profile if not exists
        const investorCount = await prisma_js_1.prisma.investor.count();
        if (investorCount === 0) {
            await prisma_js_1.prisma.investor.create({
                data: {
                    id: 'investor-1',
                    userId: 'investor-user-1',
                    firmName: 'Vanguard Cyber & Health Ventures',
                    investorType: 'VC',
                    bio: 'Early-stage venture capital firm investing in high-conviction B2B AI, Healthcare, and Cybersecurity startups.',
                    thesisJson: {
                        industries: ['Healthcare AI', 'Cybersecurity', 'Enterprise B2B SaaS', 'Cloud Infrastructure / GenAI'],
                        stages: ['PRE_SEED', 'SEED', 'SERIES_A'],
                        geography: ['San Francisco, CA (US)', 'New York, NY (US)', 'Austin, TX (US)'],
                        ticketSizeMin: 500000,
                        ticketSizeMax: 3000000,
                        maxValuationCap: 20000000,
                        minRevenue: 10000,
                        businessModels: ['SaaS', 'API usage-based'],
                        riskAppetite: 'BALANCED'
                    },
                    pastInvestments: []
                }
            });
        }
        console.log('🌱 Seed user verification completed successfully.');
    }
    catch (err) {
        console.error('⚠️ Error verifying seed users:', err);
    }
}
// Start HTTP + Socket.io Server
httpServer.listen(PORT, async () => {
    console.log(`🚀 Fundify Backend Express Server (with Socket.io) running on http://localhost:${PORT}`);
    await seedDatabaseIfEmpty();
});
