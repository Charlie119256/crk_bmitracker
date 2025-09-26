# Email Setup Guide for CRK BMI Tracker

## Overview
The CRK BMI Tracker now includes email verification and password reset functionality using Nodemailer. This guide will help you set up email services for both development and production environments.

## Development Setup (Ethereal Email)

For development and testing, you can use Ethereal Email, which is a free service that captures emails without actually sending them.

### 1. Get Ethereal Credentials
1. Go to [https://ethereal.email/](https://ethereal.email/)
2. Click "Create Ethereal Account"
3. Note down your username and password

### 2. Update Environment Variables
Add these to your `.env` file:
```env
ETHEREAL_USER=your-ethereal-username
ETHEREAL_PASS=your-ethereal-password
```

### 3. Test Email Sending
When you send emails in development mode, the console will show a preview URL where you can view the sent emails.

## Production Setup

### Option 1: Gmail (Recommended for small projects)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
3. **Update Environment Variables**:
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-character-app-password
EMAIL_FROM=noreply@yourdomain.com
```

### Option 2: SendGrid

1. **Create SendGrid Account** at [sendgrid.com](https://sendgrid.com)
2. **Generate API Key**:
   - Go to Settings → API Keys
   - Create API Key with "Mail Send" permissions
3. **Update Environment Variables**:
```env
EMAIL_SERVICE=sendgrid
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
EMAIL_FROM=noreply@yourdomain.com
```

### Option 3: Mailgun

1. **Create Mailgun Account** at [mailgun.com](https://mailgun.com)
2. **Get SMTP Credentials** from your Mailgun dashboard
3. **Update Environment Variables**:
```env
EMAIL_SERVICE=mailgun
EMAIL_USER=your-mailgun-username
EMAIL_PASSWORD=your-mailgun-password
EMAIL_FROM=noreply@yourdomain.com
```

## Environment Variables Reference

```env
# Required for all environments
FRONTEND_URL=http://localhost:3001

# Development (Ethereal Email)
ETHEREAL_USER=your-ethereal-username
ETHEREAL_PASS=your-ethereal-password

# Production (Choose one)
EMAIL_SERVICE=gmail|sendgrid|mailgun
EMAIL_USER=your-email@domain.com
EMAIL_PASSWORD=your-password-or-api-key
EMAIL_FROM=noreply@yourdomain.com
```

## Testing Email Functionality

### 1. Registration Email Verification
- Register a new user
- Check your email (or Ethereal preview URL in development)
- Click the verification link

### 2. Password Reset
- Go to "Forgot Password" page
- Enter your email
- Check your email for reset link

### 3. Email Change Verification
- Change email in profile settings
- Check new email for verification link

## Troubleshooting

### Common Issues:

1. **"Authentication failed"**
   - Check your email credentials
   - For Gmail, ensure you're using an App Password, not your regular password

2. **"Connection timeout"**
   - Check your internet connection
   - Verify SMTP settings for your email service

3. **"Invalid email address"**
   - Ensure EMAIL_FROM is a valid email address
   - Check that your email service allows sending from that address

### Development Mode:
- Check console logs for email preview URLs
- Use Ethereal Email for testing without sending real emails

### Production Mode:
- Test with a real email service
- Monitor email delivery rates
- Set up proper SPF/DKIM records for your domain

## Security Notes

- Never commit your `.env` file to version control
- Use App Passwords instead of regular passwords for Gmail
- Rotate API keys regularly
- Use environment-specific email services

## Support

If you encounter issues:
1. Check the console logs for detailed error messages
2. Verify your environment variables are set correctly
3. Test with Ethereal Email first to isolate configuration issues
4. Check your email service provider's documentation
