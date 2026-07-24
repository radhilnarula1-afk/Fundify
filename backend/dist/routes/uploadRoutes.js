"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const pdf_parse_1 = __importDefault(require("pdf-parse"));
const router = (0, express_1.Router)();
// Server-side size cap: 25MB (covers pitch decks and images)
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage(), limits: { fileSize: MAX_UPLOAD_BYTES } });
const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
// Handle default export variance in CommonJS/ESM compilation for pdf-parse
// @ts-ignore
const pdfParse = (pdf_parse_1.default.default || pdf_parse_1.default);
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || '';
const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'fundify';
router.post('/pdf', upload.single('file'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({
                success: false,
                error: { code: 'INVALID_INPUT', message: 'No file uploaded' }
            });
        }
        if (file.mimetype !== 'application/pdf' && !file.originalname.endsWith('.pdf')) {
            return res.status(400).json({
                success: false,
                error: { code: 'INVALID_INPUT', message: 'Uploaded file must be a PDF document' }
            });
        }
        console.log(`Parsing PDF: ${file.originalname} (${file.size} bytes)`);
        // 1. Parse text content from PDF buffer using pdf-parse on server
        let extractedText = '';
        try {
            const pdfData = await pdfParse(file.buffer);
            extractedText = pdfData.text || '';
            // Clean up whitespace and excessive line endings
            extractedText = extractedText.replace(/\s+/g, ' ').trim();
        }
        catch (err) {
            console.error('pdf-parse failed:', err);
            throw new Error(`Failed to extract text from PDF: ${err.message}`);
        }
        // 2. Upload file to Cloudinary
        let fileUrl = '';
        try {
            const formData = new FormData();
            const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
            formData.append('file', blob, file.originalname);
            formData.append('api_key', CLOUDINARY_API_KEY);
            formData.append('upload_preset', 'ml_default');
            const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`, {
                method: 'POST',
                body: formData
            });
            if (cloudRes.ok) {
                const json = await cloudRes.json();
                fileUrl = json.secure_url || json.url || '';
            }
            else {
                const errText = await cloudRes.text();
                console.error('Cloudinary API error:', errText);
            }
        }
        catch (err) {
            console.warn('Cloudinary upload failed, falling back to data URI:', err);
        }
        // Fallback URL if Cloudinary upload failed
        if (!fileUrl) {
            fileUrl = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
        }
        return res.status(200).json({
            success: true,
            data: {
                url: fileUrl,
                fileName: file.originalname,
                fileSize: file.size,
                extractedText
            }
        });
    }
    catch (err) {
        console.error('Server PDF upload/parse failed:', err);
        return res.status(500).json({
            success: false,
            error: { code: 'SERVER_ERROR', message: err.message }
        });
    }
});
router.post('/image', upload.single('file'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({
                success: false,
                error: { code: 'INVALID_INPUT', message: 'No file uploaded' }
            });
        }
        // Validate the real MIME type server-side — never trust the client alone.
        if (!ALLOWED_IMAGE_MIME.includes(file.mimetype)) {
            return res.status(400).json({
                success: false,
                error: { code: 'INVALID_INPUT', message: 'Uploaded file must be a JPEG, PNG, WebP, or GIF image' }
            });
        }
        // Upload image to Cloudinary
        let fileUrl = '';
        try {
            const formData = new FormData();
            const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
            formData.append('file', blob, file.originalname);
            formData.append('api_key', CLOUDINARY_API_KEY);
            formData.append('upload_preset', 'ml_default');
            const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
                method: 'POST',
                body: formData
            });
            if (cloudRes.ok) {
                const json = await cloudRes.json();
                fileUrl = json.secure_url || json.url || '';
            }
        }
        catch (err) {
            console.warn('Cloudinary image upload failed, falling back to data URI:', err);
        }
        if (!fileUrl) {
            fileUrl = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
        }
        return res.status(200).json({
            success: true,
            data: {
                url: fileUrl,
                fileName: file.originalname,
                fileSize: file.size
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            error: { code: 'SERVER_ERROR', message: err.message }
        });
    }
});
exports.default = router;
