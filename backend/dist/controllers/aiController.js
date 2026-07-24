"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIController = void 0;
const aiService_js_1 = require("../services/aiService.js");
class AIController {
    static async analyzeStartup(req, res) {
        try {
            const { startupId } = req.body;
            if (!startupId) {
                return res.status(400).json({
                    success: false,
                    error: { code: 'INVALID_INPUT', message: 'startupId is required' }
                });
            }
            const analysis = await aiService_js_1.AIService.analyzeStartup(startupId);
            return res.status(200).json({ success: true, data: analysis });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async generateMemo(req, res) {
        try {
            const { startupId, investorId } = req.body;
            if (!startupId || !investorId) {
                return res.status(400).json({
                    success: false,
                    error: { code: 'INVALID_INPUT', message: 'startupId and investorId are required' }
                });
            }
            const memo = await aiService_js_1.AIService.generateMemo(startupId, investorId);
            return res.status(200).json({ success: true, data: memo });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async dueDiligence(req, res) {
        try {
            const { startupId, question } = req.body;
            if (!startupId || !question) {
                return res.status(400).json({
                    success: false,
                    error: { code: 'INVALID_INPUT', message: 'startupId and question are required' }
                });
            }
            const result = await aiService_js_1.AIService.askDueDiligence(startupId, question);
            return res.status(200).json({ success: true, data: result });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
}
exports.AIController = AIController;
