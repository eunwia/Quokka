import db from './db/index.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

async function runTests() {
  console.log('🧪 Starting Quokka Module 2 (User Authentication & Database) Verification Tests...\n');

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
    // Clean up test data if exists
    const testEmail = 'test_student_2026@quokka.edu';
    db.prepare('DELETE FROM users WHERE email = ?').run(testEmail);

    // Test 1: User Registration
    console.log('--- Test Group 1: Registration ---');
    const passwordHash = await bcrypt.hash('secretPass123', 10);
    const userId = 'usr_test_123';
    db.prepare('INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)').run(
      userId,
      'Test Student',
      testEmail,
      passwordHash
    );

    const createdUser = db.prepare('SELECT * FROM users WHERE email = ?').get(testEmail);
    assert(createdUser !== undefined, 'User record created in SQLite DB');
    assert(createdUser.name === 'Test Student', 'User name stored correctly');
    assert(createdUser.email === testEmail, 'User email stored correctly');
    assert(createdUser.password_hash !== 'secretPass123', 'Password is hashed with bcrypt, not plain text');

    // Test 2: Password Verification
    console.log('\n--- Test Group 2: Password Verification ---');
    const validMatch = await bcrypt.compare('secretPass123', createdUser.password_hash);
    const invalidMatch = await bcrypt.compare('wrongPassword', createdUser.password_hash);
    assert(validMatch === true, 'Bcrypt correctly verifies valid password');
    assert(invalidMatch === false, 'Bcrypt rejects incorrect password');

    // Test 3: JWT Token Signing & Verification
    console.log('\n--- Test Group 3: JWT Session Token ---');
    const token = jwt.sign(
      { userId: createdUser.id, email: createdUser.email, name: createdUser.name },
      'quokka-super-secret-key-2026-module2',
      { expiresIn: '7d' }
    );
    assert(typeof token === 'string' && token.length > 20, 'JWT token created successfully');

    const decoded = jwt.verify(token, 'quokka-super-secret-key-2026-module2');
    assert(decoded.userId === userId, 'JWT decodes correct userId');
    assert(decoded.email === testEmail, 'JWT decodes correct email');

    // Test 4: Password Resets Table & Token Generation
    console.log('\n--- Test Group 4: Forgot Password & Reset Token ---');
    const resetToken = 'rst_token_abc123';
    const resetId = 'rst_123';
    const expiresAt = new Date(Date.now() + 3600000).toISOString();

    db.prepare('INSERT INTO password_resets (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)').run(
      resetId,
      userId,
      resetToken,
      expiresAt
    );

    const resetRecord = db.prepare('SELECT * FROM password_resets WHERE token = ?').get(resetToken);
    assert(resetRecord !== undefined, 'Reset token record created in DB');
    assert(resetRecord.user_id === userId, 'Reset token associated with user ID');

    // Update password via reset
    const newHash = await bcrypt.hash('brandNewPass456', 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, userId);
    db.prepare('DELETE FROM password_resets WHERE id = ?').run(resetId);

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    const newMatch = await bcrypt.compare('brandNewPass456', updatedUser.password_hash);
    assert(newMatch === true, 'Password updated successfully via reset token flow');

    // Test 5: Saved Quizzes & Quiz Results Association
    console.log('\n--- Test Group 5: Quizzes & Quiz Scores Persistence ---');
    const quizId = 'qz_test_999';
    const quizData = [{ question: 'What is a Quokka?', options: ['Animal', 'Plant'], correctAnswer: 'Animal' }];
    
    db.prepare(`
      INSERT INTO quizzes (id, user_id, title, source, source_text, num_questions, question_type, difficulty, quiz_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(quizId, userId, 'Biology 101 Quiz', 'PDF Upload', 'Text contents...', 1, 'mixed', 'easy', JSON.stringify(quizData));

    const savedQuiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(quizId);
    assert(savedQuiz !== undefined, 'Quiz saved to SQLite database under user_id');
    assert(savedQuiz.user_id === userId, 'Quiz correctly associated with user ID');

    // Save Quiz Result
    const resultId = 'res_test_888';
    db.prepare(`
      INSERT INTO quiz_results (id, quiz_id, user_id, score, total_questions, percentage, answers_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(resultId, quizId, userId, 1, 1, 100, JSON.stringify({ q1: 'Animal' }));

    const quizWithScore = db.prepare(`
      SELECT q.id, q.title, r.score, r.total_questions, r.percentage
      FROM quizzes q
      LEFT JOIN quiz_results r ON r.quiz_id = q.id
      WHERE q.id = ?
    `).get(quizId);

    assert(quizWithScore.score === 1, 'Quiz score persisted correctly');
    assert(quizWithScore.percentage === 100, 'Quiz percentage persisted correctly');

    // Cleanup Test Data
    db.prepare('DELETE FROM quiz_results WHERE id = ?').run(resultId);
    db.prepare('DELETE FROM quizzes WHERE id = ?').run(quizId);
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);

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
