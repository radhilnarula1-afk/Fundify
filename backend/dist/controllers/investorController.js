"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestorController = void 0;
const investorService_js_1 = require("../services/investorService.js");
const aiService_js_1 = require("../services/aiService.js");
class InvestorController {
    static async getMe(req, res) {
        try {
            if (!req.user?.id) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
                });
            }
            const investor = await investorService_js_1.InvestorService.getByUserId(req.user.id);
            if (!investor) {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'No investor profile found' }
                });
            }
            return res.status(200).json({ success: true, data: investor });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async createOrUpdate(req, res) {
        try {
            if (!req.user?.id) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
                });
            }
            const investor = await investorService_js_1.InvestorService.createOrUpdate(req.user.id, req.body);
            return res.status(200).json({ success: true, data: investor });
        }
        catch (err) {
            return res.status(400).json({
                success: false,
                error: { code: 'INVALID_INPUT', message: err.message }
            });
        }
    }
    static async getMatches(req, res) {
        try {
            const startupId = req.query.startupId || 'startup-1';
            const matches = await aiService_js_1.AIService.getMatches(startupId);
            return res.status(200).json({ success: true, data: matches });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async toggleWatchlist(req, res) {
        try {
            if (!req.user?.id) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
                });
            }
            const { startupId } = req.params;
            const result = await investorService_js_1.InvestorService.toggleWatchlist(req.user.id, startupId);
            return res.status(200).json({ success: true, data: result });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async getWatchlist(req, res) {
        try {
            // An unauthenticated visitor simply has an empty watchlist.
            const watchlist = req.user?.id ? await investorService_js_1.InvestorService.getWatchlist(req.user.id) : [];
            return res.status(200).json({ success: true, data: watchlist });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
}
exports.InvestorController = InvestorController;
