const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  try {
    return nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  } catch (error) {
    console.error('Email transporter creation error:', error);
    return null;
  }
};

// Send email function
const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    
    if (!transporter) {
      console.error('Email transporter not available');
      return { success: false, error: 'Email service not configured' };
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error);
    return { success: false, error: error.message };
  }
};

// Emergency alert email
const sendEmergencyAlert = async (patient, caregiver, doctor) => {
  const patientName = patient.name;
  const patientId = patient.uniqueId;
  const timestamp = new Date().toLocaleString();

  const subject = `🚨 EMERGENCY ALERT - Patient ${patientName} (${patientId})`;

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #e74c3c; text-align: center;">🚨 EMERGENCY ALERT</h2>
        <hr style="border: 1px solid #e74c3c; margin: 20px 0;">
        <p style="font-size: 16px; line-height: 1.6;">
          <strong>Patient Name:</strong> ${patientName}<br>
          <strong>Patient ID:</strong> ${patientId}<br>
          <strong>Time:</strong> ${timestamp}
        </p>
        <p style="font-size: 16px; line-height: 1.6; color: #e74c3c;">
          <strong>The patient has triggered an emergency alert. Please take immediate action.</strong>
        </p>
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0; color: #856404;">
            Please contact the patient immediately or visit the dashboard for more information.
          </p>
        </div>
        <p style="font-size: 14px; color: #666; margin-top: 30px;">
          This is an automated alert from Smart Healthcare System.
        </p>
      </div>
    </div>
  `;

  const results = [];

  if (caregiver && caregiver.email) {
    const result = await sendEmail(caregiver.email, subject, html);
    results.push({ recipient: 'caregiver', ...result });
  }

  if (doctor && doctor.email) {
    const result = await sendEmail(doctor.email, subject, html);
    results.push({ recipient: 'doctor', ...result });
  }

  return results;
};

// Critical health condition alert
const sendCriticalHealthAlert = async (patient, caregiver, doctor, healthData, aiAnalysis) => {
  const patientName = patient.name;
  const patientId = patient.uniqueId;
  const timestamp = new Date().toLocaleString();

  const subject = `⚠️ CRITICAL HEALTH ALERT - Patient ${patientName} (${patientId})`;

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #f39c12; text-align: center;">⚠️ CRITICAL HEALTH ALERT</h2>
        <hr style="border: 1px solid #f39c12; margin: 20px 0;">
        <p style="font-size: 16px; line-height: 1.6;">
          <strong>Patient Name:</strong> ${patientName}<br>
          <strong>Patient ID:</strong> ${patientId}<br>
          <strong>Time:</strong> ${timestamp}
        </p>
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #856404; margin-top: 0;">AI Health Analysis Results:</h3>
          <p style="margin: 5px 0;"><strong>Condition Status:</strong> <span style="color: #e74c3c; text-transform: uppercase;">${aiAnalysis.conditionStatus}</span></p>
          <p style="margin: 5px 0;"><strong>Risk Level:</strong> <span style="color: #e74c3c; text-transform: uppercase;">${aiAnalysis.riskLevel}</span></p>
          ${aiAnalysis.predictedDiseases && aiAnalysis.predictedDiseases.length > 0 ? `
            <p style="margin: 5px 0;"><strong>Predicted Diseases:</strong></p>
            <ul style="margin: 5px 0; padding-left: 20px;">
              ${aiAnalysis.predictedDiseases.map(disease => 
                `<li>${disease.name} (Risk: ${disease.riskLevel})</li>`
              ).join('')}
            </ul>
          ` : ''}
        </div>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Latest Health Data:</h3>
          ${healthData.heartRate ? `<p style="margin: 5px 0;">Heart Rate: ${healthData.heartRate} bpm</p>` : ''}
          ${healthData.spO2 ? `<p style="margin: 5px 0;">SpO2: ${healthData.spO2}%</p>` : ''}
          ${healthData.bodyTemperature ? `<p style="margin: 5px 0;">Temperature: ${healthData.bodyTemperature}°C</p>` : ''}
          ${healthData.bloodPressure ? `<p style="margin: 5px 0;">Blood Pressure: ${healthData.bloodPressure.systolic}/${healthData.bloodPressure.diastolic} mmHg</p>` : ''}
          ${healthData.cholesterol ? `<p style="margin: 5px 0;">Cholesterol: ${healthData.cholesterol} mg/dL</p>` : ''}
        </div>
        <p style="font-size: 14px; color: #666; margin-top: 30px;">
          This is an automated alert from Smart Healthcare System AI Analysis.
        </p>
      </div>
    </div>
  `;

  const results = [];

  if (caregiver && caregiver.email) {
    const result = await sendEmail(caregiver.email, subject, html);
    results.push({ recipient: 'caregiver', ...result });
  }

  if (doctor && doctor.email) {
    const result = await sendEmail(doctor.email, subject, html);
    results.push({ recipient: 'doctor', ...result });
  }

  return results;
};

module.exports = {
  sendEmail,
  sendEmergencyAlert,
  sendCriticalHealthAlert
};
