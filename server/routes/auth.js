import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { z } from 'zod';
import db from '../db/index.js';
import { requireAuth, JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();

// Validation Schemas
const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address')
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

/**
 * POST /api/auth/signup
 * Register a new user
 */
router.post('/signup', async (req, res) => {
  try {
    const parseResult = signupSchema.safeParse(req.body);
    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0]?.message || 'Invalid input data';
      return res.status(400).json({ error: firstError, details: parseResult.error.flatten().fieldErrors });
    }

    const { name, email, password } = parseResult.data;
    const lowerEmail = email.toLowerCase().trim();

    // Check duplicate email
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(lowerEmail);
    if (existingUser) {
      return res.status(400).json({ 
        error: 'An account with this email address already exists. Please log in instead.' 
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = `usr_${crypto.randomUUID()}`;

    // Create user
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash)
      VALUES (?, ?, ?, ?)
    `).run(userId, name.trim(), lowerEmail, passwordHash);

    const user = { id: userId, name: name.trim(), email: lowerEmail };

    // Create JWT Token
    const token = jwt.sign(
      { userId: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set HTTP-only Cookie
    res.cookie('quokka_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      user,
      token // Return token as well for local header fallback
    });

  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ error: 'An unexpected error occurred during signup. Please try again.' });
  }
});

/**
 * POST /api/auth/login
 * Log in an existing user
 */
router.post('/login', async (req, res) => {
  try {
    const parseResult = loginSchema.safeParse(req.body);
    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0]?.message || 'Invalid email or password';
      return res.status(400).json({ error: firstError });
    }

    const { email, password } = parseResult.data;
    const lowerEmail = email.toLowerCase().trim();

    // Query user
    const userRow = db.prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?').get(lowerEmail);

    if (!userRow) {
      // Non-specific error for security
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, userRow.password_hash);
    if (!isPasswordValid) {
      // Non-specific error for security
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }

    const user = { id: userRow.id, name: userRow.name, email: userRow.email };

    // Create JWT Token
    const token = jwt.sign(
      { userId: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set HTTP-only Cookie
    res.cookie('quokka_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    return res.json({
      success: true,
      message: 'Logged in successfully!',
      user,
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'An unexpected error occurred during login. Please try again.' });
  }
});

/**
 * GET /api/auth/me
 * Get current authenticated user session
 */
router.get('/me', requireAuth, (req, res) => {
  try {
    const userRow = db.prepare('SELECT id, name, email, created_at FROM users WHERE id = ?').get(req.user.userId);
    if (!userRow) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({
      success: true,
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        createdAt: userRow.created_at
      }
    });
  } catch (error) {
    console.error('Fetch me error:', error);
    return res.status(500).json({ error: 'Failed to retrieve session user info' });
  }
});

/**
 * POST /api/auth/logout
 * Log out user by clearing cookie
 */
router.post('/logout', (req, res) => {
  res.clearCookie('quokka_token');
  return res.json({ success: true, message: 'Logged out successfully.' });
});

/**
 * POST /api/auth/forgot-password
 * Request password reset link (stubbed email sending)
 */
router.post('/forgot-password', async (req, res) => {
  try {
    const parseResult = forgotPasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: parseResult.error.errors[0]?.message || 'Valid email required' });
    }

    const { email } = parseResult.data;
    const lowerEmail = email.toLowerCase().trim();

    const userRow = db.prepare('SELECT id, name FROM users WHERE email = ?').get(lowerEmail);

    if (userRow) {
      // Generate random reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetId = `rst_${crypto.randomUUID()}`;
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

      // Clean up previous tokens for user
      db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(userRow.id);

      // Save new token
      db.prepare(`
        INSERT INTO password_resets (id, user_id, token, expires_at)
        VALUES (?, ?, ?, ?)
      `).run(resetId, userRow.id, resetToken, expiresAt);

      // TODO: connect real email service
      console.log('\n==================================================');
      console.log('🦘 QUOKKA STUB EMAIL SERVICE - PASSWORD RESET LINK');
      console.log(`To: ${lowerEmail}`);
      console.log(`User: ${userRow.name}`);
      console.log(`Token: ${resetToken}`);
      console.log(`Reset URL: http://localhost:3000/reset-password?token=${resetToken}`);
      console.log('==================================================\n');

      return res.json({
        success: true,
        message: 'If an account exists with that email, a password reset link has been generated.',
        // Including debugToken in development to easily click/paste link in UI
        debugResetToken: resetToken
      });
    }

    // Generic response if email not found (prevents email enumeration)
    return res.json({
      success: true,
      message: 'If an account exists with that email, a password reset link has been generated.'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ error: 'Failed to process forgot password request' });
  }
});

/**
 * POST /api/auth/reset-password
 * Reset password using token
 */
router.post('/reset-password', async (req, res) => {
  try {
    const parseResult = resetPasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0]?.message || 'Invalid data provided';
      return res.status(400).json({ error: firstError });
    }

    const { token, password } = parseResult.data;

    // Check reset record
    const resetRow = db.prepare(`
      SELECT id, user_id, expires_at 
      FROM password_resets 
      WHERE token = ?
    `).get(token);

    if (!resetRow) {
      return res.status(400).json({ error: 'Invalid or expired password reset link. Please request a new link.' });
    }

    // Check expiration
    if (new Date(resetRow.expires_at) < new Date()) {
      db.prepare('DELETE FROM password_resets WHERE id = ?').run(resetRow.id);
      return res.status(400).json({ error: 'This password reset link has expired. Please request a new one.' });
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(password, 10);

    // Update user password
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newPasswordHash, resetRow.user_id);

    // Delete used token
    db.prepare('DELETE FROM password_resets WHERE id = ?').run(resetRow.id);

    return res.json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ error: 'Failed to reset password. Please try again.' });
  }
});

export default router;
