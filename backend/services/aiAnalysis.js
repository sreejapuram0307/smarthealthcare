// AI Health Analysis Service
// This is a rule-based system. In production, replace with ML model API

const analyzeHealthData = (healthData, previousData = []) => {
  try {
    const analysis = {
      conditionStatus: 'normal',
      predictedDiseases: [],
      riskLevel: 'low'
    };

    // Analyze Heart Rate
    if (healthData.heartRate) {
      if (healthData.heartRate < 60) {
        analysis.predictedDiseases.push({
          name: 'Bradycardia',
          riskLevel: healthData.heartRate < 50 ? 'high' : 'medium'
        });
        if (healthData.heartRate < 50) {
          analysis.conditionStatus = 'critical';
          analysis.riskLevel = 'high';
        } else if (analysis.conditionStatus === 'normal') {
          analysis.conditionStatus = 'warning';
          analysis.riskLevel = 'medium';
        }
      } else if (healthData.heartRate > 100) {
        analysis.predictedDiseases.push({
          name: 'Tachycardia',
          riskLevel: healthData.heartRate > 120 ? 'high' : 'medium'
        });
        if (healthData.heartRate > 120) {
          analysis.conditionStatus = 'critical';
          analysis.riskLevel = 'high';
        } else if (analysis.conditionStatus === 'normal') {
          analysis.conditionStatus = 'warning';
          analysis.riskLevel = 'medium';
        }
      }
    }

    // Analyze SpO2
    if (healthData.spO2) {
      if (healthData.spO2 < 95) {
        analysis.predictedDiseases.push({
          name: 'Hypoxemia',
          riskLevel: healthData.spO2 < 90 ? 'high' : 'medium'
        });
        if (healthData.spO2 < 90) {
          analysis.conditionStatus = 'critical';
          analysis.riskLevel = 'high';
        } else if (analysis.conditionStatus === 'normal') {
          analysis.conditionStatus = 'warning';
          analysis.riskLevel = 'medium';
        }
      }
    }

    // Analyze Body Temperature
    if (healthData.bodyTemperature) {
      if (healthData.bodyTemperature < 36.1) {
        analysis.predictedDiseases.push({
          name: 'Hypothermia',
          riskLevel: healthData.bodyTemperature < 35 ? 'high' : 'medium'
        });
        if (healthData.bodyTemperature < 35) {
          analysis.conditionStatus = 'critical';
          analysis.riskLevel = 'high';
        } else if (analysis.conditionStatus === 'normal') {
          analysis.conditionStatus = 'warning';
          analysis.riskLevel = 'medium';
        }
      } else if (healthData.bodyTemperature > 37.5) {
        analysis.predictedDiseases.push({
          name: 'Fever/Infection',
          riskLevel: healthData.bodyTemperature > 39 ? 'high' : 'medium'
        });
        if (healthData.bodyTemperature > 39) {
          analysis.conditionStatus = 'critical';
          analysis.riskLevel = 'high';
        } else if (analysis.conditionStatus === 'normal') {
          analysis.conditionStatus = 'warning';
          analysis.riskLevel = 'medium';
        }
      }
    }

    // Analyze Blood Pressure
    if (healthData.bloodPressure) {
      const { systolic, diastolic } = healthData.bloodPressure;
      
      if (systolic < 90 || diastolic < 60) {
        analysis.predictedDiseases.push({
          name: 'Hypotension',
          riskLevel: systolic < 80 ? 'high' : 'medium'
        });
        if (systolic < 80) {
          analysis.conditionStatus = 'critical';
          analysis.riskLevel = 'high';
        } else if (analysis.conditionStatus === 'normal') {
          analysis.conditionStatus = 'warning';
          analysis.riskLevel = 'medium';
        }
      } else if (systolic >= 140 || diastolic >= 90) {
        analysis.predictedDiseases.push({
          name: 'Hypertension',
          riskLevel: systolic >= 180 ? 'high' : 'medium'
        });
        if (systolic >= 180) {
          analysis.conditionStatus = 'critical';
          analysis.riskLevel = 'high';
        } else if (analysis.conditionStatus === 'normal') {
          analysis.conditionStatus = 'warning';
          analysis.riskLevel = 'medium';
        }
      }
    }

    // Analyze Cholesterol
    if (healthData.cholesterol) {
      if (healthData.cholesterol > 200) {
        analysis.predictedDiseases.push({
          name: 'Hypercholesterolemia',
          riskLevel: healthData.cholesterol > 240 ? 'high' : 'medium'
        });
        if (healthData.cholesterol > 240) {
          if (analysis.conditionStatus === 'normal') {
            analysis.conditionStatus = 'warning';
            analysis.riskLevel = 'high';
          }
        } else if (analysis.conditionStatus === 'normal') {
          analysis.conditionStatus = 'warning';
          analysis.riskLevel = 'medium';
        }
      }
    }

    // Analyze trends from previous data
    if (previousData.length > 0) {
      const recentData = previousData.slice(0, 5); // Last 5 readings
      
      // Check for deteriorating trends
      if (healthData.heartRate && recentData.length > 0) {
        const avgHeartRate = recentData.reduce((sum, d) => sum + (d.heartRate || 0), 0) / recentData.length;
        if (healthData.heartRate > avgHeartRate * 1.2) {
          analysis.predictedDiseases.push({
            name: 'Rapid Heart Rate Increase',
            riskLevel: 'medium'
          });
          if (analysis.conditionStatus === 'normal') {
            analysis.conditionStatus = 'warning';
          }
        }
      }

      if (healthData.spO2 && recentData.length > 0) {
        const avgSpO2 = recentData.reduce((sum, d) => sum + (d.spO2 || 0), 0) / recentData.length;
        if (healthData.spO2 < avgSpO2 - 5) {
          analysis.predictedDiseases.push({
            name: 'Oxygen Saturation Decline',
            riskLevel: 'high'
          });
          analysis.conditionStatus = 'critical';
          analysis.riskLevel = 'high';
        }
      }
    }

    // Remove duplicate diseases
    const uniqueDiseases = [];
    const seen = new Set();
    analysis.predictedDiseases.forEach(disease => {
      if (!seen.has(disease.name)) {
        seen.add(disease.name);
        uniqueDiseases.push(disease);
      }
    });
    analysis.predictedDiseases = uniqueDiseases;

    return analysis;
  } catch (error) {
    console.error('AI Analysis error:', error);
    // Return safe default on error
    return {
      conditionStatus: 'normal',
      predictedDiseases: [],
      riskLevel: 'low',
      error: 'Analysis failed, please try again'
    };
  }
};

module.exports = { analyzeHealthData };
