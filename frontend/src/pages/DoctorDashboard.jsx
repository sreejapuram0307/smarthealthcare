import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientDetails, setPatientDetails] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState({
    appointmentDate: '',
    appointmentTime: '',
    patientId: '',
    reason: ''
  });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchPatients();
    fetchAppointments();
    fetchAvailability();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      fetchPatientDetails(selectedPatient);
    }
  }, [selectedPatient]);

  const fetchPatients = async () => {
    try {
      const response = await axios.get(`${API_URL}/doctor/patients`);
      setPatients(response.data.patients);
    } catch (error) {
      console.error('Fetch patients error:', error);
    }
  };

  const fetchPatientDetails = async (patientId) => {
    try {
      const response = await axios.get(`${API_URL}/doctor/patient/${patientId}`);
      setPatientDetails(response.data);
    } catch (error) {
      console.error('Fetch patient details error:', error);
      toast.error('Failed to load patient details');
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await axios.get(`${API_URL}/doctor/appointments`);
      setAppointments(response.data.appointments);
    } catch (error) {
      console.error('Fetch appointments error:', error);
    }
  };

  const fetchAvailability = async () => {
    try {
      const response = await axios.get(`${API_URL}/doctor/availability`);
      setAvailability(response.data.availability || []);
    } catch (error) {
      console.error('Fetch availability error:', error);
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/doctor/appointments`, appointmentForm);
      toast.success('Appointment created successfully!');
      setShowAppointmentForm(false);
      setAppointmentForm({
        appointmentDate: '',
        appointmentTime: '',
        patientId: '',
        reason: ''
      });
      fetchAppointments();
      fetchPatients();
    } catch (error) {
      console.error('Create appointment error:', error);
      toast.error(error.response?.data?.message || 'Failed to create appointment');
    }
  };

  const handleUpdateAppointment = async (appointmentId, status, treatmentNotes) => {
    try {
      await axios.put(`${API_URL}/doctor/appointments/${appointmentId}`, {
        status,
        treatmentNotes
      });
      toast.success('Appointment updated successfully!');
      fetchAppointments();
      if (selectedPatient) {
        fetchPatientDetails(selectedPatient);
      }
    } catch (error) {
      console.error('Update appointment error:', error);
      toast.error('Failed to update appointment');
    }
  };

  const handleUpdateAvailability = async () => {
    try {
      await axios.post(`${API_URL}/doctor/availability`, { availability });
      toast.success('Availability updated successfully!');
    } catch (error) {
      console.error('Update availability error:', error);
      toast.error('Failed to update availability');
    }
  };

  const addAvailabilitySlot = () => {
    setAvailability([...availability, { day: '', startTime: '', endTime: '' }]);
  };

  const updateAvailabilitySlot = (index, field, value) => {
    const updated = [...availability];
    updated[index][field] = value;
    setAvailability(updated);
  };

  const removeAvailabilitySlot = (index) => {
    setAvailability(availability.filter((_, i) => i !== index));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Doctor Dashboard</h1>
        <div>
          <span>Welcome, Dr. {user?.name}</span>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ marginLeft: '10px' }}>
            Logout
          </button>
        </div>
      </header>

      <div className="container">
        <div className="dashboard-grid">
          <div className="card">
            <h2>My Patients</h2>
            {patients.length > 0 ? (
              <div>
                {patients.map((patient) => (
                  <div
                    key={patient._id}
                    onClick={() => setSelectedPatient(patient._id)}
                    style={{
                      padding: '10px',
                      margin: '5px 0',
                      border: selectedPatient === patient._id ? '2px solid #007bff' : '1px solid #ddd',
                      borderRadius: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    <strong>{patient.name}</strong> ({patient.uniqueId})
                  </div>
                ))}
              </div>
            ) : (
              <p>No patients assigned yet.</p>
            )}
          </div>

          {selectedPatient && patientDetails && (
            <>
              <div className="card">
                <h2>Patient Details</h2>
                <div>
                  <p><strong>Name:</strong> {patientDetails.patient.name}</p>
                  <p><strong>Patient ID:</strong> {patientDetails.patient.uniqueId}</p>
                  <p><strong>Email:</strong> {patientDetails.patient.email}</p>
                  <p><strong>Phone:</strong> {patientDetails.patient.phone || 'N/A'}</p>
                  <p><strong>Date of Birth:</strong> {patientDetails.patient.dateOfBirth ? new Date(patientDetails.patient.dateOfBirth).toLocaleDateString() : 'N/A'}</p>
                </div>
              </div>

              <div className="card">
                <h2>Medical History</h2>
                {patientDetails.healthData && patientDetails.healthData.length > 0 ? (
                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {patientDetails.healthData.map((data) => (
                      <div key={data._id} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
                        <p><strong>{new Date(data.createdAt).toLocaleString()}</strong></p>
                        {data.heartRate && <p>Heart Rate: {data.heartRate} bpm</p>}
                        {data.spO2 && <p>SpO2: {data.spO2}%</p>}
                        {data.bodyTemperature && <p>Temperature: {data.bodyTemperature}°C</p>}
                        {data.bloodPressure && (
                          <p>BP: {data.bloodPressure.systolic}/{data.bloodPressure.diastolic} mmHg</p>
                        )}
                        {data.aiAnalysis && (
                          <p>Status: {data.aiAnalysis.conditionStatus.toUpperCase()}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No health data available.</p>
                )}
              </div>

              <div className="card">
                <h2>Medical Reports</h2>
                {patientDetails.reports && patientDetails.reports.length > 0 ? (
                  <ul>
                    {patientDetails.reports.map((report) => (
                      <li key={report._id}>
                        <a href={`${API_URL.replace('/api', '')}/${report.filePath}`} target="_blank" rel="noopener noreferrer">
                          {report.fileName}
                        </a>
                        <span style={{ marginLeft: '10px', color: '#666', fontSize: '14px' }}>
                          Uploaded by {report.uploadedBy?.name} on {new Date(report.createdAt).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No reports available.</p>
                )}
              </div>
            </>
          )}

          <div className="card">
            <h2>Appointments</h2>
            <button
              className="btn btn-primary"
              onClick={() => setShowAppointmentForm(!showAppointmentForm)}
              style={{ marginBottom: '10px' }}
            >
              {showAppointmentForm ? 'Cancel' : 'Create Appointment'}
            </button>

            {showAppointmentForm && (
              <form onSubmit={handleCreateAppointment}>
                <div className="form-group">
                  <label>Patient</label>
                  <select
                    value={appointmentForm.patientId}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, patientId: e.target.value })}
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map((patient) => (
                      <option key={patient._id} value={patient._id}>
                        {patient.name} ({patient.uniqueId})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={appointmentForm.appointmentDate}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, appointmentDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input
                    type="time"
                    value={appointmentForm.appointmentTime}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, appointmentTime: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Reason</label>
                  <textarea
                    value={appointmentForm.reason}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, reason: e.target.value })}
                    rows="3"
                  />
                </div>
                <button type="submit" className="btn btn-success">
                  Create Appointment
                </button>
              </form>
            )}

            <div style={{ marginTop: '20px' }}>
              {appointments.length > 0 ? (
                <div>
                  {appointments.map((appointment) => (
                    <div key={appointment._id} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
                      <p><strong>Patient:</strong> {appointment.patientId?.name}</p>
                      <p><strong>Date:</strong> {new Date(appointment.appointmentDate).toLocaleDateString()}</p>
                      <p><strong>Time:</strong> {appointment.appointmentTime}</p>
                      <p><strong>Status:</strong> {appointment.status}</p>
                      {appointment.reason && <p><strong>Reason:</strong> {appointment.reason}</p>}
                      {appointment.status === 'scheduled' && (
                        <div style={{ marginTop: '10px' }}>
                          <button
                            className="btn btn-success"
                            onClick={() => handleUpdateAppointment(appointment._id, 'completed', '')}
                            style={{ marginRight: '5px' }}
                          >
                            Mark Completed
                          </button>
                          <button
                            className="btn btn-secondary"
                            onClick={() => handleUpdateAppointment(appointment._id, 'cancelled', '')}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                      {appointment.treatmentNotes && (
                        <div style={{ marginTop: '10px', padding: '10px', background: '#f0f0f0', borderRadius: '5px' }}>
                          <strong>Treatment Notes:</strong>
                          <p>{appointment.treatmentNotes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No appointments scheduled.</p>
              )}
            </div>
          </div>

          <div className="card">
            <h2>Update Availability</h2>
            {availability.map((slot, index) => (
              <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                <select
                  value={slot.day}
                  onChange={(e) => updateAvailabilitySlot(index, 'day', e.target.value)}
                >
                  <option value="">Day</option>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                  <option value="Sunday">Sunday</option>
                </select>
                <input
                  type="time"
                  value={slot.startTime}
                  onChange={(e) => updateAvailabilitySlot(index, 'startTime', e.target.value)}
                  placeholder="Start"
                />
                <input
                  type="time"
                  value={slot.endTime}
                  onChange={(e) => updateAvailabilitySlot(index, 'endTime', e.target.value)}
                  placeholder="End"
                />
                <button
                  className="btn btn-danger"
                  onClick={() => removeAvailabilitySlot(index)}
                >
                  Remove
                </button>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={addAvailabilitySlot} style={{ marginRight: '10px' }}>
              Add Slot
            </button>
            <button className="btn btn-primary" onClick={handleUpdateAvailability}>
              Save Availability
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
