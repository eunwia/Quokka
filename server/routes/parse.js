import express from 'express';
import multer from 'multer';
import path from 'path';

import { extractTextFromPDF } from '../services/pdfParser.js';
import { extractTextFromDocx } from '../services/docxParser.js';
import { extractTextFromImage } from '../services/ocrService.js';

const router = express.Router();

// Multer in-memory storage configuration
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 } // 15 MB limit
});

/**
 * POST /api/parse/file
 * Handles file uploads (PDF, DOCX, Image) and extracts text
 */
router.post('/file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Please select a file.' });
    }

    const { originalname, buffer, mimetype } = req.file;
    const ext = path.extname(originalname).toLowerCase();
    
    let extractedText = '';
    let fileType = '';
    let meta = {};

    if (ext === '.pdf' || mimetype === 'application/pdf') {
      fileType = 'PDF';
      const result = await extractTextFromPDF(buffer);
      extractedText = result.text;
      meta = { pages: result.pages };
    } else if (ext === '.docx' || mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      fileType = 'Word Document';
      const result = await extractTextFromDocx(buffer);
      extractedText = result.text;
    } else if (['.jpg', '.jpeg', '.png', '.webp', '.bmp'].includes(ext) || mimetype.startsWith('image/')) {
      fileType = 'Image (OCR)';
      const result = await extractTextFromImage(buffer);
      extractedText = result.text;
      meta = { confidence: result.confidence };
    } else {
      return res.status(400).json({ 
        error: `Unsupported file type "${ext}". Supported formats are PDF, DOCX, and images (JPG, PNG, WEBP).` 
      });
    }

    return res.json({
      success: true,
      filename: originalname,
      fileType,
      charCount: extractedText.length,
      text: extractedText,
      meta
    });

  } catch (error) {
    console.error('File parsing error:', error);
    return res.status(422).json({
      error: error.message || 'Failed to process file. Please ensure the file is not corrupted.'
    });
  }
});

export default router;
