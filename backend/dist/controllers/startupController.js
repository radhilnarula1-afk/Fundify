"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StartupController = void 0;
const startupService_js_1 = require("../services/startupService.js");
class StartupController {
    static async getAll(req, res) {
        try {
            const stage = req.query.stage;
            const industry = req.query.industry;
            const maxValuation = req.query.maxValuation ? Number(req.query.maxValuation) : undefined;
            const minRevenue = req.query.minRevenue ? Number(req.query.minRevenue) : undefined;
            const search = req.query.search;
            // When ?owned=true, restrict the list to the signed-in user's startups.
            const ownerId = req.query.owned === 'true' ? req.user?.id : undefined;
            const startups = await startupService_js_1.StartupService.getAll({
                stage,
                industry,
                maxValuation,
                minRevenue,
                search,
                ownerId,
                publishedOnly: req.query.publishedOnly !== 'false'
            });
            return res.status(200).json({
                success: true,
                data: startups
            });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const startup = await startupService_js_1.StartupService.getById(id);
            if (!startup) {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Startup profile not found' }
                });
            }
            return res.status(200).json({ success: true, data: startup });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async getMine(req, res) {
        try {
            if (!req.user?.id) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
                });
            }
            const startup = await startupService_js_1.StartupService.getByOwnerId(req.user.id);
            if (!startup) {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'No startup profile created yet for this account' }
                });
            }
            return res.status(200).json({ success: true, data: startup });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    static async create(req, res) {
        try {
            if (!req.user?.id) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHENTICATED', message: 'Sign in required to register a startup.' }
                });
            }
            const created = await startupService_js_1.StartupService.create(req.user.id, req.body);
            return res.status(201).json({ success: true, data: created });
        }
        catch (err) {
            return res.status(400).json({
                success: false,
                error: { code: 'INVALID_INPUT', message: err.message }
            });
        }
    }
    static async update(req, res) {
        try {
            const { id } = req.params;
            const owned = await StartupController.assertOwnership(req, res, id);
            if (!owned)
                return;
            const updated = await startupService_js_1.StartupService.update(id, req.body);
            if (!updated) {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Startup profile not found' }
                });
            }
            return res.status(200).json({ success: true, data: updated });
        }
        catch (err) {
            return res.status(400).json({
                success: false,
                error: { code: 'INVALID_INPUT', message: err.message }
            });
        }
    }
    static async togglePublish(req, res) {
        try {
            const { id } = req.params;
            const owned = await StartupController.assertOwnership(req, res, id);
            if (!owned)
                return;
            const { isPublished } = req.body;
            const updated = await startupService_js_1.StartupService.setPublished(id, Boolean(isPublished));
            if (!updated) {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Startup profile not found' }
                });
            }
            return res.status(200).json({ success: true, data: updated });
        }
        catch (err) {
            return res.status(500).json({
                success: false,
                error: { code: 'SERVER_ERROR', message: err.message }
            });
        }
    }
    /**
     * Verifies the signed-in user owns the target startup (admins bypass).
     * Writes the appropriate 401/403/404 envelope and returns false if not.
     */
    static async assertOwnership(req, res, id) {
        if (!req.user?.id) {
            res.status(401).json({
                success: false,
                error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
            });
            return false;
        }
        const existing = await startupService_js_1.StartupService.getById(id);
        if (!existing) {
            res.status(404).json({
                success: false,
                error: { code: 'NOT_FOUND', message: 'Startup profile not found' }
            });
            return false;
        }
        if (existing.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                error: { code: 'FORBIDDEN', message: 'You do not have permission to modify this startup.' }
            });
            return false;
        }
        return true;
    }
}
exports.StartupController = StartupController;
