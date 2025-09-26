const express = require('express');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const emailService = require('../services/emailService');
const { validateProfileUpdate, validatePasswordChange, validateChangeEmail } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Helper function to format names
const formatName = (name) => {
  if (!name || typeof name !== 'string') return '';
  
  // Remove all spaces and convert to lowercase
  const cleaned = name.replace(/\s+/g, '').toLowerCase();
  
  // Capitalize only the first letter
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};

// Get current user profile
router.get('/profile', async (req, res) => {
  try {
    const user = req.user;
    
    res.json({
      success: true,
      message: 'User profile retrieved successfully',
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
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Update user profile
router.put('/profile', validateProfileUpdate, async (req, res) => {
  try {
    const userId = req.user.user_id;
    const updateData = req.body;

    // Names are already formatted in frontend

    // Check if email is being updated and if it already exists
    if (updateData.email && updateData.email !== req.user.email) {
      const existingUser = await User.findByEmail(updateData.email);
      if (existingUser && existingUser.user_id !== userId) {
        return res.status(409).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    const updated = await User.updateProfile(userId, updateData);
    
    if (!updated) {
      return res.status(400).json({
        success: false,
        message: 'No changes made to profile'
      });
    }

    // Get updated user data
    const updatedUser = await User.findById(userId);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          ...updatedUser.getPublicProfile(),
          age: updatedUser.getAge(),
          full_name: updatedUser.getFullName(),
          age_group: updatedUser.getAge() < 18 ? 'child' : 'adult'
        }
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    
    // Handle MySQL duplicate key errors
    if (error.code === 'ER_DUP_ENTRY') {
      if (error.message.includes('email')) {
        return res.status(409).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Change password
router.put('/change-password', validatePasswordChange, async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { current_password, new_password } = req.body;

    // Get user with password for verification
    const user = await User.findByUsernameWithPassword(req.user.username);
    
    // Verify current password
    const isCurrentPasswordValid = await User.verifyPassword(current_password, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    const updated = await User.changePassword(userId, new_password);
    
    if (!updated) {
      return res.status(400).json({
        success: false,
        message: 'Failed to update password'
      });
    }

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get user dashboard data
router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user.user_id;
    const BMIResult = require('../models/BMIResult');

    // Get recent BMI records and statistics
    const [recentRecords, statistics] = await Promise.all([
      BMIResult.getRecentRecords(userId, 5),
      BMIResult.getStatistics(userId)
    ]);

    const user = req.user;
    const currentBMI = recentRecords.length > 0 ? recentRecords[0] : null;
    const previousBMI = recentRecords.length > 1 ? recentRecords[1] : null;
    const bmiChange = currentBMI && previousBMI ? 
      currentBMI.bmi_value - previousBMI.bmi_value : null;

    // Get detailed BMI interpretation for current BMI
    let currentBMIInterpretation = null;
    if (currentBMI) {
      const BMICalculator = require('../utils/bmiCalculator');
      const ageAtMeasurement = user.getAge(); // Calculate age dynamically from DOB
      currentBMIInterpretation = await BMICalculator.getBMIInterpretation(
        parseFloat(currentBMI.bmi_value),
        ageAtMeasurement,
        user.gender
      );
    }

    res.json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: {
        user: {
          ...user.getPublicProfile(),
          age: user.getAge(),
          full_name: user.getFullName(),
          age_group: user.getAge() < 18 ? 'child' : 'adult'
        },
        current_bmi: currentBMI ? {
          value: parseFloat(currentBMI.bmi_value).toFixed(2),
          category: currentBMI.bmi_category,
          age_at_measurement: user.getAge(), // Calculate age dynamically from DOB
          age_group: user.getAge() < 18 ? 'child' : 'adult',
          recorded_at: currentBMI.recorded_at,
          interpretation: currentBMIInterpretation
        } : null,
        bmi_change: bmiChange ? parseFloat(bmiChange).toFixed(2) : null,
        statistics: {
          total_records: parseInt(statistics.total_records),
          average_bmi: parseFloat(statistics.average_bmi).toFixed(2),
          first_record: statistics.first_record,
          latest_record: statistics.latest_record
        },
        recent_records: await Promise.all(recentRecords.map(async (record) => {
          const ageAtMeasurement = user.getAge();
          
          // Get percentile data for children
          let percentileData = null;
          if (ageAtMeasurement >= 2 && ageAtMeasurement <= 17) {
            const BMIPercentiles = require('../models/BMIPercentiles');
            const percentileRecord = await BMIPercentiles.getByBMIId(record.bmi_id);
            if (percentileRecord) {
              percentileData = {
                calculated_percentile: percentileRecord.calculated_percentile ? parseFloat(percentileRecord.calculated_percentile) : null,
                percentile_5th: parseFloat(percentileRecord.percentile_5th),
                percentile_85th: parseFloat(percentileRecord.percentile_85th),
                percentile_95th: parseFloat(percentileRecord.percentile_95th)
              };
            }
          }
          
          return {
            bmi_id: record.bmi_id,
            bmi_value: parseFloat(record.bmi_value).toFixed(2),
            bmi_category: record.bmi_category,
            age_at_measurement: ageAtMeasurement,
            age_group: ageAtMeasurement < 18 ? 'child' : 'adult',
            weight_kg: parseFloat(record.weight_kg).toFixed(2),
            height_cm: parseFloat(record.height_cm).toFixed(2),
            recorded_at: record.recorded_at,
            percentile_data: percentileData
          };
        }))
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Delete user account
router.delete('/account', async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required to delete account'
      });
    }

    // Verify password before deletion
    const user = await User.findByUsernameWithPassword(req.user.username);
    const isPasswordValid = await User.verifyPassword(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect password'
      });
    }

    // Delete user (this will cascade delete BMI records due to foreign key constraint)
    const { pool } = require('../config/database');
    const query = 'DELETE FROM Users WHERE user_id = ?';
    const [result] = await pool.execute(query, [userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Helper function to get BMI interpretation
function getBMIInterpretation(category) {
  const interpretations = {
    'Underweight': 'You are underweight. Consider consulting a healthcare provider for guidance on healthy weight gain.',
    'Normal': 'Your weight is within the normal range. Maintain a balanced diet and regular exercise.',
    'Overweight': 'You are overweight. Consider lifestyle changes including diet and exercise to reach a healthier weight.',
    'Obese': 'You are obese. It is recommended to consult a healthcare provider for a comprehensive weight management plan.'
  };
  
  return interpretations[category] || 'BMI category interpretation not available.';
}

// Change email endpoint (once only)
router.put('/change-email', validateChangeEmail, async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { newEmail } = req.body;

    // Check if user can change email
    if (!req.user.canChangeEmail()) {
      return res.status(403).json({
        success: false,
        message: 'Email can only be changed once'
      });
    }

    // Check if new email already exists
    const existingUser = await User.findByEmail(newEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Change email
    const success = await User.changeEmail(userId, newEmail);
    
    if (success) {
      // Generate new verification token for the new email
      const verificationToken = User.generateEmailVerificationToken();
      await User.setEmailVerificationToken(userId, verificationToken);

      // Get updated user data
      const updatedUser = await User.findById(userId);

      // Send verification email to new email address
      try {
        await emailService.sendVerificationEmail(newEmail, verificationToken, updatedUser.first_name);
        console.log('✅ Email change verification sent to:', newEmail);
      } catch (emailError) {
        console.error('❌ Failed to send email change verification:', emailError.message);
        // Don't fail the email change if verification email fails
      }

      res.json({
        success: true,
        message: 'Email changed successfully. Please verify your new email address.',
        data: {
          user: {
            ...updatedUser.getPublicProfile(),
            age: updatedUser.getAge(),
            full_name: updatedUser.getFullName(),
            age_group: updatedUser.getAge() < 18 ? 'child' : 'adult',
            email_verified: updatedUser.email_verified,
            email_changed_count: updatedUser.email_changed_count
          }
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Failed to change email'
      });
    }
  } catch (error) {
    console.error('Change email error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
