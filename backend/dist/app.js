"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const startupRoutes_js_1 = __importDefault(require("./routes/startupRoutes.js"));
const investorRoutes_js_1 = __importDefault(require("./routes/investorRoutes.js"));
const aiRoutes_js_1 = __importDefault(require("./routes/aiRoutes.js"));
const messageRoutes_js_1 = __importDefault(require("./routes/messageRoutes.js"));
const userRoutes_js_1 = __importDefault(require("./routes/userRoutes.js"));
const uploadRoutes_js_1 = __importDefault(require("./routes/uploadRoutes.js"));
const networkRoutes_js_1 = __importDefault(require("./routes/networkRoutes.js"));
const authContext_js_1 = require("./middleware/authContext.js");
const createApp = () => {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)({ allowedHeaders: ['Content-Type', 'x-user-id', 'x-user-role'] }));
    // Increase payload limit for Base64 image and PDF data room uploads
    app.use(express_1.default.json({ limit: '50mb' }));
    app.use(express_1.default.urlencoded({ limit: '50mb', extended: true }));
    // Resolve the signed-in user identity from request headers into req.user
    app.use(authContext_js_1.authContext);
    // Health check
    app.get('/health', (req, res) => {
        res.json({ status: 'ok', service: 'Fundify Backend API', timestamp: new Date().toISOString() });
    });
    // API Routes
    app.use('/api/startups', startupRoutes_js_1.default);
    app.use('/api/investors', investorRoutes_js_1.default);
    app.use('/api/ai', aiRoutes_js_1.default);
    app.use('/api/messages', messageRoutes_js_1.default);
    app.use('/api/users', userRoutes_js_1.default);
    app.use('/api/upload', uploadRoutes_js_1.default);
    app.use('/api/network', networkRoutes_js_1.default);
    return app;
};
exports.createApp = createApp;
