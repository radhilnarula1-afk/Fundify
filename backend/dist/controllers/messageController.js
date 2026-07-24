"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageController = void 0;
const messageService_js_1 = require("../services/messageService.js");
class MessageController {
    static async getConversations(req, res) {
        try {
            const userId = req.user?.id || req.query.userId;
            if (!userId) {
                return res.status(200).json({ success: true, data: [] });
            }
            const summaries = await messageService_js_1.MessageService.getConversations(userId);
            return res.status(200).json({ success: true, data: summaries });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async getThread(req, res) {
        try {
            const { recipientId } = req.params;
            const userId = req.user?.id || req.query.userId;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
                });
            }
            const thread = await messageService_js_1.MessageService.getThread(userId, recipientId);
            return res.status(200).json({ success: true, data: thread });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async send(req, res) {
        try {
            const { recipientId, content, startupId } = req.body;
            const senderId = req.user?.id || req.body.senderId;
            if (!senderId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHENTICATED', message: 'Sign in required to send messages.' }
                });
            }
            if (!recipientId || !content) {
                return res.status(400).json({
                    success: false,
                    error: { code: 'INVALID_INPUT', message: 'recipientId and content are required' }
                });
            }
            const sent = await messageService_js_1.MessageService.send(senderId, recipientId, content, startupId);
            return res.status(201).json({ success: true, data: sent });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
}
exports.MessageController = MessageController;
