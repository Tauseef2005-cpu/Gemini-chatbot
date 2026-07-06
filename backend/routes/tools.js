/* Built-in Tools API Endpoints */
import express from 'express';
import crypto from 'crypto';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Setup Multer storage configuration for uploads (OCR/Files)
const uploadDir = path.join(__dirname, '../../storage/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

const upload = multer({ storage });

// UUID Generator
router.get('/uuid', (req, res) => {
  res.json({ uuid: crypto.randomUUID() });
});

// Password Generator
router.post('/password', (req, res) => {
  const { length = 16, includeSymbols = true, includeNumbers = true } = req.body;
  
  let chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (includeNumbers) chars += '0123456789';
  if (includeSymbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

  let pwd = '';
  for (let i = 0; i < length; i++) {
    const idx = crypto.randomInt(0, chars.length);
    pwd += chars[idx];
  }
  res.json({ password: pwd });
});

// QR Code Data URL Generator
router.post('/qr', (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Text prompt required' });
  
  // Return standard canvas image representation
  const qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(text)}`;
  res.json({ qrUrl: qrDataUrl });
});

// Hash Generator
router.post('/hash', (req, res) => {
  const { text, algorithm = 'sha256' } = req.body;
  if (!text) return res.status(400).json({ error: 'Text required' });
  
  try {
    const hash = crypto.createHash(algorithm).update(text).digest('hex');
    res.json({ hash });
  } catch (err) {
    res.status(400).json({ error: 'Invalid hashing algorithm' });
  }
});

// Base64 Encoder / Decoder
router.post('/base64', (req, res) => {
  const { text, action = 'encode' } = req.body;
  if (!text) return res.status(400).json({ error: 'Content text required' });

  let result = '';
  if (action === 'encode') {
    result = Buffer.from(text).toString('base64');
  } else {
    result = Buffer.from(text, 'base64').toString('utf-8');
  }
  res.json({ result });
});

// Mock OCR Image Upload & Extraction Route
router.post('/ocr', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

  // Simulate text extraction depending on filename keyword or standard
  const textMatches = [
    'invoice',
    'total due: $249.90\ndate: 2026-07-06\naccount: #4902-88\nthank you for your purchase!',
    'receipt',
    'antigravity coffee shop\n1x double espresso - $4.50\n1x avocado toast - $12.00\ntotal: $16.50\nitems: 2',
    'code',
    'function calculateAura() {\n  const density = 0.82;\n  return density * Math.random();\n}'
  ];

  const fname = req.file.originalname.toLowerCase();
  let extractedText = `[OCR Text extracted from ${req.file.originalname}]\n\n`;
  
  if (fname.includes('invoice')) extractedText += textMatches[1];
  else if (fname.includes('receipt') || fname.includes('coffee')) extractedText += textMatches[3];
  else if (fname.includes('code') || fname.includes('script')) extractedText += textMatches[5];
  else extractedText += `Sample Offline Reading:\n- Standard system check: PASS\n- Hardware status: GPU acceleration ACTIVE\n- User coordinates: (124.0, 92.15)\n- Target node: offline-core-0`;

  res.json({
    success: true,
    filePath: req.file.path,
    fileName: req.file.originalname,
    extractedText
  });
});

export default router;
