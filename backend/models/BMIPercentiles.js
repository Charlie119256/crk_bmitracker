const { pool } = require('../config/database');

class BMIPercentiles {
  constructor(data) {
    this.percentile_id = data.percentile_id;
    this.bmi_id = data.bmi_id;
    this.age_years = data.age_years;
    this.gender = data.gender;
    this.percentile_5th = data.percentile_5th;
    this.percentile_85th = data.percentile_85th;
    this.percentile_95th = data.percentile_95th;
    this.calculated_percentile = data.calculated_percentile;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Get CDC growth chart data by age and gender (from reference table)
  static async getCDCDataByAgeAndGender(ageYears, gender) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM CDC_Growth_Charts WHERE age_years = ? AND gender = ?',
        [ageYears, gender]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('Error getting CDC data by age and gender:', error);
      throw error;
    }
  }

  // Get percentiles by BMI ID (for a specific BMI result)
  static async getByBMIId(bmiId) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM BMI_Percentiles WHERE bmi_id = ? AND is_deleted = FALSE',
        [bmiId]
      );
      return rows.length > 0 ? new BMIPercentiles(rows[0]) : null;
    } catch (error) {
      console.error('Error getting percentiles by BMI ID:', error);
      throw error;
    }
  }

  // Get CDC data for a range of ages (for interpolation)
  static async getCDCRange(ageYears, gender) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM CDC_Growth_Charts WHERE age_years <= ? AND gender = ? ORDER BY age_years DESC LIMIT 2',
        [ageYears, gender]
      );
      
      return rows;
    } catch (error) {
      console.error('Error getting CDC range:', error);
      throw error;
    }
  }

  // Get CDC data for ages greater than or equal to the given age
  static async getCDCRangeUpper(ageYears, gender) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM CDC_Growth_Charts WHERE age_years >= ? AND gender = ? ORDER BY age_years ASC LIMIT 2',
        [ageYears, gender]
      );
      
      return rows;
    } catch (error) {
      console.error('Error getting CDC range upper:', error);
      throw error;
    }
  }

  // Interpolate between two CDC data points
  static interpolateCDCData(data1, data2, targetAgeYears) {
    if (!data1 || !data2) {
      return null;
    }

    const age1 = data1.age_years;
    const age2 = data2.age_years;

    if (age1 === age2) {
      return data1;
    }

    const ratio = (targetAgeYears - age1) / (age2 - age1);
    
    return {
      percentile_5th: parseFloat(data1.percentile_5th) + (parseFloat(data2.percentile_5th) - parseFloat(data1.percentile_5th)) * ratio,
      percentile_85th: parseFloat(data1.percentile_85th) + (parseFloat(data2.percentile_85th) - parseFloat(data1.percentile_85th)) * ratio,
      percentile_95th: parseFloat(data1.percentile_95th) + (parseFloat(data2.percentile_95th) - parseFloat(data1.percentile_95th)) * ratio
    };
  }

  // Get interpolated CDC percentiles for any age
  static async getInterpolatedPercentiles(ageYears, gender) {
    // First try to get exact match
    const exact = await this.getCDCDataByAgeAndGender(ageYears, gender);
    if (exact) {
      return {
        percentile_5th: parseFloat(exact.percentile_5th),
        percentile_85th: parseFloat(exact.percentile_85th),
        percentile_95th: parseFloat(exact.percentile_95th)
      };
    }

    // Get surrounding data points for interpolation
    const [rows] = await pool.execute(
      `SELECT * FROM CDC_Growth_Charts 
       WHERE gender = ? AND age_years <= ? 
       ORDER BY age_years DESC LIMIT 1`,
      [gender, ageYears]
    );

    const [rows2] = await pool.execute(
      `SELECT * FROM CDC_Growth_Charts 
       WHERE gender = ? AND age_years >= ? 
       ORDER BY age_years ASC LIMIT 1`,
      [gender, ageYears]
    );

    if (rows.length === 0 && rows2.length === 0) {
      return null;
    }

    if (rows.length === 0) {
      return {
        percentile_5th: parseFloat(rows2[0].percentile_5th),
        percentile_85th: parseFloat(rows2[0].percentile_85th),
        percentile_95th: parseFloat(rows2[0].percentile_95th)
      };
    }

    if (rows2.length === 0) {
      return {
        percentile_5th: parseFloat(rows[0].percentile_5th),
        percentile_85th: parseFloat(rows[0].percentile_85th),
        percentile_95th: parseFloat(rows[0].percentile_95th)
      };
    }

    return this.interpolateCDCData(rows[0], rows2[0], ageYears);
  }

  // Calculate the actual percentile for a given BMI value
  static calculatePercentile(bmiValue, percentiles) {
    const p5 = percentiles.percentile_5th;
    const p85 = percentiles.percentile_85th;
    const p95 = percentiles.percentile_95th;

    if (bmiValue < p5) {
      // Below 5th percentile - estimate as 2.5th percentile
      return 2.5;
    } else if (bmiValue >= p5 && bmiValue < p85) {
      // Between 5th and 85th - linear interpolation
      const ratio = (bmiValue - p5) / (p85 - p5);
      return 5 + (ratio * 80); // 5th to 85th percentile
    } else if (bmiValue >= p85 && bmiValue < p95) {
      // Between 85th and 95th - linear interpolation
      const ratio = (bmiValue - p85) / (p95 - p85);
      return 85 + (ratio * 10); // 85th to 95th percentile
    } else {
      // Above 95th percentile - estimate as 97.5th percentile
      return 97.5;
    }
  }

  // Create percentile record for a BMI result
  static async createForBMI(bmiId, ageYears, gender, percentiles, calculatedPercentile) {
    try {
      const [result] = await pool.execute(
        'INSERT INTO BMI_Percentiles (bmi_id, age_years, gender, percentile_5th, percentile_85th, percentile_95th, calculated_percentile) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [bmiId, ageYears, gender, percentiles.percentile_5th, percentiles.percentile_85th, percentiles.percentile_95th, calculatedPercentile]
      );
      return result.insertId;
    } catch (error) {
      console.error('Error creating BMI percentiles:', error);
      throw error;
    }
  }

  // Get all percentile records (for debugging)
  static async getAll() {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM BMI_Percentiles WHERE is_deleted = FALSE ORDER BY created_at DESC'
      );
      return rows.map(row => new BMIPercentiles(row));
    } catch (error) {
      console.error('Error getting all BMI percentiles:', error);
      throw error;
    }
  }

  // Get public data (for API responses)
  getPublicData() {
    return {
      percentile_id: this.percentile_id,
      bmi_id: this.bmi_id,
      age_years: this.age_years,
      gender: this.gender,
      percentile_5th: parseFloat(this.percentile_5th),
      percentile_85th: parseFloat(this.percentile_85th),
      percentile_95th: parseFloat(this.percentile_95th),
      calculated_percentile: this.calculated_percentile ? parseFloat(this.calculated_percentile) : null,
      created_at: this.created_at
    };
  }
}

module.exports = BMIPercentiles;