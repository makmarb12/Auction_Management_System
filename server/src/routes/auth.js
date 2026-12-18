import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import multer from 'multer';
import path from 'path';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

// Multer storage for ID uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(process.cwd(), 'uploads')),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`;
    cb(null, unique);
  }
});
const upload = multer({ storage });

const router = Router();

// Email transporter configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

router.post(
  '/register',
  upload.fields([{ name: 'id_front', maxCount: 1 }, { name: 'id_back', maxCount: 1 }]),
  [
    body('name')
      .isString().withMessage('Name must be a string')
      .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email')
      .isEmail().withMessage('Please enter a valid email address'),
    body('password')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('role')
      .isIn(['ADMIN', 'SELLER', 'BIDDER']).withMessage('Role must be ADMIN, SELLER, or BIDDER'),
    body('fin_number')
      .isString().withMessage('FIN number is required')
      .isLength({ min: 3 }).withMessage('FIN seems too short')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation error', errors: errors.array() });
    const { name, email, password, role, fin_number } = req.body;

    // Ensure ID images were uploaded
    if (!req.files || !req.files.id_front || !req.files.id_back) {
      return res.status(400).json({ message: 'Both front and back images of National ID are required' });
    }

    try {
      const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length) return res.status(409).json({ message: 'Email already registered' });
      const hashed = await bcrypt.hash(password, 10);

      // Build file URLs
      const host = req.protocol + '://' + req.get('host');
      const idFrontFile = req.files.id_front[0];
      const idBackFile = req.files.id_back[0];
      const idFrontUrl = `${host}/uploads/${idFrontFile.filename}`;
      const idBackUrl = `${host}/uploads/${idBackFile.filename}`;

      const [result] = await pool.query(
        'INSERT INTO users (name, email, password_hash, role, is_active, fin_number, id_front_url, id_back_url) VALUES (?, ?, ?, ?, 0, ?, ?, ?)',
        [name, email, hashed, role, fin_number, idFrontUrl, idBackUrl]
      );
      // New registrations are created as inactive (pending admin approval)
      // Emit socket event to admins so they can refresh user list in real-time
      try {
        const io = req.app.get('io')
        if (io) {
          io.to('admins').emit('user_registered', {
            id: result.insertId,
            name,
            email,
            role,
            is_active: 0,
            fin_number,
            id_front_url: idFrontUrl,
            id_back_url: idBackUrl
          })
        }
      } catch (e) { console.warn('Failed to emit user_registered', e) }
      return res.status(201).json({ id: result.insertId, name, email, role, pending: true });
    } catch (e) {
      console.error('Registration failed', e);
      return res.status(500).json({ message: 'Registration failed' });
    }
  }
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email address'),
    body('password').isString().withMessage('Password is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation error', errors: errors.array() });
    const { email, password } = req.body;
    try {
      const [rows] = await pool.query('SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = ?', [email]);
      if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
      const user = rows[0];
      if (!user.is_active) {
        return res.status(403).json({
          message: 'Account is inactive. If you recently registered, sign in after an administrator approves your account.'
        });
      }
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) return res.status(401).json({ message: 'Invalid credentials' });
      const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '12h' });
      return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (e) {
      console.error('Login failed', e);
      return res.status(500).json({ message: 'Login failed' });
    }
  }
);

// Forgot password route
router.post(
  '/forgot-password',
  [
    body('email').isEmail().withMessage('Please enter a valid email address')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation error', errors: errors.array() });

    const { email } = req.body;

    try {
      const [rows] = await pool.query('SELECT id, name FROM users WHERE email = ? AND is_active = 1', [email]);
      if (!rows.length) {
        // Don't reveal if email exists or not for security
        return res.json({ message: 'If an account with this email exists, a password reset link has been sent.' });
      }

      const user = rows[0];
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      // Save reset token
      await pool.query(
        'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
        [user.id, resetToken, expiresAt]
      );

      // Send email
      const resetUrl = `${process.env.CLIENT_ORIGIN}/reset-password/${resetToken}`;
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Password Reset - MAU Auction Platform',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>Hello ${user.name},</p>
            <p>You requested a password reset for your MAU Auction Platform account.</p>
            <p>Please click the link below to reset your password:</p>
            <a href="${resetUrl}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 16px 0;">Reset Password</a>
            <p>This link will expire in 15 minutes.</p>
            <p>If you didn't request this password reset, please ignore this email.</p>
            <p>Best regards,<br>MAU Auction Platform Team</p>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      return res.json({ message: 'If an account with this email exists, a password reset link has been sent.' });

    } catch (e) {
      console.error('Forgot password error:', e);
      return res.status(500).json({ message: 'Failed to process password reset request' });
    }
  }
);

// Reset password route
router.post(
  '/reset-password',
  [
    body('token').isString().withMessage('Reset token is required'),
    body('password')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation error', errors: errors.array() });

    const { token, password } = req.body;

    try {
      // Find valid reset token
      const [tokenRows] = await pool.query(
        'SELECT user_id FROM password_reset_tokens WHERE token = ? AND expires_at > NOW() AND used = 0',
        [token]
      );

      if (!tokenRows.length) {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }

      const userId = tokenRows[0].user_id;
      const hashedPassword = await bcrypt.hash(password, 10);

      // Update password and mark token as used
      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedPassword, userId]);
      await pool.query('UPDATE password_reset_tokens SET used = 1 WHERE token = ?', [token]);

      return res.json({ message: 'Password reset successfully' });

    } catch (e) {
      console.error('Reset password error:', e);
      return res.status(500).json({ message: 'Failed to reset password' });
    }
  }
);

export default router;


