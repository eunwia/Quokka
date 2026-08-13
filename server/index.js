import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import cookieParser from 'cookie-parser';

import parseRoutes from './routes/parse.js';
import quizRoutes from './routes/quiz.js';
import authRoutes from './routes/auth.js';
import userQuizRoutes from './routes/userQuizzes.js';
import marketplaceRoutes from './routes/marketplace.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Quokka AI Study Quiz Generator API is running!' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/parse', parseRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/user-quizzes', userQuizRoutes);
app.use('/api/marketplace', marketplaceRoutes);

// Serve static frontend files if built in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🦘 Quokka Backend Express server running on port http://localhost:${PORT}`);
});
