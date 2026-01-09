import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [healthData, setHealthData] = useState({
    heartRate: '',
    spO2: '',
    bodyTemperature: '',
    humidity: '',
    cholesterol: '',
    systolic: '',
    diastolic: ''
  });
  const [healthHistory, setHealthHistory] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchProfile();
    fetchHealthData();
    fetchReports();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/patient/profile`);
      setProfile(response.data.patient);
    } catch (error) {
      console.error('Fetch profile error:', error);
      toast.error('Failed to load profile');
    }
  };

  const fetchHealthData = async () => {
    try {
      const response = await axios.get(`${API_URL}/patient/health-data`);
      setHealthHistory(response.data.healthData);
      if (response.data.healthData.length > 0) {
        setAiAnalysis(response.data.healthData[0].aiAnalysis);
      }
    } catch (error) {
      console.error('Fetch health data error:', error);
    }
  };

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${API_URL}/patient/reports`);
      setReports(response.data.reports);
    } catch (error) {
      console.error('Fetch reports error:', error);
    }
  };

  const handleInputChange = (e) => {
    setHealthData({
      ...healthData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateHealthData = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...healthData,
        bloodPressure: healthData.systolic && healthData.diastolic ? {
          systolic: parseFloat(healthData.systolic),
          diastolic: parseFloat(healthData.diastolic)
        } : undefined
      };

      // Remove empty fields
      Object.keys(payload).forEach(key => {
        if (payload[key] === '' || payload[key] === undefined) {
          delete payload[key];
        }
      });

      if (payload.bloodPressure) {
        delete payload.systolic;
        delete payload.diastolic;
      }

      const response = await axios.post(`${API_URL}/patient/health-data`, payload);
      toast.success('Health data updated successfully!');
      setAiAnalysis(response.data.aiAnalysis);
      await fetchHealthData();
      
      // Reset form
      setHealthData({
        heartRate: '',
        spO2: '',
        bodyTemperature: '',
        humidity: '',
        cholesterol: '',
        systolic: '',
        diastolic: ''
      });
    } catch (error) {
      console.error('Update health data error:', error);
      toast.error(error.response?.data?.message || 'Failed to update health data');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('report', file);
    formData.append('description', 'Medical report');

    try {
      await axios.post(`${API_URL}/patient/upload-report`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Report uploaded successfully!');
      fetchReports();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload report');
    }
  };

  const handleEmergency = async () => {
    if (!window.confirm('Are you sure you want to trigger an emergency alert?')) {
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/patient/emergency`);
      toast.success(`Emergency alert sent! ${response.data.alertsSent} email(s) sent.`);
    } catch (error) {
      console.error('Emergency error:', error);
      toast.error('Failed to send emergency alert');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return '#dc3545';
      case 'warning': return '#ffc107';
      case 'normal': return '#28a745';
      default: return '#6c757d';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Patient Dashboard</h1>
        <div>
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ marginLeft: '10px' }}>
            Logout
          </button>
        </div>
      </header>

      <div className="container">
        <div className="dashboard-grid">
          <div className="card">
            <h2>Profile Information</h2>
            {profile && (
              <div>
                <p><strong>Name:</strong> {profile.name}</p>
                <p><strong>Email:</strong> {profile.email}</p>
                <p><strong>Patient ID:</strong> <span style={{ color: '#007bff', fontWeight: 'bold' }}>{profile.uniqueId}</span></p>
                <p><strong>Phone:</strong> {profile.phone || 'N/A'}</p>
                <p><strong>Address:</strong> {profile.address || 'N/A'}</p>
              </div>
            )}
          </div>

          <div className="card">
            <h2>AI Health Analysis</h2>
            {aiAnalysis ? (
              <div>
                <p>
                  <strong>Condition Status:</strong>{' '}
                  <span style={{ color: getStatusColor(aiAnalysis.conditionStatus), textTransform: 'uppercase', fontWeight: 'bold' }}>
                    {aiAnalysis.conditionStatus}
                  </span>
                </p>
                <p>
                  <strong>Risk Level:</strong>{' '}
                  <span style={{ color: getStatusColor(aiAnalysis.riskLevel === 'high' ? 'critical' : aiAnalysis.riskLevel === 'medium' ? 'warning' : 'normal'), textTransform: 'uppercase' }}>
                    {aiAnalysis.riskLevel}
                  </span>
                </p>
                {aiAnalysis.predictedDiseases && aiAnalysis.predictedDiseases.length > 0 && (
                  <div>
                    <strong>Predicted Conditions:</strong>
                    <ul>
                      {aiAnalysis.predictedDiseases.map((disease, idx) => (
                        <li key={idx}>
                          {disease.name} (Risk: {disease.riskLevel})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p>No analysis available. Update your health data to get AI analysis.</p>
            )}
          </div>

          <div className="card">
            <h2>Update Health Data</h2>
            <form onSubmit={handleUpdateHealthData}>
              <div className="form-group">
                <label>Heart Rate (bpm)</label>
                <input
                  type="number"
                  name="heartRate"
                  value={healthData.heartRate}
                  onChange={handleInputChange}
                  placeholder="e.g., 72"
                />
              </div>
              <div className="form-group">
                <label>SpO2 (%)</label>
                <input
                  type="number"
                  name="spO2"
                  value={healthData.spO2}
                  onChange={handleInputChange}
                  placeholder="e.g., 98"
                />
              </div>
              <div className="form-group">
                <label>Body Temperature (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  name="bodyTemperature"
                  value={healthData.bodyTemperature}
                  onChange={handleInputChange}
                  placeholder="e.g., 36.5"
                />
              </div>
              <div className="form-group">
                <label>Humidity (%)</label>
                <input
                  type="number"
                  name="humidity"
                  value={healthData.humidity}
                  onChange={handleInputChange}
                  placeholder="e.g., 50"
                />
              </div>
              <div className="form-group">
                <label>Cholesterol (mg/dL)</label>
                <input
                  type="number"
                  name="cholesterol"
                  value={healthData.cholesterol}
                  onChange={handleInputChange}
                  placeholder="e.g., 200"
                />
              </div>
              <div className="form-group">
                <label>Blood Pressure</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="number"
                    name="systolic"
                    value={healthData.systolic}
                    onChange={handleInputChange}
                    placeholder="Systolic"
                    style={{ flex: 1 }}
                  />
                  <span>/</span>
                  <input
                    type="number"
                    name="diastolic"
                    value={healthData.diastolic}
                    onChange={handleInputChange}
                    placeholder="Diastolic"
                    style={{ flex: 1 }}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Updating...' : 'Update Data'}
              </button>
            </form>
          </div>

          <div className="card">
            <h2>Medical Reports</h2>
            <div className="form-group">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
              />
            </div>
            <div>
              {reports.length > 0 ? (
                <ul>
                  {reports.map((report) => (
                    <li key={report._id}>
                      <a href={`${API_URL.replace('/api', '')}/${report.filePath}`} target="_blank" rel="noopener noreferrer">
                        {report.fileName}
                      </a>
                      <span style={{ marginLeft: '10px', color: '#666', fontSize: '14px' }}>
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No reports uploaded yet.</p>
              )}
            </div>
          </div>

          <div className="card">
            <h2>Health Data History</h2>
            {healthHistory.length > 0 ? (
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {healthHistory.slice(0, 10).map((data) => (
                  <div key={data._id} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
                    <p><strong>{new Date(data.createdAt).toLocaleString()}</strong></p>
                    {data.heartRate && <p>Heart Rate: {data.heartRate} bpm</p>}
                    {data.spO2 && <p>SpO2: {data.spO2}%</p>}
                    {data.bodyTemperature && <p>Temperature: {data.bodyTemperature}°C</p>}
                    {data.bloodPressure && (
                      <p>BP: {data.bloodPressure.systolic}/{data.bloodPressure.diastolic} mmHg</p>
                    )}
                    {data.aiAnalysis && (
                      <p style={{ color: getStatusColor(data.aiAnalysis.conditionStatus) }}>
                        Status: {data.aiAnalysis.conditionStatus.toUpperCase()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p>No health data recorded yet.</p>
            )}
          </div>

          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <h2>Quick Actions</h2>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => toast.info('Appointment booking feature coming soon!')}>
                Book Appointment
              </button>
              <button className="btn btn-danger" onClick={handleEmergency}>
                🚨 Emergency Alert
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
