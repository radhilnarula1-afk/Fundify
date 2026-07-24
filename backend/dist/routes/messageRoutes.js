"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const messageController_js_1 = require("../controllers/messageController.js");
const router = (0, express_1.Router)();
router.get('/conversations', messageController_js_1.MessageController.getConversations);
router.get('/thread/:recipientId', messageController_js_1.MessageController.getThread);
router.post('/send', messageController_js_1.MessageController.send);
exports.default = router;
