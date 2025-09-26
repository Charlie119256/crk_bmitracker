-- CRK BMI Tracker Database Schema
-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS crk_bmi_tracker;
USE crk_bmi_tracker;

-- ========================================
-- SOFT DELETE FUNCTIONALITY
-- ========================================
-- All tables include soft delete columns:
-- - deleted_at: Timestamp when record was soft deleted (NULL if not deleted)
-- - is_deleted: Boolean flag for efficient querying (FALSE by default)
-- 
-- Soft delete benefits:
-- - Data recovery: Deleted records can be restored
-- - Audit trail: Track when records were deleted
-- - Performance: Indexed boolean flag for fast filtering
-- - Data integrity: Maintains referential relationships
-- ========================================

-- Users table
CREATE TABLE IF NOT EXISTS Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    middle_name VARCHAR(50) NULL,
    last_name VARCHAR(50) NOT NULL,
    suffix VARCHAR(10) NULL,
    gender ENUM('Male', 'Female') NOT NULL,
    dob DATE NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(255) NULL,
    email_verification_expires DATETIME NULL,
    password_reset_token VARCHAR(255) NULL,
    password_reset_expires DATETIME NULL,
    email_changed_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_created_at (created_at),
    INDEX idx_users_deleted (is_deleted, deleted_at),
    INDEX idx_email_verification (email_verification_token),
    INDEX idx_password_reset (password_reset_token)
);

-- BMI_Results table (stores BMI calculations)
CREATE TABLE IF NOT EXISTS BMI_Results (
    bmi_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    height_cm DECIMAL(5,2) NOT NULL,
    weight_kg DECIMAL(5,2) NOT NULL,
    bmi_value DECIMAL(5,2) NOT NULL,
    bmi_category VARCHAR(20) NOT NULL,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_recorded_at (recorded_at),
    INDEX idx_bmi_category (bmi_category),
    INDEX idx_bmi_value (bmi_value),
    INDEX idx_bmi_results_deleted (is_deleted, deleted_at)
);

-- BMI_Percentiles table (stores percentile data for each BMI result)
-- Created after BMI_Results due to foreign key dependency
CREATE TABLE IF NOT EXISTS BMI_Percentiles (
    percentile_id INT AUTO_INCREMENT PRIMARY KEY,
    bmi_id INT NOT NULL,
    age_years INT NOT NULL,
    gender ENUM('Male', 'Female') NOT NULL,
    percentile_5th DECIMAL(5,2) NOT NULL,
    percentile_85th DECIMAL(5,2) NOT NULL,
    percentile_95th DECIMAL(5,2) NOT NULL,
    calculated_percentile DECIMAL(5,2) NULL, -- The actual percentile for this BMI
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    FOREIGN KEY (bmi_id) REFERENCES BMI_Results(bmi_id) ON DELETE CASCADE,
    INDEX idx_bmi_id (bmi_id),
    INDEX idx_age_years (age_years),
    INDEX idx_gender (gender),
    INDEX idx_calculated_percentile (calculated_percentile),
    INDEX idx_bmi_percentiles_deleted (is_deleted, deleted_at)
);

-- CDC_Growth_Charts table (reference data for CDC growth chart percentiles)
-- Contains official CDC growth chart data for ages 2-20
CREATE TABLE IF NOT EXISTS CDC_Growth_Charts (
    chart_id INT AUTO_INCREMENT PRIMARY KEY,
    age_years INT NOT NULL,
    gender ENUM('Male', 'Female') NOT NULL,
    percentile_5th DECIMAL(5,2) NOT NULL,
    percentile_85th DECIMAL(5,2) NOT NULL,
    percentile_95th DECIMAL(5,2) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_age_gender (age_years, gender),
    INDEX idx_age_years (age_years),
    INDEX idx_gender (gender)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_bmi_date ON BMI_Results(user_id, recorded_at DESC);

-- Insert CDC Growth Chart Data (ages 2-20)
-- Male data
INSERT INTO CDC_Growth_Charts (age_years, gender, percentile_5th, percentile_85th, percentile_95th) VALUES
(2, 'Male', 14.10, 17.80, 19.30),
(3, 'Male', 14.00, 17.20, 18.60),
(4, 'Male', 13.90, 16.80, 18.10),
(5, 'Male', 13.80, 16.50, 17.80),
(6, 'Male', 13.70, 16.30, 17.60),
(7, 'Male', 13.60, 16.20, 17.50),
(8, 'Male', 13.50, 16.20, 17.60),
(9, 'Male', 13.50, 16.40, 17.80),
(10, 'Male', 13.60, 16.80, 18.40),
(11, 'Male', 13.80, 17.40, 19.20),
(12, 'Male', 14.10, 18.20, 20.20),
(13, 'Male', 14.50, 19.10, 21.30),
(14, 'Male', 15.00, 20.00, 22.50),
(15, 'Male', 15.50, 20.80, 23.60),
(16, 'Male', 16.00, 21.50, 24.50),
(17, 'Male', 16.50, 22.10, 25.20),
(18, 'Male', 17.00, 22.60, 25.80),
(19, 'Male', 17.50, 23.00, 26.30),
(20, 'Male', 18.00, 23.40, 26.80),

-- Female data
(2, 'Female', 13.90, 17.20, 18.60),
(3, 'Female', 13.80, 16.80, 18.10),
(4, 'Female', 13.70, 16.50, 17.80),
(5, 'Female', 13.60, 16.30, 17.60),
(6, 'Female', 13.50, 16.20, 17.50),
(7, 'Female', 13.40, 16.20, 17.60),
(8, 'Female', 13.40, 16.40, 17.80),
(9, 'Female', 13.50, 16.70, 18.20),
(10, 'Female', 13.70, 17.20, 18.80),
(11, 'Female', 14.00, 17.80, 19.60),
(12, 'Female', 14.40, 18.50, 20.50),
(13, 'Female', 14.90, 19.20, 21.40),
(14, 'Female', 15.40, 19.80, 22.20),
(15, 'Female', 15.80, 20.30, 22.80),
(16, 'Female', 16.20, 20.70, 23.30),
(17, 'Female', 16.50, 21.00, 23.70),
(18, 'Female', 16.80, 21.30, 24.00),
(19, 'Female', 17.10, 21.50, 24.20),
(20, 'Female', 17.40, 21.70, 24.40);

