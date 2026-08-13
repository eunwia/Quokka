import express from 'express';
import crypto from 'crypto';
import db from '../db/index.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes in this file require authentication
router.use(requireAuth);

/**
 * GET /api/user-quizzes
 * Get all quizzes for logged-in user with their latest score
 */
router.get('/', (req, res) => {
  try {
    const userId = req.user.userId;

    const quizzes = db.prepare(`
      SELECT 
        q.id, 
        q.title, 
        q.source, 
        q.num_questions as numQuestions, 
        q.question_type as questionType, 
        q.difficulty, 
        q.created_at as createdAt,
        r.score, 
        r.total_questions as totalQuestions, 
        r.percentage, 
        r.created_at as lastTakenAt
      FROM quizzes q
      LEFT JOIN quiz_results r ON r.quiz_id = q.id 
        AND r.created_at = (SELECT MAX(created_at) FROM quiz_results WHERE quiz_id = q.id)
      WHERE q.user_id = ?
      ORDER BY q.created_at DESC
    `).all(userId);

    return res.json({
      success: true,
      quizzes
    });

  } catch (error) {
    console.error('Fetch user quizzes error:', error);
    return res.status(500).json({ error: 'Failed to fetch your saved quizzes.' });
  }
});

/**
 * GET /api/user-quizzes/:id
 * Fetch a specific saved quiz with full questions and previous results
 */
router.get('/:id', (req, res) => {
  try {
    const userId = req.user.userId;
    const quizId = req.params.id;

    const quizRow = db.prepare(`
      SELECT * FROM quizzes WHERE id = ? AND user_id = ?
    `).get(quizId, userId);

    if (!quizRow) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const latestResult = db.prepare(`
      SELECT score, total_questions, percentage, answers_json, created_at
      FROM quiz_results 
      WHERE quiz_id = ? AND user_id = ?
      ORDER BY created_at DESC
      LIMIT 1
    `).get(quizId, userId);

    return res.json({
      success: true,
      quiz: {
        id: quizRow.id,
        title: quizRow.title,
        source: quizRow.source,
        sourceText: quizRow.source_text,
        numQuestions: quizRow.num_questions,
        questionType: quizRow.question_type,
        difficulty: quizRow.difficulty,
        questions: JSON.parse(quizRow.quiz_json),
        createdAt: quizRow.created_at,
        latestResult: latestResult ? {
          score: latestResult.score,
          totalQuestions: latestResult.total_questions,
          percentage: latestResult.percentage,
          answers: JSON.parse(latestResult.answers_json),
          takenAt: latestResult.created_at
        } : null
      }
    });

  } catch (error) {
    console.error('Fetch quiz detail error:', error);
    return res.status(500).json({ error: 'Failed to fetch quiz details.' });
  }
});

/**
 * POST /api/user-quizzes/save
 * Save a generated quiz for logged-in user
 */
router.post('/save', (req, res) => {
  try {
    const userId = req.user.userId;
    const { title, source, sourceText, numQuestions, questionType, difficulty, quiz } = req.body;

    if (!quiz || !Array.isArray(quiz) || quiz.length === 0) {
      return res.status(400).json({ error: 'Quiz data is required to save.' });
    }

    const quizId = `qz_${crypto.randomUUID()}`;
    const quizTitle = title || quiz[0]?.question?.substring(0, 40) + '...' || 'Untitled Study Quiz';

    db.prepare(`
      INSERT INTO quizzes (id, user_id, title, source, source_text, num_questions, question_type, difficulty, quiz_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      quizId,
      userId,
      quizTitle,
      source || 'Direct Input',
      sourceText || '',
      numQuestions || quiz.length,
      questionType || 'mixed',
      difficulty || 'medium',
      JSON.stringify(quiz)
    );

    return res.status(201).json({
      success: true,
      message: 'Quiz saved successfully to your dashboard!',
      quizId,
      title: quizTitle
    });

  } catch (error) {
    console.error('Save quiz error:', error);
    return res.status(500).json({ error: 'Failed to save quiz.' });
  }
});

/**
 * POST /api/user-quizzes/:id/results
 * Save quiz results (score & answers)
 */
router.post('/:id/results', (req, res) => {
  try {
    const userId = req.user.userId;
    const quizId = req.params.id;
    const { score, totalQuestions, percentage, answers } = req.body;

    // Verify quiz ownership
    const quizRow = db.prepare('SELECT id FROM quizzes WHERE id = ? AND user_id = ?').get(quizId, userId);
    if (!quizRow) {
      return res.status(404).json({ error: 'Quiz not found or unauthorized' });
    }

    const resultId = `res_${crypto.randomUUID()}`;

    db.prepare(`
      INSERT INTO quiz_results (id, quiz_id, user_id, score, total_questions, percentage, answers_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      resultId,
      quizId,
      userId,
      score || 0,
      totalQuestions || 0,
      percentage || 0,
      JSON.stringify(answers || {})
    );

    return res.status(201).json({
      success: true,
      message: 'Quiz score saved successfully!',
      resultId
    });

  } catch (error) {
    console.error('Save quiz result error:', error);
    return res.status(500).json({ error: 'Failed to save quiz result.' });
  }
});

/**
 * DELETE /api/user-quizzes/:id
 * Delete a saved quiz
 */
router.delete('/:id', (req, res) => {
  try {
    const userId = req.user.userId;
    const quizId = req.params.id;

    const result = db.prepare('DELETE FROM quizzes WHERE id = ? AND user_id = ?').run(quizId, userId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Quiz not found or already deleted' });
    }

    return res.json({
      success: true,
      message: 'Quiz deleted successfully.'
    });

  } catch (error) {
    console.error('Delete quiz error:', error);
    return res.status(500).json({ error: 'Failed to delete quiz.' });
  }
});

export default router;
