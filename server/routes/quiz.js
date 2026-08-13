import express from 'express';
import crypto from 'crypto';
import db from '../db/index.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { generateQuizFromText } from '../services/aiQuizService.js';

const router = express.Router();

/**
 * POST /api/quiz/generate
 * Generates quiz JSON using AI or fallback generator
 */
router.post('/generate', optionalAuth, async (req, res) => {
  try {
    const { text, source, title, numQuestions, questionType, difficulty } = req.body;
    const userApiKey = req.headers['x-anthropic-api-key'] || null;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text content is required to generate a quiz.' });
    }

    const quizData = await generateQuizFromText({
      text,
      numQuestions: parseInt(numQuestions) || 5,
      questionType: questionType || 'mixed',
      difficulty: difficulty || 'medium',
      userApiKey
    });

    // Normalize quiz data structure
    let questionsList = [];
    let generatedTitle = title || '';
    let generatedSummary = 'Answer all questions to test your knowledge.';

    if (Array.isArray(quizData)) {
      questionsList = quizData;
    } else if (quizData && Array.isArray(quizData.questions)) {
      questionsList = quizData.questions;
      if (quizData.quizTitle) generatedTitle = quizData.quizTitle;
      if (quizData.summary) generatedSummary = quizData.summary;
    }

    if (!generatedTitle) {
      generatedTitle = questionsList[0]?.question?.substring(0, 45) + '...' || 'Untitled Study Quiz';
    }

    let savedQuizId = null;
    if (req.user && req.user.userId && questionsList.length > 0) {
      savedQuizId = `qz_${crypto.randomUUID()}`;

      try {
        db.prepare(`
          INSERT INTO quizzes (id, user_id, title, source, source_text, num_questions, question_type, difficulty, quiz_json)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          savedQuizId,
          req.user.userId,
          generatedTitle,
          source || 'Uploaded Material',
          text,
          questionsList.length,
          questionType || 'mixed',
          difficulty || 'medium',
          JSON.stringify(questionsList)
        );
      } catch (dbErr) {
        console.error('Failed auto-saving quiz to user account:', dbErr);
      }
    }

    return res.json({
      success: true,
      quiz: questionsList,
      title: generatedTitle,
      summary: generatedSummary,
      quizId: savedQuizId
    });

  } catch (error) {
    console.error('Quiz generation error:', error);
    return res.status(500).json({
      error: error.message || 'An unexpected error occurred while generating your quiz. Please try again.'
    });
  }
});

export default router;
