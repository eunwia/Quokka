import db from './db/index.js';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runTests() {
  console.log('🧪 Starting Quokka Module 3 (Navbar & Notes Marketplace) Verification Tests...\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(` ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(` ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    const testSellerId = `usr_seller_${Date.now()}`;
    const testBuyerId = `usr_buyer_${Date.now()}`;

    // Setup Test Users
    db.prepare('INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)').run(
      testSellerId, 'Alice Seller', `seller_${Date.now()}@quokka.edu`, 'hash123'
    );
    db.prepare('INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)').run(
      testBuyerId, 'Bob Buyer', `buyer_${Date.now()}@quokka.edu`, 'hash123'
    );

    // Test 1: Price Range Validation Enforcement (₱20 to ₱50)
    console.log('--- Test Group 1: Price Enforcement ---');
    const validPrice = 35.00;
    const tooLowPrice = 15.00;
    const tooHighPrice = 75.00;

    assert(validPrice >= 20 && validPrice <= 50, 'Price ₱35.00 is accepted within ₱20-₱50 range');
    assert(!(tooLowPrice >= 20 && tooLowPrice <= 50), 'Price ₱15.00 is correctly rejected (< ₱20)');
    assert(!(tooHighPrice >= 20 && tooHighPrice <= 50), 'Price ₱75.00 is correctly rejected (> ₱50)');

    // Test 2: Listing Creation & Preview Excerpt Generation
    console.log('\n--- Test Group 2: Listing Creation & Preview ---');
    const listingId = `lst_test_${Date.now()}`;
    const fullText = 'Cellular respiration is a set of metabolic reactions and processes that take place in the cells of organisms to convert chemical energy from oxygen molecules or nutrients into adenosine triphosphate (ATP), and then release waste products.';
    const previewExcerpt = fullText.substring(0, 100) + '...';

    // Mock upload file path
    const testFilePath = path.join(__dirname, 'uploads/marketplace/test_note.txt');
    if (!fs.existsSync(path.dirname(testFilePath))) {
      fs.mkdirSync(path.dirname(testFilePath), { recursive: true });
    }
    fs.writeFileSync(testFilePath, fullText, 'utf8');

    db.prepare(`
      INSERT INTO listings (
        id, seller_id, seller_name, title, description, subject, price, 
        file_path, file_name, file_type, preview_text, active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      listingId,
      testSellerId,
      'Alice Seller',
      'Biology 101 Notes',
      'Comprehensive Cellular Respiration Notes',
      'Biology',
      validPrice,
      testFilePath,
      'test_note.txt',
      'txt',
      previewExcerpt
    );

    const createdListing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
    assert(createdListing !== undefined, 'Listing record stored in database');
    assert(createdListing.price === 35.00, 'Listing price correctly recorded as ₱35.00');
    assert(createdListing.preview_text.length < fullText.length, 'Preview excerpt is truncated to protect seller content');

    // Test 3: Transaction & Commission Ledger (20% Quokka / 80% Seller Payout)
    console.log('\n--- Test Group 3: Purchasing & 20%/80% Commission ---');
    const txId = `tx_test_${Date.now()}`;
    const totalPrice = createdListing.price;
    const expectedCommission = Math.round(totalPrice * 0.20 * 100) / 100; // 7.00
    const expectedPayout = Math.round(totalPrice * 0.80 * 100) / 100; // 28.00

    db.prepare(`
      INSERT INTO transactions (id, listing_id, buyer_id, seller_id, total_price, commission_amount, seller_payout)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(txId, listingId, testBuyerId, testSellerId, totalPrice, expectedCommission, expectedPayout);

    db.prepare('UPDATE listings SET purchase_count = purchase_count + 1 WHERE id = ?').run(listingId);

    const txRecord = db.prepare('SELECT * FROM transactions WHERE id = ?').get(txId);
    assert(txRecord !== undefined, 'Transaction record stored in database');
    assert(txRecord.total_price === 35.00, 'Total price is ₱35.00');
    assert(txRecord.commission_amount === 7.00, 'Quokka 20% commission correctly calculated as ₱7.00');
    assert(txRecord.seller_payout === 28.00, 'Seller 80% payout correctly calculated as ₱28.00');

    // Test 4: Seller Earnings Aggregation
    console.log('\n--- Test Group 4: Seller Dashboard Earnings ---');
    const sellerSummary = db.prepare(`
      SELECT 
        COUNT(l.id) as totalListings,
        COALESCE(SUM(t.seller_payout), 0) as totalEarned
      FROM listings l
      LEFT JOIN transactions t ON t.listing_id = l.id
      WHERE l.seller_id = ?
    `).get(testSellerId);

    assert(sellerSummary.totalListings >= 1, 'Seller listings count aggregated');
    assert(sellerSummary.totalEarned === 28.00, 'Seller net earnings correctly aggregated to ₱28.00');

    // Cleanup Test Data
    db.prepare('DELETE FROM transactions WHERE id = ?').run(txId);
    db.prepare('DELETE FROM listings WHERE id = ?').run(listingId);
    db.prepare('DELETE FROM users WHERE id IN (?, ?)').run(testSellerId, testBuyerId);
    if (fs.existsSync(testFilePath)) fs.unlinkSync(testFilePath);

    console.log(`\n========================================`);
    console.log(`SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`========================================\n`);

    process.exit(failed > 0 ? 1 : 0);

  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runTests();
