"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authContext = authContext;
exports.requireAuth = requireAuth;
function authContext(req, _res, next) {
    const id = (req.header('x-user-id') || '').trim();
    const roleHeader = (req.header('x-user-role') || '').trim().toUpperCase();
    if (id) {
        const role = roleHeader === 'INVESTOR' ? 'INVESTOR' : roleHeader === 'ADMIN' ? 'ADMIN' : 'FOUNDER';
        req.user = { id, role };
    }
    next();
}
/**
 * Guard for routes that must have an authenticated identity. Returns the coded
 * 401 envelope when no identity is present.
 */
function requireAuth(req, res, next) {
    if (!req.user?.id) {
        return res.status(401).json({
            success: false,
            error: { code: 'UNAUTHENTICATED', message: 'Sign in required to access this resource.' }
        });
    }
    next();
}
