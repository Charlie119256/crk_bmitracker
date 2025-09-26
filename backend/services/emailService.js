const nodemailer = require('nodemailer');
require('dotenv').config({ path: './.env' });

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  initializeTransporter() {
    // Use Gmail configuration if EMAIL_SERVICE is set, otherwise use Ethereal for development
    if (process.env.EMAIL_SERVICE && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
      // Use configured email service (Gmail, SendGrid, etc.)
      this.transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD
        }
      });
    } else {
      // Development configuration (Ethereal Email for testing)
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        auth: {
          user: process.env.ETHEREAL_USER || 'ethereal.user@ethereal.email',
          pass: process.env.ETHEREAL_PASS || 'ethereal.pass'
        }
      });
    }
  }

  async sendVerificationEmail(email, verificationToken, firstName) {
    try {
      const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/auth/verify-email?token=${verificationToken}`;
      
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@crkbmitracker.com',
        to: email,
        subject: 'Verify Your Email - CRK BMI Tracker',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Email Verification</title>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #69945F, #5a7a52); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #69945F; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
              .button:hover { background: #5a7a52; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>CRK BMI Tracker</h1>
                <p>Email Verification Required</p>
              </div>
              <div class="content">
                <h2>Hello ${firstName}!</h2>
                <p>Thank you for registering with CRK BMI Tracker. To complete your registration and start tracking your health journey, please verify your email address.</p>
                
                <p>Click the button below to verify your email:</p>
                
                <div style="text-align: center;">
                  <a href="${verificationUrl}" class="button">Verify Email Address</a>
                </div>
                
                <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
                <p style="word-break: break-all; background: #e9e9e9; padding: 10px; border-radius: 5px;">${verificationUrl}</p>
                
                <p><strong>Important:</strong> This verification link will expire in 24 hours for security reasons.</p>
                
                <p>If you didn't create an account with CRK BMI Tracker, please ignore this email.</p>
              </div>
              <div class="footer">
                <p>© 2024 CRK BMI Tracker. All rights reserved.</p>
                <p>This is an automated message, please do not reply to this email.</p>
              </div>
            </div>
          </body>
          </html>
        `,
        text: `
          Hello ${firstName}!
          
          Thank you for registering with CRK BMI Tracker. To complete your registration, please verify your email address by clicking the link below:
          
          ${verificationUrl}
          
          This verification link will expire in 24 hours.
          
          If you didn't create an account with CRK BMI Tracker, please ignore this email.
          
          Best regards,
          CRK BMI Tracker Team
        `
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      if (process.env.NODE_ENV === 'development') {
        console.log('📧 Email sent (Development Mode):');
        console.log('Preview URL:', nodemailer.getTestMessageUrl(result));
      }
      
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('Email sending error:', error);
      throw new Error('Failed to send verification email');
    }
  }

  async sendPasswordResetEmail(email, resetToken, firstName) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/auth/reset-password?token=${resetToken}`;
      
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@crkbmitracker.com',
        to: email,
        subject: 'Password Reset - CRK BMI Tracker',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Password Reset</title>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #69945F, #5a7a52); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #69945F; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
              .button:hover { background: #5a7a52; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
              .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>CRK BMI Tracker</h1>
                <p>Password Reset Request</p>
              </div>
              <div class="content">
                <h2>Hello ${firstName || 'User'}!</h2>
                <p>We received a request to reset your password for your CRK BMI Tracker account.</p>
                
                <p>Click the button below to reset your password:</p>
                
                <div style="text-align: center;">
                  <a href="${resetUrl}" class="button">Reset Password</a>
                </div>
                
                <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
                <p style="word-break: break-all; background: #e9e9e9; padding: 10px; border-radius: 5px;">${resetUrl}</p>
                
                <div class="warning">
                  <p><strong>Security Notice:</strong></p>
                  <ul>
                    <li>This password reset link will expire in 1 hour</li>
                    <li>If you didn't request this password reset, please ignore this email</li>
                    <li>Your password will remain unchanged until you click the link above</li>
                  </ul>
                </div>
              </div>
              <div class="footer">
                <p>© 2024 CRK BMI Tracker. All rights reserved.</p>
                <p>This is an automated message, please do not reply to this email.</p>
              </div>
            </div>
          </body>
          </html>
        `,
        text: `
          Hello ${firstName || 'User'}!
          
          We received a request to reset your password for your CRK BMI Tracker account.
          
          Click the link below to reset your password:
          ${resetUrl}
          
          This password reset link will expire in 1 hour.
          
          If you didn't request this password reset, please ignore this email.
          
          Best regards,
          CRK BMI Tracker Team
        `
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      if (process.env.NODE_ENV === 'development') {
        console.log('📧 Password reset email sent (Development Mode):');
        console.log('Preview URL:', nodemailer.getTestMessageUrl(result));
      }
      
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('Password reset email error:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  async testConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Email service connection verified');
      return true;
    } catch (error) {
      console.error('❌ Email service connection failed:', error.message);
      return false;
    }
  }
}

module.exports = new EmailService();
