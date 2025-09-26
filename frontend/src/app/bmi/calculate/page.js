'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout/Layout';
import { 
  Calculator, 
  Save, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Info,
  Heart
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function BMICalculatePage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [bmiResult, setBmiResult] = useState(null);
  const [measurements, setMeasurements] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5001/api/bmi/calculate', {
        height_cm: parseFloat(data.height_cm),
        weight_kg: parseFloat(data.weight_kg),
      });

      if (response.data.success) {
        setBmiResult(response.data.data);
        setMeasurements({
          height_cm: parseFloat(data.height_cm),
          weight_kg: parseFloat(data.weight_kg),
        });
        toast.success('BMI calculated successfully!');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to calculate BMI';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!measurements) return;
    
    setIsSaving(true);
    try {
      const response = await axios.post('http://localhost:5001/api/bmi/save', {
        height_cm: measurements.height_cm,
        weight_kg: measurements.weight_kg,
      });

      if (response.data.success) {
        toast.success('BMI record saved successfully!');
        setBmiResult(null);
        setMeasurements(null);
        reset();
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to save BMI record';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const getBMICategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'underweight':
        return 'bg-bmi-underweight';
      case 'normal':
      case 'normal weight':
      case 'healthy weight':
        return 'bg-bmi-normal';
      case 'overweight':
        return 'bg-bmi-overweight';
      case 'obese':
        return 'bg-bmi-obese';
      default:
        return 'bg-secondary-500';
    }
  };

  const getBMIIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'underweight':
        return <AlertCircle className="h-8 w-8" />;
      case 'normal':
        return <CheckCircle className="h-8 w-8" />;
      case 'overweight':
        return <AlertCircle className="h-8 w-8" />;
      case 'obese':
        return <AlertCircle className="h-8 w-8" />;
      default:
        return <Heart className="h-8 w-8" />;
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 mb-4">
            <div className="p-3 bg-primary-100 rounded-full self-start">
              <Calculator className="h-6 w-6 sm:h-8 sm:w-8 text-primary-500" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-secondary-950">BMI Calculator</h1>
              <p className="text-sm sm:text-base text-secondary-600">
                Calculate your Body Mass Index with age-appropriate insights
              </p>
            </div>
          </div>
          
          {/* User Info */}
          <div className="bg-accent-100 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Info className="h-5 w-5 text-primary-500" />
              <div>
                <p className="text-sm font-medium text-secondary-700">
                  {user?.first_name} {user?.last_name} • {user?.age} years old • {user?.age_group === 'child' ? 'Child' : 'Adult'}
                </p>
                <p className="text-xs text-secondary-600">
                  BMI will be interpreted using {user?.age_group === 'child' ? 'age and gender-specific percentiles' : 'standard adult categories'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Calculator Form */}
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4 sm:mb-6">Enter Your Measurements</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
              {/* Height */}
              <div>
                <label htmlFor="height_cm" className="form-label">
                  Height (cm)
                </label>
                <input
                  {...register('height_cm', { 
                    required: 'Height is required',
                    min: { value: 50, message: 'Height must be at least 50 cm' },
                    max: { value: 300, message: 'Height must be less than 300 cm' }
                  })}
                  type="number"
                  step="0.1"
                  id="height_cm"
                  className="form-input"
                  placeholder="Enter your height in centimeters"
                />
                {errors.height_cm && (
                  <p className="form-error">{errors.height_cm.message}</p>
                )}
              </div>

              {/* Weight */}
              <div>
                <label htmlFor="weight_kg" className="form-label">
                  Weight (kg)
                </label>
                <input
                  {...register('weight_kg', { 
                    required: 'Weight is required',
                    min: { value: 20, message: 'Weight must be at least 20 kg' },
                    max: { value: 500, message: 'Weight must be less than 500 kg' }
                  })}
                  type="number"
                  step="0.1"
                  id="weight_kg"
                  className="form-input"
                  placeholder="Enter your weight in kilograms"
                />
                {errors.weight_kg && (
                  <p className="form-error">{errors.weight_kg.message}</p>
                )}
              </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full"
            >
              {isLoading ? (
                <>
                  <div className="spinner h-5 w-5 mr-2"></div>
                  Calculating...
                </>
              ) : (
                <>
                  <Calculator className="h-5 w-5 mr-2" />
                  Calculate BMI
                </>
              )}
            </button>
            </form>
          </div>

          {/* Results */}
          <div className="space-y-4 sm:space-y-6">
            {bmiResult && (
              <>
                {/* BMI Result Card */}
                <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-bounce-in">
                  <div className="text-center mb-4 sm:mb-6">
                    <div className={`inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full text-white mb-3 sm:mb-4 ${getBMICategoryColor(bmiResult.bmi_info.category)}`}>
                      {getBMIIcon(bmiResult.bmi_info.category)}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-secondary-950 mb-2">
                      Your BMI: {bmiResult.bmi_info.value}
                    </h2>
                    <div className={`inline-block px-3 sm:px-4 py-2 rounded-full text-white font-semibold text-sm sm:text-base ${getBMICategoryColor(bmiResult.bmi_info.category)}`}>
                      {bmiResult.bmi_info.category}
                    </div>
                  </div>

                  {/* BMI Info */}
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="text-center p-3 sm:p-4 bg-accent-100 rounded-lg">
                      <div className="text-base sm:text-lg font-semibold text-secondary-950">
                        {bmiResult.measurements.height_cm} cm
                      </div>
                      <div className="text-xs sm:text-sm text-secondary-600">Height</div>
                    </div>
                    <div className="text-center p-3 sm:p-4 bg-accent-100 rounded-lg">
                      <div className="text-base sm:text-lg font-semibold text-secondary-950">
                        {bmiResult.measurements.weight_kg} kg
                      </div>
                      <div className="text-xs sm:text-sm text-secondary-600">Weight</div>
                    </div>
                  </div>

                  {/* Age Group Info */}
                  <div className="text-center p-3 sm:p-4 bg-primary-100 rounded-lg mb-4 sm:mb-6">
                    <div className="text-xs sm:text-sm font-medium text-primary-700">
                      Age at Measurement: {bmiResult.bmi_info.age_at_measurement} years
                    </div>
                    <div className="text-xs text-primary-600">
                      {bmiResult.bmi_info.age_group === 'child' ? 'Child BMI Category' : 'Adult BMI Category'}
                    </div>
                  </div>

                  {/* Percentile Info for Children */}
                  {bmiResult.bmi_info.percentile_data && (
                    <div className="text-center p-3 sm:p-4 bg-accent-100 rounded-lg mb-4 sm:mb-6">
                      <div className="text-sm font-semibold text-secondary-950 mb-2">
                        BMI Percentile Information
                      </div>
                      <div className="text-lg font-bold text-primary-600 mb-1">
                        {bmiResult.bmi_info.percentile_data.calculated_percentile ? parseFloat(bmiResult.bmi_info.percentile_data.calculated_percentile).toFixed(1) : 'N/A'}th Percentile
                      </div>
                      <div className="text-xs text-secondary-600">
                        Range: {bmiResult.bmi_info.percentile_data.percentile_5th} - {bmiResult.bmi_info.percentile_data.percentile_95th}
                      </div>
                      <div className="text-xs text-secondary-500 mt-1">
                        Based on CDC growth charts for {bmiResult.bmi_info.age_at_measurement}-year-old {user?.gender?.toLowerCase()}
                      </div>
                    </div>
                  )}

                  {/* Save Button */}
                  <div className="text-center">
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="btn-primary w-full sm:w-auto px-8"
                    >
                      {isSaving ? (
                        <>
                          <div className="spinner h-5 w-5 mr-2"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-5 w-5 mr-2" />
                          Save BMI Record
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Interpretation */}
                {bmiResult.bmi_info.interpretation && (
                  <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
                    <h3 className="text-base sm:text-lg font-semibold text-secondary-950 mb-3 sm:mb-4">Health Insights</h3>
                    
                    <div className="mb-4">
                      <p className="text-secondary-700 mb-3">
                        {bmiResult.bmi_info.interpretation.description}
                      </p>
                      
                      {bmiResult.bmi_info.interpretation.percentile_info && (
                        <div className="p-3 bg-accent-100 rounded-lg mb-4">
                          <p className="text-sm font-medium text-secondary-700">
                            {bmiResult.bmi_info.interpretation.percentile_info}
                          </p>
                          {bmiResult.bmi_info.age_group === 'child' && (
                            <p className="text-xs text-secondary-600 mt-1">
                              Based on CDC growth charts for {bmiResult.bmi_info.age_at_measurement}-year-old {user?.gender?.toLowerCase()}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Health Risks */}
                    {bmiResult.bmi_info.interpretation.health_risks?.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-medium text-secondary-950 mb-2">Health Considerations:</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {bmiResult.bmi_info.interpretation.health_risks.map((risk, index) => (
                            <li key={index} className="text-sm text-secondary-700">{risk}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Recommendations */}
                    {bmiResult.bmi_info.interpretation.recommendations?.length > 0 && (
                      <div>
                        <h4 className="font-medium text-secondary-950 mb-2">Recommendations:</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {bmiResult.bmi_info.interpretation.recommendations.map((rec, index) => (
                            <li key={index} className="text-sm text-secondary-700">{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* BMI Categories Reference */}
            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
              <h3 className="text-base sm:text-lg font-semibold text-secondary-950 mb-3 sm:mb-4">BMI Categories</h3>
              
              {user?.age_group === 'child' ? (
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-bmi-underweight rounded-lg">
                    <span className="text-white font-medium text-sm sm:text-base">Underweight</span>
                    <span className="text-white text-xs sm:text-sm">Below 5th percentile</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-bmi-normal rounded-lg">
                    <span className="text-white font-medium text-sm sm:text-base">Healthy weight</span>
                    <span className="text-white text-xs sm:text-sm">5th to 85th percentile</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-bmi-overweight rounded-lg">
                    <span className="text-white font-medium text-sm sm:text-base">Overweight</span>
                    <span className="text-white text-xs sm:text-sm">85th to 95th percentile</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-bmi-obese rounded-lg">
                    <span className="text-white font-medium text-sm sm:text-base">Obese</span>
                    <span className="text-white text-xs sm:text-sm">95th percentile or above</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-bmi-underweight rounded-lg">
                    <span className="text-white font-medium text-sm sm:text-base">Underweight</span>
                    <span className="text-white text-xs sm:text-sm">Below 18.5</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-bmi-normal rounded-lg">
                    <span className="text-white font-medium text-sm sm:text-base">Normal weight</span>
                    <span className="text-white text-xs sm:text-sm">18.5 - 24.9</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-bmi-overweight rounded-lg">
                    <span className="text-white font-medium text-sm sm:text-base">Overweight</span>
                    <span className="text-white text-xs sm:text-sm">25.0 - 29.9</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-bmi-obese rounded-lg">
                    <span className="text-white font-medium text-sm sm:text-base">Obese</span>
                    <span className="text-white text-xs sm:text-sm">30.0 or above</span>
                  </div>
                </div>
              )}
              
              <div className="mt-4 p-3 bg-accent-100 rounded-lg">
                <p className="text-xs text-secondary-600">
                  {user?.age_group === 'child' 
                    ? 'Child BMI categories are based on age and gender-specific percentiles from CDC growth charts (2-17 years).'
                    : 'Adult BMI categories are based on standard cutoff values (18+ years).'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
