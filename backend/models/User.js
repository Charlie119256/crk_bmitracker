const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  constructor(data) {
    this.user_id = data.user_id;
    this.username = data.username;
    this.password = data.password; // Include password for authentication
    this.email = data.email;
    this.first_name = data.first_name;
    this.middle_name = data.middle_name;
    this.last_name = data.last_name;
    this.suffix = data.suffix;
    this.gender = data.gender;
    this.dob = data.dob;
    this.email_verified = data.email_verified;
    this.email_verification_token = data.email_verification_token;
    this.email_verification_expires = data.email_verification_expires;
    this.password_reset_token = data.password_reset_token;
    this.password_reset_expires = data.password_reset_expires;
    this.email_changed_count = data.email_changed_count;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
    this.deleted_at = data.deleted_at;
    this.is_deleted = data.is_deleted;
  }

  // Create a new user
  static async create(userData) {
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
    } = userData;

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    const query = `
      INSERT INTO Users (username, password, email, first_name, middle_name, last_name, suffix, gender, dob)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      username,
      hashedPassword,
      email,
      first_name,
      middle_name || null,
      last_name,
      suffix || null,
      gender,
      dob
    ];

    try {
      const [result] = await pool.execute(query, values);
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  // Find user by ID
  static async findById(userId) {
    const query = 'SELECT * FROM Users WHERE user_id = ? AND is_deleted = FALSE';
    try {
      const [rows] = await pool.execute(query, [userId]);
      return rows.length > 0 ? new User(rows[0]) : null;
    } catch (error) {
      throw error;
    }
  }

  // Find user by username
  static async findByUsername(username) {
    const query = 'SELECT * FROM Users WHERE username = ? AND is_deleted = FALSE';
    try {
      const [rows] = await pool.execute(query, [username]);
      return rows.length > 0 ? new User(rows[0]) : null;
    } catch (error) {
      throw error;
    }
  }

  // Find user by email
  static async findByEmail(email) {
    const query = 'SELECT * FROM Users WHERE email = ? AND is_deleted = FALSE';
    try {
      const [rows] = await pool.execute(query, [email]);
      return rows.length > 0 ? new User(rows[0]) : null;
    } catch (error) {
      throw error;
    }
  }

  // Find user with password for authentication
  static async findByUsernameWithPassword(username) {
    const query = 'SELECT * FROM Users WHERE username = ? AND is_deleted = FALSE';
    try {
      const [rows] = await pool.execute(query, [username]);
      return rows.length > 0 ? new User(rows[0]) : null;
    } catch (error) {
      throw error;
    }
  }

  // Update user profile
  static async updateProfile(userId, updateData) {
    const allowedFields = ['first_name', 'middle_name', 'last_name', 'suffix', 'gender', 'dob', 'email'];
    const updates = [];
    const values = [];

    for (const [key, value] of Object.entries(updateData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updates.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (updates.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(userId);
    const query = `UPDATE Users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`;

    try {
      const [result] = await pool.execute(query, values);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // Change password
  static async changePassword(userId, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const query = 'UPDATE Users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?';

    try {
      const [result] = await pool.execute(query, [hashedPassword, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Get user profile (without password)
  getPublicProfile() {
    return {
      user_id: this.user_id,
      username: this.username,
      email: this.email,
      first_name: this.first_name,
      middle_name: this.middle_name,
      last_name: this.last_name,
      suffix: this.suffix,
      gender: this.gender,
      dob: this.dob,
      email_verified: this.email_verified,
      email_changed_count: this.email_changed_count,
      canChangeEmail: this.canChangeEmail(),
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }

  // Calculate age from date of birth
  getAge() {
    const today = new Date();
    const birthDate = new Date(this.dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  // Get full name
  getFullName() {
    let fullName = `${this.first_name}`;
    if (this.middle_name) fullName += ` ${this.middle_name}`;
    fullName += ` ${this.last_name}`;
    if (this.suffix) fullName += ` ${this.suffix}`;
    return fullName;
  }

  // Soft delete user
  static async softDelete(userId) {
    const query = `
      UPDATE Users 
      SET is_deleted = TRUE, deleted_at = NOW() 
      WHERE user_id = ? AND is_deleted = FALSE
    `;
    try {
      const [result] = await pool.execute(query, [userId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error soft deleting user:', error);
      throw error;
    }
  }

  // Restore soft deleted user
  static async restore(userId) {
    const query = `
      UPDATE Users 
      SET is_deleted = FALSE, deleted_at = NULL 
      WHERE user_id = ? AND is_deleted = TRUE
    `;
    try {
      const [result] = await pool.execute(query, [userId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error restoring user:', error);
      throw error;
    }
  }

  // Hard delete user (permanent)
  static async hardDelete(userId) {
    const query = 'DELETE FROM Users WHERE user_id = ?';
    try {
      const [result] = await pool.execute(query, [userId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error hard deleting user:', error);
      throw error;
    }
  }

  // Get all users including soft deleted
  static async getAllIncludingDeleted() {
    const query = 'SELECT * FROM Users ORDER BY created_at DESC';
    try {
      const [rows] = await pool.execute(query);
      return rows.map(row => new User(row));
    } catch (error) {
      console.error('Error getting all users including deleted:', error);
      throw error;
    }
  }

  // Get soft deleted users only
  static async getDeleted() {
    const query = 'SELECT * FROM Users WHERE is_deleted = TRUE ORDER BY deleted_at DESC';
    try {
      const [rows] = await pool.execute(query);
      return rows.map(row => new User(row));
    } catch (error) {
      console.error('Error getting deleted users:', error);
      throw error;
    }
  }

  // Generate email verification token
  static generateEmailVerificationToken() {
    const crypto = require('crypto');
    return crypto.randomBytes(32).toString('hex');
  }

  // Generate password reset token
  static generatePasswordResetToken() {
    const crypto = require('crypto');
    return crypto.randomBytes(32).toString('hex');
  }

  // Set email verification token
  static async setEmailVerificationToken(userId, token) {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const query = `
      UPDATE Users 
      SET email_verification_token = ?, email_verification_expires = ?
      WHERE user_id = ? AND is_deleted = FALSE
    `;
    try {
      const [result] = await pool.execute(query, [token, expiresAt, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error setting email verification token:', error);
      throw error;
    }
  }

  // Verify email with token
  static async verifyEmail(token) {
    const query = `
      UPDATE Users 
      SET email_verified = TRUE, email_verification_token = NULL, email_verification_expires = NULL
      WHERE email_verification_token = ? AND email_verification_expires > NOW() AND is_deleted = FALSE
    `;
    try {
      const [result] = await pool.execute(query, [token]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error verifying email:', error);
      throw error;
    }
  }

  // Set password reset token
  static async setPasswordResetToken(email, token) {
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    const query = `
      UPDATE Users 
      SET password_reset_token = ?, password_reset_expires = ?
      WHERE email = ? AND is_deleted = FALSE
    `;
    try {
      const [result] = await pool.execute(query, [token, expiresAt, email]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error setting password reset token:', error);
      throw error;
    }
  }

  // Reset password with token
  static async resetPassword(token, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const query = `
      UPDATE Users 
      SET password = ?, password_reset_token = NULL, password_reset_expires = NULL
      WHERE password_reset_token = ? AND password_reset_expires > NOW() AND is_deleted = FALSE
    `;
    try {
      const [result] = await pool.execute(query, [hashedPassword, token]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  }

  // Change email (once only)
  static async changeEmail(userId, newEmail) {
    const query = `
      UPDATE Users 
      SET email = ?, email_verified = FALSE, email_changed_count = email_changed_count + 1
      WHERE user_id = ? AND email_changed_count = 0 AND is_deleted = FALSE
    `;
    try {
      const [result] = await pool.execute(query, [newEmail, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error changing email:', error);
      throw error;
    }
  }

  // Check if user can change email
  canChangeEmail() {
    return this.email_changed_count === 0;
  }

  // Check if email is verified
  isEmailVerified() {
    return this.email_verified === true;
  }
}

module.exports = User;
