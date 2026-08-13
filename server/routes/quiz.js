import express from 'express';
import { generateQuizFromText } from '../services/aiQuizService.js';

const router = express.Router();

/**
 * POST /api/quiz/generate
 * Generates quiz JSON using AI or fallback generator
 */
router.post('/generate', async (req, res) => {
  try {
    const { text, numQuestions, questionType, difficulty } = req.body;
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

    return res.json({
      success: true,
      quiz: quizData
    });

  } catch (error) {
    console.error('Quiz generation error:', error);
    return res.status(500).json({
      error: error.message || 'An unexpected error occurred while generating your quiz. Please try again.'
    });
  }
});

export default router;
