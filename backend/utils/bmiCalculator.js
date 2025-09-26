/**
 * BMI Calculator Utility Functions
 * Provides various BMI-related calculations and interpretations
 */

class BMICalculator {
  /**
   * Calculate BMI value
   * @param {number} heightCm - Height in centimeters
   * @param {number} weightKg - Weight in kilograms
   * @returns {number} BMI value rounded to 2 decimal places
   */
  static calculateBMI(heightCm, weightKg) {
    if (heightCm <= 0 || weightKg <= 0) {
      throw new Error('Height and weight must be positive numbers');
    }
    
    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);
    return Math.round(bmi * 100) / 100;
  }

  /**
   * Get BMI category based on BMI value and age
   * @param {number} bmi - BMI value
   * @param {number} age - Age in years
   * @param {string} gender - Gender (Male/Female/Other)
   * @returns {Promise<string>} BMI category
   */
  static async getBMICategory(bmi, age, gender = 'Other') {
    // For adults (18+ years)
    if (age >= 18) {
      if (bmi < 18.5) return 'Underweight';
      if (bmi >= 18.5 && bmi < 25) return 'Normal weight';
      if (bmi >= 25 && bmi < 30) return 'Overweight';
      return 'Obese';
    }
    
    // For children and teens (2-17 years)
    // Uses CDC growth charts with exact percentile calculations
    return await this.getChildBMICategory(bmi, age, gender);
  }

  /**
   * Get BMI category for children and teens (2-17 years)
   * Uses age and gender-specific percentiles from CDC growth charts
   * @param {number} bmi - BMI value
   * @param {number} age - Age in years
   * @param {string} gender - Gender (Male/Female/Other)
   * @returns {string} BMI category
   */
  static async getChildBMICategory(bmi, age, gender) {
    try {
      const BMIPercentiles = require('../models/BMIPercentiles');
      
      // Get percentiles from database
      const percentiles = await BMIPercentiles.getInterpolatedPercentiles(age, gender);
      
      if (!percentiles) {
        // Fallback to simplified ranges if no data available
        console.warn(`No percentile data found for age ${age}, gender ${gender}. Using fallback.`);
        const fallbackRanges = this.getChildBMIPercentileRanges(age, gender);
        if (bmi < fallbackRanges.p5) return 'Underweight';
        if (bmi >= fallbackRanges.p5 && bmi < fallbackRanges.p85) return 'Healthy weight';
        if (bmi >= fallbackRanges.p85 && bmi < fallbackRanges.p95) return 'Overweight';
        return 'Obese';
      }
      
      // Use real CDC percentiles (convert strings to numbers)
      const p5 = parseFloat(percentiles.percentile_5th);
      const p85 = parseFloat(percentiles.percentile_85th);
      const p95 = parseFloat(percentiles.percentile_95th);
      
      if (bmi < p5) return 'Underweight';
      if (bmi >= p5 && bmi < p85) return 'Healthy weight';
      if (bmi >= p85 && bmi < p95) return 'Overweight';
      return 'Obese';
      
    } catch (error) {
      console.error('Error getting child BMI category:', error);
      // Fallback to simplified ranges
      const fallbackRanges = this.getChildBMIPercentileRanges(age, gender);
      if (bmi < fallbackRanges.p5) return 'Underweight';
      if (bmi >= fallbackRanges.p5 && bmi < fallbackRanges.p85) return 'Healthy weight';
      if (bmi >= fallbackRanges.p85 && bmi < fallbackRanges.p95) return 'Overweight';
      return 'Obese';
    }
  }

  /**
   * Get approximate BMI percentile ranges for children
   * This is a simplified implementation for demonstration
   * In production, use actual CDC growth chart data
   * @param {number} age - Age in years
   * @param {string} gender - Gender
   * @returns {object} Percentile ranges
   */
  static getChildBMIPercentileRanges(age, gender) {
    // This is a simplified approximation
    // Real implementation would use CDC growth chart data
    
    const baseRanges = {
      'Male': {
        2: { p5: 14.5, p85: 17.5, p95: 18.5 },
        3: { p5: 14.0, p85: 16.5, p95: 17.5 },
        4: { p5: 13.8, p85: 16.0, p95: 17.0 },
        5: { p5: 13.6, p85: 15.8, p95: 16.8 },
        6: { p5: 13.5, p85: 15.8, p95: 16.8 },
        7: { p5: 13.4, p85: 15.9, p95: 17.0 },
        8: { p5: 13.4, p85: 16.2, p95: 17.4 },
        9: { p5: 13.5, p85: 16.6, p95: 17.8 },
        10: { p5: 13.6, p85: 17.0, p95: 18.4 },
        11: { p5: 13.8, p85: 17.5, p95: 19.0 },
        12: { p5: 14.0, p85: 18.0, p95: 19.6 },
        13: { p5: 14.2, p85: 18.5, p95: 20.2 },
        14: { p5: 14.5, p85: 19.0, p95: 20.8 },
        15: { p5: 14.8, p85: 19.5, p95: 23.0 },
        16: { p5: 15.2, p85: 20.0, p95: 24.0 },
        17: { p5: 15.5, p85: 20.5, p95: 25.0 }
      },
      'Female': {
        2: { p5: 14.2, p85: 17.2, p95: 18.2 },
        3: { p5: 13.8, p85: 16.2, p95: 17.2 },
        4: { p5: 13.6, p85: 15.8, p95: 16.8 },
        5: { p5: 13.4, p85: 15.6, p95: 16.6 },
        6: { p5: 13.3, p85: 15.6, p95: 16.6 },
        7: { p5: 13.2, p85: 15.7, p95: 16.8 },
        8: { p5: 13.2, p85: 16.0, p95: 17.2 },
        9: { p5: 13.3, p85: 16.4, p95: 17.6 },
        10: { p5: 13.4, p85: 16.8, p95: 18.2 },
        11: { p5: 13.6, p85: 17.3, p95: 18.8 },
        12: { p5: 13.8, p85: 17.8, p95: 19.4 },
        13: { p5: 14.0, p85: 18.3, p95: 20.0 },
        14: { p5: 14.2, p85: 18.8, p95: 20.6 },
        15: { p5: 14.4, p85: 19.3, p95: 23.0 },
        16: { p5: 14.6, p85: 19.8, p95: 24.0 },
        17: { p5: 14.8, p85: 20.3, p95: 25.0 }
      }
    };

    const genderData = baseRanges[gender] || baseRanges['Male'];
    
    // Find the closest age or interpolate
    if (genderData[age]) {
      return genderData[age];
    }
    
    // Simple interpolation for ages not in the table
    const ages = Object.keys(genderData).map(Number).sort((a, b) => a - b);
    const lowerAge = ages.filter(a => a <= age).pop();
    const upperAge = ages.filter(a => a >= age).shift();
    
    if (lowerAge === upperAge) {
      return genderData[lowerAge];
    }
    
    // Linear interpolation
    const lowerRange = genderData[lowerAge];
    const upperRange = genderData[upperAge];
    const ratio = (age - lowerAge) / (upperAge - lowerAge);
    
    return {
      p5: lowerRange.p5 + (upperRange.p5 - lowerRange.p5) * ratio,
      p85: lowerRange.p85 + (upperRange.p85 - lowerRange.p85) * ratio,
      p95: lowerRange.p95 + (upperRange.p95 - lowerRange.p95) * ratio
    };
  }

  /**
   * Get detailed BMI interpretation
   * @param {number} bmi - BMI value
   * @param {number} age - Age in years (optional)
   * @param {string} gender - Gender (optional)
   * @returns {object} Detailed interpretation
   */
  static async getBMIInterpretation(bmi, age = null, gender = null) {
    // Ensure BMI is a number
    const bmiValue = parseFloat(bmi);
    const category = await this.getBMICategory(bmiValue, age, gender);
    
    // Age-specific interpretations
    if (age && age < 18) {
      return await this.getChildBMIInterpretation(bmiValue, age, gender, category);
    }
    
    // Adult interpretations
    return this.getAdultBMIInterpretation(bmiValue, category);
  }

  /**
   * Get BMI interpretation for children and teens
   * @param {number} bmi - BMI value
   * @param {number} age - Age in years
   * @param {string} gender - Gender
   * @param {string} category - BMI category
   * @returns {object} Detailed interpretation
   */
  static async getChildBMIInterpretation(bmi, age, gender, category) {
    // Get real percentile data from database
    let percentileRanges = null;
    try {
      const BMIPercentiles = require('../models/BMIPercentiles');
      percentileRanges = await BMIPercentiles.getInterpolatedPercentiles(age, gender);
    } catch (error) {
      console.warn('Could not get percentile data, using fallback:', error.message);
    }
    
    // Fallback to simplified ranges if no database data
    if (!percentileRanges) {
      const fallbackRanges = this.getChildBMIPercentileRanges(age, gender);
      percentileRanges = {
        percentile_5th: fallbackRanges.p5,
        percentile_85th: fallbackRanges.p85,
        percentile_95th: fallbackRanges.p95
      };
    }
    
    const interpretations = {
      'Underweight': {
        category: 'Underweight',
        description: `Your child's BMI is below the 5th percentile for their age and gender.`,
        percentile_info: `BMI: ${bmi.toFixed(1)} (below 5th percentile: ${percentileRanges.percentile_5th || 'N/A'})`,
        health_risks: [
          'Growth and development concerns',
          'Weakened immune system',
          'Nutrient deficiencies',
          'Delayed puberty (in teens)'
        ],
        recommendations: [
          'Consult a pediatrician immediately',
          'Focus on nutrient-dense foods',
          'Monitor growth patterns',
          'Consider nutritional counseling'
        ],
        color: '#3498db',
        age_group: 'child'
      },
      'Healthy weight': {
        category: 'Healthy weight',
        description: `Your child's BMI is within the healthy range for their age and gender.`,
        percentile_info: `BMI: ${bmi.toFixed(1)} (5th-85th percentile: ${percentileRanges.percentile_5th || 'N/A'}-${percentileRanges.percentile_85th || 'N/A'})`,
        health_risks: [],
        recommendations: [
          'Maintain healthy eating habits',
          'Encourage regular physical activity',
          'Continue regular pediatric checkups',
          'Monitor growth and development'
        ],
        color: '#27ae60',
        age_group: 'child'
      },
      'Overweight': {
        category: 'Overweight',
        description: `Your child's BMI is above the 85th percentile for their age and gender.`,
        percentile_info: `BMI: ${bmi.toFixed(1)} (85th-95th percentile: ${percentileRanges.percentile_85th || 'N/A'}-${percentileRanges.percentile_95th || 'N/A'})`,
        health_risks: [
          'Type 2 diabetes risk',
          'High blood pressure',
          'Sleep apnea',
          'Social and emotional concerns'
        ],
        recommendations: [
          'Consult a pediatrician',
          'Focus on healthy lifestyle changes',
          'Encourage family-based healthy eating',
          'Increase physical activity gradually'
        ],
        color: '#f39c12',
        age_group: 'child'
      },
      'Obese': {
        category: 'Obese',
        description: `Your child's BMI is at or above the 95th percentile for their age and gender.`,
        percentile_info: `BMI: ${bmi.toFixed(1)} (95th percentile or above: ${percentileRanges.percentile_95th || 'N/A'}+)`,
        health_risks: [
          'Type 2 diabetes',
          'High blood pressure',
          'Heart disease risk',
          'Sleep apnea',
          'Joint problems',
          'Social and emotional concerns'
        ],
        recommendations: [
          'Consult a pediatrician immediately',
          'Comprehensive weight management program',
          'Family-based lifestyle changes',
          'Consider referral to pediatric specialist'
        ],
        color: '#e74c3c',
        age_group: 'child'
      }
    };

    return interpretations[category];
  }

  /**
   * Get BMI interpretation for adults
   * @param {number} bmi - BMI value
   * @param {string} category - BMI category
   * @returns {object} Detailed interpretation
   */
  static getAdultBMIInterpretation(bmi, category) {
    const interpretations = {
      'Underweight': {
        category: 'Underweight',
        description: 'You are underweight according to BMI standards.',
        percentile_info: `BMI: ${bmi.toFixed(1)} (below 18.5)`,
        health_risks: [
          'Weakened immune system',
          'Nutrient deficiencies',
          'Osteoporosis risk',
          'Anemia'
        ],
        recommendations: [
          'Consult a healthcare provider',
          'Focus on nutrient-dense foods',
          'Consider weight gain under medical supervision',
          'Regular health checkups'
        ],
        color: '#3498db',
        age_group: 'adult'
      },
      'Normal': {
        category: 'Normal',
        description: 'Your weight is within the healthy range.',
        percentile_info: `BMI: ${bmi.toFixed(1)} (18.5 - 24.9)`,
        health_risks: [],
        recommendations: [
          'Maintain current lifestyle',
          'Continue balanced diet',
          'Regular physical activity',
          'Annual health checkups'
        ],
        color: '#27ae60',
        age_group: 'adult'
      },
      'Overweight': {
        category: 'Overweight',
        description: 'You are overweight according to BMI standards.',
        percentile_info: `BMI: ${bmi.toFixed(1)} (25.0 - 29.9)`,
        health_risks: [
          'Type 2 diabetes risk',
          'High blood pressure',
          'Heart disease risk',
          'Sleep apnea'
        ],
        recommendations: [
          'Moderate calorie reduction',
          'Increase physical activity',
          'Focus on whole foods',
          'Consult healthcare provider'
        ],
        color: '#f39c12',
        age_group: 'adult'
      },
      'Obese': {
        category: 'Obese',
        description: 'You are obese according to BMI standards.',
        percentile_info: `BMI: ${bmi.toFixed(1)} (30.0 or above)`,
        health_risks: [
          'Type 2 diabetes',
          'High blood pressure',
          'Heart disease',
          'Stroke risk',
          'Certain cancers',
          'Sleep apnea'
        ],
        recommendations: [
          'Consult healthcare provider immediately',
          'Comprehensive weight management plan',
          'Medical supervision recommended',
          'Lifestyle modifications'
        ],
        color: '#e74c3c',
        age_group: 'adult'
      }
    };

    return interpretations[category];
  }

  /**
   * Calculate ideal weight range based on height
   * @param {number} heightCm - Height in centimeters
   * @returns {object} Ideal weight range
   */
  static getIdealWeightRange(heightCm) {
    const heightM = heightCm / 100;
    const minWeight = 18.5 * heightM * heightM;
    const maxWeight = 24.9 * heightM * heightM;
    
    return {
      min_weight_kg: Math.round(minWeight * 10) / 10,
      max_weight_kg: Math.round(maxWeight * 10) / 10,
      min_weight_lbs: Math.round(minWeight * 2.20462 * 10) / 10,
      max_weight_lbs: Math.round(maxWeight * 2.20462 * 10) / 10
    };
  }

  /**
   * Calculate weight needed to reach target BMI
   * @param {number} heightCm - Height in centimeters
   * @param {number} targetBMI - Target BMI value
   * @returns {number} Target weight in kg
   */
  static getTargetWeight(heightCm, targetBMI) {
    const heightM = heightCm / 100;
    return Math.round(targetBMI * heightM * heightM * 10) / 10;
  }

  /**
   * Calculate BMI change percentage
   * @param {number} currentBMI - Current BMI
   * @param {number} previousBMI - Previous BMI
   * @returns {object} BMI change information
   */
  static calculateBMIChange(currentBMI, previousBMI) {
    const change = currentBMI - previousBMI;
    const percentageChange = (change / previousBMI) * 100;
    
    return {
      absolute_change: Math.round(change * 100) / 100,
      percentage_change: Math.round(percentageChange * 100) / 100,
      direction: change > 0 ? 'increase' : change < 0 ? 'decrease' : 'no_change',
      significance: Math.abs(percentageChange) > 5 ? 'significant' : 'minor'
    };
  }

  /**
   * Validate BMI input parameters
   * @param {number} heightCm - Height in centimeters
   * @param {number} weightKg - Weight in kilograms
   * @returns {object} Validation result
   */
  static validateInputs(heightCm, weightKg) {
    const errors = [];
    
    if (!heightCm || heightCm <= 0) {
      errors.push('Height must be a positive number');
    } else if (heightCm < 50 || heightCm > 300) {
      errors.push('Height must be between 50 and 300 cm');
    }
    
    if (!weightKg || weightKg <= 0) {
      errors.push('Weight must be a positive number');
    } else if (weightKg < 20 || weightKg > 500) {
      errors.push('Weight must be between 20 and 500 kg');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * Get BMI category color for UI
   * @param {string} category - BMI category
   * @returns {string} Hex color code
   */
  static getCategoryColor(category) {
    const colors = {
      'Underweight': '#3498db',
      'Normal': '#27ae60',
      'Overweight': '#f39c12',
      'Obese': '#e74c3c'
    };
    
    return colors[category] || '#95a5a6';
  }

  /**
   * Format BMI value for display
   * @param {number} bmi - BMI value
   * @returns {string} Formatted BMI string
   */
  static formatBMI(bmi) {
    return `${bmi.toFixed(1)} kg/m²`;
  }
}

module.exports = BMICalculator;
