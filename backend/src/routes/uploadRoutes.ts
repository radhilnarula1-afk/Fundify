import { Router, Request, Response } from 'express';
import multer from 'multer';
import { PDFParse } from 'pdf-parse';
import { requireAuth } from '../middleware/authContext.js';

const router = Router();

// Server-side size cap: 25MB (covers pitch decks and images)
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_UPLOAD_BYTES } });

const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || '';
const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'fundify';

router.post('/pdf', requireAuth, upload.single('file'), async (req: Request, res: Response) => {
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
      const parser = new PDFParse({ data: file.buffer });
      const result = await parser.getText();
      await parser.destroy();
      extractedText = result.text || '';
      // Clean up whitespace and excessive line endings
      extractedText = extractedText.replace(/\s+/g, ' ').trim();
    } catch (err: any) {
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
        const json: any = await cloudRes.json();
        fileUrl = json.secure_url || json.url || '';
      } else {
        const errText = await cloudRes.text();
        console.error('Cloudinary API error:', errText);
      }
    } catch (err: any) {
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

  } catch (err: any) {
    console.error('Server PDF upload/parse failed:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: err.message }
    });
  }
});

router.post('/image', requireAuth, upload.single('file'), async (req: Request, res: Response) => {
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
        const json: any = await cloudRes.json();
        fileUrl = json.secure_url || json.url || '';
      }
    } catch (err) {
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

  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: err.message }
    });
  }
});

export default router;
