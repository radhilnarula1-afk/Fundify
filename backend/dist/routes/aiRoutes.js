"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const aiController_js_1 = require("../controllers/aiController.js");
const router = (0, express_1.Router)();
router.post('/analyze-startup', aiController_js_1.AIController.analyzeStartup);
router.post('/generate-memo', aiController_js_1.AIController.generateMemo);
router.post('/due-diligence', aiController_js_1.AIController.dueDiligence);
exports.default = router;
