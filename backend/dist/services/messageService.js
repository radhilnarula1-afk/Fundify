"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageService = void 0;
const mockData_js_1 = require("../fixtures/mockData.js");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const index_js_1 = require("../index.js");
const startupService_js_1 = require("./startupService.js");
const prisma_js_1 = require("../prisma.js");
/** Turn a raw participant id (often an email) into a human-friendly label. */
function humanizeId(id) {
    if (id.includes('@')) {
        const local = id.split('@')[0];
        return local
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, c => c.toUpperCase())
            .trim();
    }
    return id;
}
const DATA_FILE = path_1.default.join(process.cwd(), 'data', 'messages.json');
function loadMessages() {
    try {
        if (fs_1.default.existsSync(DATA_FILE)) {
            return JSON.parse(fs_1.default.readFileSync(DATA_FILE, 'utf-8'));
        }
    }
    catch (err) {
        console.error('Error loading messages.json:', err);
    }
    return [...mockData_js_1.MOCK_MESSAGES];
}
function saveMessages(list) {
    try {
        const dir = path_1.default.dirname(DATA_FILE);
        if (!fs_1.default.existsSync(dir))
            fs_1.default.mkdirSync(dir, { recursive: true });
        fs_1.default.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
    }
    catch (err) {
        console.error('Error saving messages.json:', err);
    }
}
let messagesStore = loadMessages();
class MessageService {
    static async getConversations(userId) {
        const userMessages = messagesStore.filter(m => m.senderId === userId || m.recipientId === userId);
        // Group by counterparty
        const counterparties = new Map();
        for (const msg of userMessages) {
            const otherId = msg.senderId === userId ? msg.recipientId : msg.senderId;
            if (!counterparties.has(otherId)) {
                counterparties.set(otherId, []);
            }
            counterparties.get(otherId).push(msg);
        }
        const summaries = [];
        for (const [otherId, msgs] of counterparties.entries()) {
            msgs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            const lastMsg = msgs[0];
            const unreadCount = msgs.filter(m => m.recipientId === userId && !m.read).length;
            let name = humanizeId(otherId);
            let startupName;
            let role = 'FOUNDER';
            // Prefer the real registered user record for the display name/role.
            try {
                const user = await prisma_js_1.prisma.user.findUnique({ where: { id: otherId } });
                if (user) {
                    if (user.name)
                        name = user.name;
                    if (user.role)
                        role = user.role;
                }
            }
            catch {
                // DB unavailable — fall back to humanized id below.
            }
            // If this counterparty owns a startup (or the thread references one), surface it.
            try {
                const allStartups = await startupService_js_1.StartupService.getAll({ publishedOnly: false });
                const matched = allStartups.find(s => s.ownerId === otherId || s.id === lastMsg.startupId);
                if (matched) {
                    startupName = matched.companyName;
                    if (!name || name === humanizeId(otherId))
                        name = `${matched.companyName} (Founder)`;
                }
            }
            catch {
                // ignore lookup failure
            }
            summaries.push({
                participantId: otherId,
                participantName: name,
                participantRole: role,
                startupId: lastMsg.startupId,
                startupName,
                lastMessage: lastMsg,
                unreadCount
            });
        }
        return summaries;
    }
    static async getThread(userId, recipientId) {
        const thread = messagesStore.filter(m => (m.senderId === userId && m.recipientId === recipientId) ||
            (m.senderId === recipientId && m.recipientId === userId));
        thread.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        return thread;
    }
    static async send(senderId, recipientId, content, startupId) {
        const newMsg = {
            id: `msg-${Date.now()}`,
            senderId,
            recipientId,
            startupId,
            content,
            read: false,
            createdAt: new Date().toISOString()
        };
        messagesStore.push(newMsg);
        saveMessages(messagesStore);
        // Broadcast message payload to sender and recipient channels in real-time
        try {
            const io = (0, index_js_1.getIO)();
            if (io) {
                io.to(recipientId).emit('message', newMsg);
                io.to(senderId).emit('message', newMsg);
            }
        }
        catch (err) {
            console.error('Failed to broadcast real-time message via Socket.io:', err);
        }
        return newMsg;
    }
}
exports.MessageService = MessageService;
