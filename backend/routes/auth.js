const express = require('express');
require('dotenv').config({ path: './.env' });
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const emailService = require('../services/emailService');
const { 
  validateUserRegistration, 
  validateUserLogin,
  validateEmailVerification,
  validateForgotPassword,
  validateResetPassword
} = require('../middleware/validation');

const router = express.Router();

// Helper function to format names
const formatName = (name) => {
  if (!name || typeof name !== 'string') return '';
  
  // Remove all spaces and convert to lowercase
  const cleaned = name.replace(/\s+/g, '').toLowerCase();
  
  // Capitalize only the first letter
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};

// Register new user
router.post('/register', validateUserRegistration, async (req, res) => {
  try {
    const {
      username,
      password,
      email,
      first_name,
      middle_name,
      last_name,
      suffix,
      gender,
      dob
    } = req.body;

    // Check if username already exists
    const existingUserByUsername = await User.findByUsername(username);
    if (existingUserByUsername) {
      return res.status(409).json({
        success: false,
        message: 'Username already exists'
      });
    }

    // Check if email already exists
    const existingUserByEmail = await User.findByEmail(email);
    if (existingUserByEmail) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Create new user (names are already formatted in frontend)
    const userId = await User.create({
      username,
      password,
      email,
      first_name,
      middle_name,
      last_name,
      suffix,
      gender,
      dob
    });

    // Generate email verification token
    const verificationToken = User.generateEmailVerificationToken();
    await User.setEmailVerificationToken(userId, verificationToken);

    // Get user data (without password)
    const user = await User.findById(userId);
    
    if (!user) {
      console.error('User not found after creation, userId:', userId);
      return res.status(500).json({
        success: false,
        message: 'User created but could not be retrieved'
      });
    }

    // Send verification email
    try {
      await emailService.sendVerificationEmail(email, verificationToken, first_name);
      console.log('✅ Verification email sent to:', email);
    } catch (emailError) {
      console.error('❌ Failed to send verification email:', emailError.message);
      // Don't fail registration if email sending fails
    }

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please check your email to verify your account.',
      data: {
        user: {
          ...user.getPublicProfile(),
          age: user.getAge(),
          full_name: user.getFullName(),
          age_group: user.getAge() < 18 ? 'child' : 'adult',
          email_verified: user.email_verified
        }
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle MySQL duplicate key errors
    if (error.code === 'ER_DUP_ENTRY') {
      if (error.message.includes('username')) {
        return res.status(409).json({
          success: false,
          message: 'Username already exists'
        });
      }
      if (error.message.includes('email')) {
        return res.status(409).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Login user
router.post('/login', validateUserLogin, async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user with password
    const user = await User.findByUsernameWithPassword(username);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Verify password
    const isPasswordValid = await User.verifyPassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Check if email is verified
    if (!user.email_verified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email address before logging in. Check your email for verification instructions.',
        requires_verification: true,
        email: user.email
      });
    }

    // Generate JWT token
    const token = generateToken(user.user_id);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    // Set token as HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          ...user.getPublicProfile(),
          age: user.getAge(),
          full_name: user.getFullName(),
          age_group: user.getAge() < 18 ? 'child' : 'adult'
        }
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Verify token endpoint
router.get('/verify', async (req, res) => {
  try {
    // Get token from cookie
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Token is valid',
      data: {
        user: {
          ...user.getPublicProfile(),
          age: user.getAge(),
          full_name: user.getFullName(),
          age_group: user.getAge() < 18 ? 'child' : 'adult'
        }
      }
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Token verification failed'
    });
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  try {
    // Clear the token cookie
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
});

// Verify email endpoint (GET - for email links)
router.get('/verify-email', async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Verification token is required'
      });
    }

    const success = await User.verifyEmail(token);
    
    if (success) {
      res.json({
        success: true,
        message: 'Email verified successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      });
    }
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Email verification failed'
    });
  }
});

// Verify email endpoint (POST - for manual verification)
router.post('/verify-email', validateEmailVerification, async (req, res) => {
  try {
    const { token } = req.body;

    const success = await User.verifyEmail(token);
    
    if (success) {
      res.json({
        success: true,
        message: 'Email verified successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      });
    }
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Email verification failed'
    });
  }
});

// Resend verification email endpoint
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Try to find user by email first, then by username as fallback
    let user = await User.findByEmail(email);
    if (!user) {
      user = await User.findByUsername(email);
    }
    
    if (!user) {
      return res.json({
        success: true,
        message: 'If the email exists and is unverified, a verification email has been sent'
      });
    }

    if (user.email_verified) {
      return res.json({
        success: true,
        message: 'If the email exists and is unverified, a verification email has been sent'
      });
    }

    // Generate new verification token
    const verificationToken = User.generateEmailVerificationToken();
    await User.setEmailVerificationToken(user.user_id, verificationToken);

    // Send verification email
    try {
      await emailService.sendVerificationEmail(email, verificationToken, user.first_name);
      console.log('✅ Resend verification email sent to:', email);
    } catch (emailError) {
      console.error('❌ Failed to resend verification email:', emailError.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification email'
      });
    }

    res.json({
      success: true,
      message: 'If the email exists and is unverified, a verification email has been sent'
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resend verification email'
    });
  }
});

// Forgot password endpoint
router.post('/forgot-password', validateForgotPassword, async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      // Don't reveal if email exists or not
      return res.json({
        success: true,
        message: 'If the email exists, a password reset link has been sent'
      });
    }

    // Generate password reset token
    const resetToken = User.generatePasswordResetToken();
    await User.setPasswordResetToken(email, resetToken);

    // Send password reset email
    try {
      await emailService.sendPasswordResetEmail(email, resetToken, user.first_name);
      console.log('✅ Password reset email sent to:', email);
    } catch (emailError) {
      console.error('❌ Failed to send password reset email:', emailError.message);
      // Don't reveal if email sending failed
    }

    res.json({
      success: true,
      message: 'If the email exists, a password reset link has been sent'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process password reset request'
    });
  }
});

// Reset password endpoint
router.post('/reset-password', validateResetPassword, async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const success = await User.resetPassword(token, newPassword);
    
    if (success) {
      res.json({
        success: true,
        message: 'Password reset successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Password reset failed'
    });
  }
});

module.exports = router;
