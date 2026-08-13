import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import db from '../db/index.js';
import { requireAuth, optionalAuth } from '../middleware/authMiddleware.js';

// Parsers for text preview extraction
import { extractTextFromPDF } from '../services/pdfParser.js';
import { extractTextFromDocx } from '../services/docxParser.js';
import { extractTextFromImage } from '../services/ocrService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads/marketplace');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Disk Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `note_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB max file size
});

/**
 * GET /api/marketplace/listings
 * Browse & search marketplace notes listings
 */
router.get('/listings', optionalAuth, (req, res) => {
  try {
    const { q, subject, minPrice, maxPrice, sortBy } = req.query;

    let query = `
      SELECT 
        l.id, l.seller_id as sellerId, l.seller_name as sellerName,
        l.title, l.description, l.subject, l.price,
        l.file_name as fileName, l.file_type as fileType,
        l.preview_text as previewText, l.purchase_count as purchaseCount,
        l.created_at as createdAt
      FROM listings l
      WHERE l.active = 1
    `;

    const params = [];

    // Filter by search query
    if (q && q.trim()) {
      query += ` AND (l.title LIKE ? OR l.description LIKE ? OR l.subject LIKE ?)`;
      const searchTerm = `%${q.trim()}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Filter by subject
    if (subject && subject !== 'All') {
      query += ` AND l.subject = ?`;
      params.push(subject);
    }

    // Filter by price range
    if (minPrice && !isNaN(parseFloat(minPrice))) {
      query += ` AND l.price >= ?`;
      params.push(parseFloat(minPrice));
    }
    if (maxPrice && !isNaN(parseFloat(maxPrice))) {
      query += ` AND l.price <= ?`;
      params.push(parseFloat(maxPrice));
    }

    // Sorting
    switch (sortBy) {
      case 'price-low':
        query += ` ORDER BY l.price ASC`;
        break;
      case 'price-high':
        query += ` ORDER BY l.price DESC`;
        break;
      case 'most-purchased':
        query += ` ORDER BY l.purchase_count DESC, l.created_at DESC`;
        break;
      case 'newest':
      default:
        query += ` ORDER BY l.created_at DESC`;
        break;
    }

    const listings = db.prepare(query).all(...params);

    // If logged in, mark listings already purchased by user
    let purchasedSet = new Set();
    if (req.user && req.user.userId) {
      const userPurchases = db.prepare('SELECT listing_id FROM transactions WHERE buyer_id = ?').all(req.user.userId);
      userPurchases.forEach((p) => purchasedSet.add(p.listing_id));
    }

    const formattedListings = listings.map((item) => ({
      ...item,
      isOwned: req.user ? item.sellerId === req.user.userId : false,
      isPurchased: purchasedSet.has(item.id)
    }));

    return res.json({
      success: true,
      listings: formattedListings
    });

  } catch (error) {
    console.error('Fetch listings error:', error);
    return res.status(500).json({ error: 'Failed to fetch notes marketplace listings' });
  }
});

/**
 * GET /api/marketplace/listings/:id
 * Get single listing details with preview excerpt
 */
router.get('/listings/:id', optionalAuth, (req, res) => {
  try {
    const listingId = req.params.id;

    const listing = db.prepare(`
      SELECT 
        l.id, l.seller_id as sellerId, l.seller_name as sellerName,
        l.title, l.description, l.subject, l.price,
        l.file_name as fileName, l.file_type as fileType,
        l.preview_text as previewText, l.purchase_count as purchaseCount,
        l.active, l.created_at as createdAt
      FROM listings l
      WHERE l.id = ?
    `).get(listingId);

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    let isPurchased = false;
    let isOwned = false;

    if (req.user && req.user.userId) {
      isOwned = listing.sellerId === req.user.userId;
      const tx = db.prepare('SELECT id FROM transactions WHERE listing_id = ? AND buyer_id = ?').get(listingId, req.user.userId);
      isPurchased = !!tx;
    }

    return res.json({
      success: true,
      listing: {
        ...listing,
        isOwned,
        isPurchased
      }
    });

  } catch (error) {
    console.error('Fetch listing detail error:', error);
    return res.status(500).json({ error: 'Failed to fetch listing detail' });
  }
});

/**
 * POST /api/marketplace/listings
 * Create a new notes listing (Sell notes)
 * Enforces price between ₱20.00 and ₱50.00
 */
router.post('/listings', requireAuth, upload.single('file'), async (req, res) => {
  try {
    const sellerId = req.user.userId;
    const sellerName = req.user.name;

    const { title, description, subject, price: rawPrice, textContent } = req.body;
    const price = parseFloat(rawPrice);

    // Enforce ₱20.00 to ₱50.00 price range
    if (isNaN(price) || price < 20 || price > 50) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path); // Clean up uploaded file
      }
      return res.status(400).json({
        error: 'Price must be between ₱20.00 and ₱50.00.'
      });
    }

    if (!title || !title.trim()) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Listing title is required.' });
    }

    if (!description || !description.trim()) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Listing description is required.' });
    }

    let filePath = '';
    let fileName = '';
    let fileType = 'text';
    let extractedText = '';

    // Handle file upload or raw text notes
    if (req.file) {
      filePath = req.file.path;
      fileName = req.file.originalname;
      const ext = path.extname(fileName).toLowerCase().replace('.', '');
      fileType = ext;
      try {
        const fileBuffer = fs.readFileSync(filePath);
        if (['pdf', 'application/pdf'].includes(ext)) {
          const parsed = await extractTextFromPDF(fileBuffer);
          extractedText = parsed.text;
        } else if (['docx'].includes(ext)) {
          const parsed = await extractTextFromDocx(fileBuffer);
          extractedText = parsed.text;
        } else if (['jpg', 'jpeg', 'png', 'webp', 'bmp'].includes(ext)) {
          const parsed = await extractTextFromImage(fileBuffer);
          extractedText = parsed.text;
        }
      } catch (parseErr) {
        console.warn('Could not extract text preview from file:', parseErr.message);
      }
    } else if (textContent && textContent.trim()) {
      extractedText = textContent.trim();
      fileName = `${title.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
      fileType = 'txt';
      const textFileName = `note_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.txt`;
      filePath = path.join(uploadDir, textFileName);
      fs.writeFileSync(filePath, extractedText, 'utf8');
    } else {
      return res.status(400).json({ error: 'Please upload a note file (PDF, DOCX, Image) or provide text content.' });
    }

    // Generate preview excerpt (first 350 chars) to protect seller's full work
    const previewText = extractedText.trim()
      ? extractedText.trim().substring(0, 350) + (extractedText.length > 350 ? '...' : '')
      : 'Preview unavailable for this note format.';

    const listingId = `lst_${crypto.randomUUID()}`;

    db.prepare(`
      INSERT INTO listings (
        id, seller_id, seller_name, title, description, subject, price, 
        file_path, file_name, file_type, preview_text, active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      listingId,
      sellerId,
      sellerName,
      title.trim(),
      description.trim(),
      subject || 'General Study',
      price,
      filePath,
      fileName,
      fileType,
      previewText
    );

    return res.status(201).json({
      success: true,
      message: 'Your study notes have been listed for sale on the Quokka Marketplace!',
      listingId
    });

  } catch (error) {
    console.error('Create listing error:', error);
    return res.status(500).json({ error: 'Failed to create notes listing. Please try again.' });
  }
});

/**
 * POST /api/marketplace/listings/:id/buy
 * Purchase a notes listing (Mocked Payment Gateway)
 * Quokka 20% commission calculation:
 * commission_amount = price * 0.20
 * seller_payout = price * 0.80
 */
router.post('/listings/:id/buy', requireAuth, (req, res) => {
  try {
    const buyerId = req.user.userId;
    const listingId = req.params.id;

    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.seller_id === buyerId) {
      return res.status(400).json({ error: 'You cannot purchase your own listing.' });
    }

    // Check if already purchased
    const existingTx = db.prepare('SELECT id FROM transactions WHERE listing_id = ? AND buyer_id = ?').get(listingId, buyerId);
    if (existingTx) {
      return res.json({
        success: true,
        message: 'You have already purchased this note.',
        transactionId: existingTx.id,
        downloadUrl: `/api/marketplace/download/${listingId}`
      });
    }

    // TODO: integrate real payment gateway (e.g. GCash, PayMongo)
    console.log('\n==================================================');
    console.log('💳 MOCKED PAYMENT GATEWAY PROCESS');
    console.log(`Buyer: ${req.user.name} (${buyerId})`);
    console.log(`Item: ${listing.title} (₱${listing.price.toFixed(2)})`);
    console.log('Status: PAYMENT APPROVED (MOCK)');
    console.log('==================================================\n');

    const totalPrice = listing.price;
    const commissionAmount = Math.round(totalPrice * 0.20 * 100) / 100;
    const sellerPayout = Math.round(totalPrice * 0.80 * 100) / 100;
    const txId = `tx_${crypto.randomUUID()}`;

    // Record Transaction
    db.prepare(`
      INSERT INTO transactions (id, listing_id, buyer_id, seller_id, total_price, commission_amount, seller_payout)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(txId, listingId, buyerId, listing.seller_id, totalPrice, commissionAmount, sellerPayout);

    // Update purchase count
    db.prepare('UPDATE listings SET purchase_count = purchase_count + 1 WHERE id = ?').run(listingId);

    return res.status(201).json({
      success: true,
      message: `Successfully purchased "${listing.title}" for ₱${totalPrice.toFixed(2)}!`,
      transactionId: txId,
      downloadUrl: `/api/marketplace/download/${listingId}`
    });

  } catch (error) {
    console.error('Purchase listing error:', error);
    return res.status(500).json({ error: 'Failed to process purchase' });
  }
});

/**
 * GET /api/marketplace/download/:id
 * Secure Download for purchased or owned notes
 */
router.get('/download/:id', requireAuth, (req, res) => {
  try {
    const userId = req.user.userId;
    const listingId = req.params.id;

    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    // User must be seller OR buyer with transaction record
    const isSeller = listing.seller_id === userId;
    const tx = db.prepare('SELECT id FROM transactions WHERE listing_id = ? AND buyer_id = ?').get(listingId, userId);

    if (!isSeller && !tx) {
      return res.status(403).json({ error: 'You must purchase this note before downloading.' });
    }

    if (!fs.existsSync(listing.file_path)) {
      return res.status(404).json({ error: 'File no longer exists on server.' });
    }

    return res.download(listing.file_path, listing.file_name);

  } catch (error) {
    console.error('Download file error:', error);
    return res.status(500).json({ error: 'Failed to download file' });
  }
});

/**
 * GET /api/marketplace/my-listings
 * Seller View: My listed notes & earnings breakdown
 */
router.get('/my-listings', requireAuth, (req, res) => {
  try {
    const sellerId = req.user.userId;

    const listings = db.prepare(`
      SELECT 
        l.id, l.title, l.description, l.subject, l.price,
        l.file_name as fileName, l.file_type as fileType,
        l.purchase_count as purchaseCount, l.active, l.created_at as createdAt,
        COALESCE(SUM(t.seller_payout), 0) as totalEarned
      FROM listings l
      LEFT JOIN transactions t ON t.listing_id = l.id
      WHERE l.seller_id = ?
      GROUP BY l.id
      ORDER BY l.created_at DESC
    `).all(sellerId);

    // Calculate seller totals
    let grandTotalEarned = 0;
    let totalSalesCount = 0;

    listings.forEach((item) => {
      grandTotalEarned += item.totalEarned;
      totalSalesCount += item.purchaseCount;
    });

    return res.json({
      success: true,
      summary: {
        totalListings: listings.length,
        totalSalesCount,
        grandTotalEarned: Math.round(grandTotalEarned * 100) / 100,
        quokkaCommissionRate: '20%',
        sellerPayoutRate: '80%'
      },
      listings
    });

  } catch (error) {
    console.error('Fetch my listings error:', error);
    return res.status(500).json({ error: 'Failed to fetch your listings' });
  }
});

/**
 * PUT /api/marketplace/my-listings/:id
 * Edit listing price (₱20-₱50), title, description, or status
 */
router.put('/my-listings/:id', requireAuth, (req, res) => {
  try {
    const sellerId = req.user.userId;
    const listingId = req.params.id;
    const { title, description, subject, price: rawPrice, active } = req.body;

    const listing = db.prepare('SELECT * FROM listings WHERE id = ? AND seller_id = ?').get(listingId, sellerId);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found or unauthorized' });
    }

    let newPrice = listing.price;
    if (rawPrice !== undefined) {
      const price = parseFloat(rawPrice);
      if (isNaN(price) || price < 20 || price > 50) {
        return res.status(400).json({ error: 'Price must be between ₱20.00 and ₱50.00.' });
      }
      newPrice = price;
    }

    db.prepare(`
      UPDATE listings 
      SET title = ?, description = ?, subject = ?, price = ?, active = ?
      WHERE id = ? AND seller_id = ?
    `).run(
      title || listing.title,
      description || listing.description,
      subject || listing.subject,
      newPrice,
      active !== undefined ? (active ? 1 : 0) : listing.active,
      listingId,
      sellerId
    );

    return res.json({
      success: true,
      message: 'Listing updated successfully.'
    });

  } catch (error) {
    console.error('Update listing error:', error);
    return res.status(500).json({ error: 'Failed to update listing' });
  }
});

/**
 * DELETE /api/marketplace/my-listings/:id
 * Delete or deactivate listing
 */
router.delete('/my-listings/:id', requireAuth, (req, res) => {
  try {
    const sellerId = req.user.userId;
    const listingId = req.params.id;

    const result = db.prepare('DELETE FROM listings WHERE id = ? AND seller_id = ?').run(listingId, sellerId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Listing not found or unauthorized' });
    }

    return res.json({
      success: true,
      message: 'Listing deleted successfully.'
    });

  } catch (error) {
    console.error('Delete listing error:', error);
    return res.status(500).json({ error: 'Failed to delete listing' });
  }
});

/**
 * GET /api/marketplace/my-purchases
 * Buyer View: Notes purchased by logged-in user
 */
router.get('/my-purchases', requireAuth, (req, res) => {
  try {
    const buyerId = req.user.userId;

    const purchases = db.prepare(`
      SELECT 
        t.id as transactionId, t.total_price as pricePaid, t.created_at as purchasedAt,
        l.id as listingId, l.title, l.description, l.subject, l.seller_name as sellerName,
        l.file_name as fileName, l.file_type as fileType
      FROM transactions t
      JOIN listings l ON l.id = t.listing_id
      WHERE t.buyer_id = ?
      ORDER BY t.created_at DESC
    `).all(buyerId);

    const formattedPurchases = purchases.map((p) => ({
      ...p,
      downloadUrl: `/api/marketplace/download/${p.listingId}`
    }));

    return res.json({
      success: true,
      purchases: formattedPurchases
    });

  } catch (error) {
    console.error('Fetch my purchases error:', error);
    return res.status(500).json({ error: 'Failed to fetch your purchases' });
  }
});

export default router;
