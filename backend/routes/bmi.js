const express = require('express');
const BMIResult = require('../models/BMIResult');
const { authenticateToken } = require('../middleware/auth');
const { validateBMICalculation, validateObjectId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Calculate BMI (without saving)
router.post('/calculate', validateBMICalculation, async (req, res) => {
  try {
    const { height_cm, weight_kg } = req.body;
    const userDob = req.user.dob;
    const userGender = req.user.gender;

    // Calculate BMI value
    const BMICalculator = require('../utils/bmiCalculator');
    const bmiValue = BMICalculator.calculateBMI(height_cm, weight_kg);
    
    // Get age at measurement
    const ageAtMeasurement = BMIResult.calculateAgeAtMeasurement(userDob);
    
    // Get BMI category
    const bmiCategory = await BMICalculator.getBMICategory(bmiValue, ageAtMeasurement, userGender);
    
    // Get detailed interpretation
    const interpretation = await BMICalculator.getBMIInterpretation(
      bmiValue, 
      ageAtMeasurement, 
      userGender
    );

    // Get percentile data for children
    let percentileData = null;
    if (ageAtMeasurement >= 2 && ageAtMeasurement <= 17) {
      try {
        const BMIPercentiles = require('../models/BMIPercentiles');
        const percentiles = await BMIPercentiles.getInterpolatedPercentiles(ageAtMeasurement, userGender);
        if (percentiles) {
          const calculatedPercentile = BMIPercentiles.calculatePercentile(bmiValue, percentiles);
          percentileData = {
            calculated_percentile: calculatedPercentile ? parseFloat(calculatedPercentile) : null,
            percentile_5th: parseFloat(percentiles.percentile_5th),
            percentile_85th: parseFloat(percentiles.percentile_85th),
            percentile_95th: parseFloat(percentiles.percentile_95th)
          };
        }
      } catch (error) {
        console.warn('Could not get percentile data for calculation:', error.message);
      }
    }

    res.json({
      success: true,
      message: 'BMI calculated successfully',
      data: {
        bmi_info: {
          value: bmiValue,
          category: bmiCategory,
          age_at_measurement: ageAtMeasurement,
          age_group: ageAtMeasurement < 18 ? 'child' : 'adult',
          interpretation: interpretation,
          percentile_data: percentileData
        },
        measurements: {
          height_cm: height_cm,
          weight_kg: weight_kg
        }
      }
    });

  } catch (error) {
    console.error('BMI calculation error:', error);
    res.status(500).json({
      success: false,
      message: 'BMI calculation failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Save BMI record
router.post('/save', validateBMICalculation, async (req, res) => {
  try {
    const { height_cm, weight_kg } = req.body;
    const userId = req.user.user_id;
    const userDob = req.user.dob;
    const userGender = req.user.gender;

    // Create BMI record with age and gender information
    const bmiId = await BMIResult.create(userId, height_cm, weight_kg, userDob, userGender);
    
    // Get the created record
    const bmiRecord = await BMIResult.findById(bmiId);
    
    // Get age at measurement
    const ageAtMeasurement = BMIResult.calculateAgeAtMeasurement(userDob);
    
    // Get detailed interpretation
    const BMICalculator = require('../utils/bmiCalculator');
    const interpretation = await BMICalculator.getBMIInterpretation(
      bmiRecord.bmi_value, 
      ageAtMeasurement, 
      userGender
    );

    res.status(201).json({
      success: true,
      message: 'BMI record saved successfully',
      data: {
        bmi_record: bmiRecord.getPublicData(),
        bmi_info: {
          value: bmiRecord.bmi_value,
          category: bmiRecord.bmi_category,
          age_at_measurement: ageAtMeasurement,
          age_group: ageAtMeasurement < 18 ? 'child' : 'adult',
          interpretation: interpretation
        }
      }
    });

  } catch (error) {
    console.error('BMI save error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save BMI record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get BMI history with pagination
router.get('/history', validatePagination, async (req, res) => {
  try {
    const userId = req.user.user_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const dateFrom = req.query.date_from || null;
    const dateTo = req.query.date_to || null;

    const bmiRecords = await BMIResult.findByUserIdWithDateRange(userId, limit, offset, dateFrom, dateTo);
    const totalRecords = await BMIResult.findByUserIdWithDateRange(userId, 1000, 0, dateFrom, dateTo); // Get total count

    res.json({
      success: true,
      message: 'BMI history retrieved successfully',
      data: {
        records: await Promise.all(bmiRecords.map(async (record) => {
          const publicData = record.getPublicData();
          const ageAtMeasurement = BMIResult.calculateAgeAtMeasurement(req.user.dob);
          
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
            ...publicData,
            age_at_measurement: ageAtMeasurement,
            percentile_data: percentileData
          };
        })),
        pagination: {
          current_page: page,
          total_pages: Math.ceil(totalRecords.length / limit),
          total_records: totalRecords.length,
          records_per_page: limit,
          has_next_page: page < Math.ceil(totalRecords.length / limit),
          has_previous_page: page > 1
        }
      }
    });

  } catch (error) {
    console.error('BMI history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve BMI history',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get recent BMI records
router.get('/recent', async (req, res) => {
  try {
    const userId = req.user.user_id;
    const limit = parseInt(req.query.limit) || 10;

    const recentRecords = await BMIResult.getRecentRecords(userId, limit);

    res.json({
      success: true,
      message: 'Recent BMI records retrieved successfully',
      data: {
        records: await Promise.all(recentRecords.map(async (record) => {
          const publicData = record.getPublicData();
          const ageAtMeasurement = BMIResult.calculateAgeAtMeasurement(req.user.dob);
          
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
            ...publicData,
            age_at_measurement: ageAtMeasurement,
            percentile_data: percentileData
          };
        }))
      }
    });

  } catch (error) {
    console.error('Recent BMI records error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve recent BMI records',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get BMI statistics
router.get('/statistics', async (req, res) => {
  try {
    const userId = req.user.user_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const dateFrom = req.query.date_from || null;
    const dateTo = req.query.date_to || null;

    const [statistics, categoryDistribution, trendData, paginatedTrendData] = await Promise.all([
      BMIResult.getStatistics(userId, dateFrom, dateTo),
      BMIResult.getCategoryDistribution(userId, dateFrom, dateTo),
      BMIResult.getTrendData(userId, 30, dateFrom, dateTo),
      BMIResult.getTrendDataWithPagination(userId, limit, offset, dateFrom, dateTo)
    ]);

    // Calculate additional statistics
    const currentBMI = trendData.length > 0 ? trendData[0].bmi_value : null;
    const previousBMI = trendData.length > 1 ? trendData[1].bmi_value : null;
    const bmiChange = currentBMI && previousBMI ? currentBMI - previousBMI : null;

    // Get total count for pagination
    const totalRecords = await BMIResult.getTrendDataCount(userId, dateFrom, dateTo);

    res.json({
      success: true,
      message: 'BMI statistics retrieved successfully',
      data: {
        overview: {
          total_records: parseInt(statistics.total_records),
          average_bmi: parseFloat(statistics.average_bmi).toFixed(2),
          min_bmi: parseFloat(statistics.min_bmi).toFixed(2),
          max_bmi: parseFloat(statistics.max_bmi).toFixed(2),
          current_bmi: currentBMI ? parseFloat(currentBMI).toFixed(2) : null,
          bmi_change: bmiChange ? parseFloat(bmiChange).toFixed(2) : null,
          first_record: statistics.first_record,
          latest_record: statistics.latest_record,
          user_age_group: req.user.getAge() < 18 ? 'child' : 'adult'
        },
        category_distribution: categoryDistribution,
        trend_data: await Promise.all(paginatedTrendData.map(async (record) => {
          const ageAtMeasurement = BMIResult.calculateAgeAtMeasurement(req.user.dob);
          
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
            date: record.recorded_at,
            bmi_value: parseFloat(record.bmi_value).toFixed(2),
            bmi_category: record.bmi_category,
            age_at_measurement: ageAtMeasurement,
            age_group: ageAtMeasurement < 18 ? 'child' : 'adult',
            weight_kg: parseFloat(record.weight_kg).toFixed(2),
            height_cm: parseFloat(record.height_cm).toFixed(2),
            percentile_data: percentileData
          };
        })),
        pagination: {
          current_page: page,
          total_pages: Math.ceil(totalRecords / limit),
          total_records: totalRecords,
          records_per_page: limit,
          has_next_page: page < Math.ceil(totalRecords / limit),
          has_previous_page: page > 1
        }
      }
    });

  } catch (error) {
    console.error('BMI statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve BMI statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get specific BMI record
router.get('/:id', validateObjectId, async (req, res) => {
  try {
    const bmiId = req.params.id;
    const userId = req.user.user_id;

    const bmiRecord = await BMIResult.findByIdWithUser(bmiId, userId);
    
    if (!bmiRecord) {
      return res.status(404).json({
        success: false,
        message: 'BMI record not found'
      });
    }

    // Get detailed interpretation
    const BMICalculator = require('../utils/bmiCalculator');
    const interpretation = BMICalculator.getBMIInterpretation(
      bmiRecord.bmi_value,
      BMIResult.calculateAgeAtMeasurement(req.user.dob), // Calculate age dynamically from DOB
      req.user.gender
    );

    res.json({
      success: true,
      message: 'BMI record retrieved successfully',
      data: {
        record: {
          bmi_id: bmiRecord.bmi_id,
          user_id: bmiRecord.user_id,
          height_cm: parseFloat(bmiRecord.height_cm).toFixed(2),
          weight_kg: parseFloat(bmiRecord.weight_kg).toFixed(2),
          bmi_value: parseFloat(bmiRecord.bmi_value).toFixed(2),
          bmi_category: bmiRecord.bmi_category,
          age_at_measurement: BMIResult.calculateAgeAtMeasurement(req.user.dob), // Calculate age dynamically from DOB
          age_group: BMIResult.calculateAgeAtMeasurement(req.user.dob) < 18 ? 'child' : 'adult',
          recorded_at: bmiRecord.recorded_at,
          interpretation: interpretation
        }
      }
    });

  } catch (error) {
    console.error('Get BMI record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve BMI record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Delete BMI record
router.delete('/:id', validateObjectId, async (req, res) => {
  try {
    const bmiId = req.params.id;
    const userId = req.user.user_id;

    const deleted = await BMIResult.delete(bmiId, userId);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'BMI record not found or you do not have permission to delete it'
      });
    }

    res.json({
      success: true,
      message: 'BMI record deleted successfully'
    });

  } catch (error) {
    console.error('Delete BMI record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete BMI record',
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

module.exports = router;
