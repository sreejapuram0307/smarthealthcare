import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const CaregiverDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');
  const [linkedPatient, setLinkedPatient] = useState(null);
  const [healthData, setHealthData] = useState([]);
  const [reports, setReports] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchLinkedPatient();
  }, []);

  useEffect(() => {
    if (linkedPatient) {
      fetchHealthData();
      fetchReports();
      fetchAppointments();
    }
  }, [linkedPatient]);

  const fetchLinkedPatient = async () => {
    try {
      const response = await axios.get(`${API_URL}/caregiver/patient`);
      setLinkedPatient(response.data.patient);
    } catch (error) {
      if (error.response?.status !== 404) {
        console.error('Fetch patient error:', error);
      }
    }
  };

  const fetchHealthData = async () => {
    try {
      const response = await axios.get(`${API_URL}/caregiver/patient/health-data`);
      setHealthData(response.data.healthData);
    } catch (error) {
      console.error('Fetch health data error:', error);
    }
  };

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${API_URL}/caregiver/reports`);
      setReports(response.data.reports || []);
    } catch (error) {
      console.error('Fetch reports error:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await axios.get(`${API_URL}/caregiver/appointments`);
      setAppointments(response.data.appointments);
    } catch (error) {
      console.error('Fetch appointments error:', error);
    }
  };

  const handleLinkPatient = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/caregiver/link-patient`, {
        patientId: patientId.trim()
      });
      setLinkedPatient(response.data.patient);
      toast.success('Patient linked successfully!');
      setPatientId('');
    } catch (error) {
      console.error('Link patient error:', error);
      toast.error(error.response?.data?.message || 'Failed to link patient');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!linkedPatient) {
      toast.error('Please link a patient first');
      return;
    }

    const formData = new FormData();
    formData.append('report', file);
    formData.append('description', 'Medical report');

    try {
      await axios.post(`${API_URL}/caregiver/upload-report`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Report uploaded successfully!');
      fetchReports();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload report');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return '#dc3545';
      case 'warning': return '#ffc107';
      case 'normal': return '#28a745';
      default: return '#6c757d';
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Caregiver Dashboard</h1>
        <div>
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ marginLeft: '10px' }}>
            Logout
          </button>
        </div>
      </header>

      <div className="container">
        {!linkedPatient ? (
          <div className="card">
            <h2>Link Patient</h2>
            <p>Enter the Patient ID to link a patient to your account.</p>
            <form onSubmit={handleLinkPatient}>
              <div className="form-group">
                <label>Patient ID</label>
                <input
                  type="text"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  placeholder="e.g., PAT000001"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Linking...' : 'Link Patient'}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="card">
              <h2>Linked Patient Information</h2>
              <div>
                <p><strong>Name:</strong> {linkedPatient.name}</p>
                <p><strong>Patient ID:</strong> {linkedPatient.uniqueId}</p>
                <p><strong>Email:</strong> {linkedPatient.email}</p>
                <p><strong>Phone:</strong> {linkedPatient.phone || 'N/A'}</p>
                <p><strong>Address:</strong> {linkedPatient.address || 'N/A'}</p>
              </div>
            </div>

            <div className="card">
              <h2>Patient Health Data History</h2>
              {healthData.length > 0 ? (
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {healthData.map((data) => (
                    <div key={data._id} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
                      <p><strong>{new Date(data.createdAt).toLocaleString()}</strong></p>
                      {data.heartRate && <p>Heart Rate: {data.heartRate} bpm</p>}
                      {data.spO2 && <p>SpO2: {data.spO2}%</p>}
                      {data.bodyTemperature && <p>Temperature: {data.bodyTemperature}°C</p>}
                      {data.bloodPressure && (
                        <p>BP: {data.bloodPressure.systolic}/{data.bloodPressure.diastolic} mmHg</p>
                      )}
                      {data.cholesterol && <p>Cholesterol: {data.cholesterol} mg/dL</p>}
                      {data.aiAnalysis && (
                        <div>
                          <p style={{ color: getStatusColor(data.aiAnalysis.conditionStatus) }}>
                            Status: {data.aiAnalysis.conditionStatus.toUpperCase()}
                          </p>
                          <p>Risk Level: {data.aiAnalysis.riskLevel.toUpperCase()}</p>
                          {data.aiAnalysis.predictedDiseases && data.aiAnalysis.predictedDiseases.length > 0 && (
                            <div>
                              <strong>Predicted Conditions:</strong>
                              <ul>
                                {data.aiAnalysis.predictedDiseases.map((disease, idx) => (
                                  <li key={idx}>{disease.name} (Risk: {disease.riskLevel})</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No health data available for this patient.</p>
              )}
            </div>

            <div className="card">
              <h2>Upload Medical Report</h2>
              <div className="form-group">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                />
              </div>
            </div>

            <div className="card">
              <h2>Medical Reports</h2>
              {reports.length > 0 ? (
                <ul>
                  {reports.map((report) => (
                    <li key={report._id}>
                      <a href={`${API_URL.replace('/api', '')}/${report.filePath}`} target="_blank" rel="noopener noreferrer">
                        {report.fileName}
                      </a>
                      <span style={{ marginLeft: '10px', color: '#666', fontSize: '14px' }}>
                        Uploaded by {report.uploadedByRole} on {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No reports available.</p>
              )}
            </div>

            <div className="card">
              <h2>Appointments</h2>
              {appointments.length > 0 ? (
                <div>
                  {appointments.map((appointment) => (
                    <div key={appointment._id} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
                      <p><strong>Date:</strong> {new Date(appointment.appointmentDate).toLocaleDateString()}</p>
                      <p><strong>Time:</strong> {appointment.appointmentTime}</p>
                      <p><strong>Doctor:</strong> {appointment.doctorId?.name || 'N/A'}</p>
                      <p><strong>Status:</strong> {appointment.status}</p>
                      {appointment.reason && <p><strong>Reason:</strong> {appointment.reason}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No appointments scheduled.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CaregiverDashboard;
