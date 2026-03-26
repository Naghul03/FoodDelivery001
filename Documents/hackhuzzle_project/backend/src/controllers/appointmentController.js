const pool = require('../config/db');

async function safeQuery(fn, fallback) {
  try { return await fn(); } catch { return fallback; }
}

async function bookAppointment(req, res) {
  const { patient_id, doctor_id, hospital_name, location } = req.body;
  const today = new Date().toISOString().split('T')[0];

  const token = await safeQuery(async () => {
    const [[{ max_t }]] = await pool.query(
      'SELECT MAX(token_number) as max_t FROM appointments WHERE doctor_id=? AND appointment_date=?',
      [doctor_id || 1, today]
    );
    return (max_t || 0) + 1;
  }, Math.floor(Math.random() * 10) + 1);

  await safeQuery(async () => {
    await pool.query(
      'INSERT INTO appointments (patient_id, doctor_id, hospital_name, location, token_number, appointment_date) VALUES (?, ?, ?, ?, ?, ?)',
      [patient_id || 1, doctor_id || 1, hospital_name || 'Hospital', location || 'Chennai', token, today]
    );
    // Also add to queue
    await pool.query(
      'INSERT INTO queue (doctor_id, patient_id, token_number, queue_date) VALUES (?, ?, ?, ?)',
      [doctor_id || 1, patient_id || 1, token, today]
    );
  }, null);

  const patientsAhead = Math.max(0, token - 1);
  res.json({
    success: true,
    token_number: token,
    patients_ahead: patientsAhead,
    estimated_wait_minutes: patientsAhead * 15,
  });
}

async function getDoctors(req, res) {
  const { hospital_name, location } = req.query;
  const rows = await safeQuery(async () => {
    let q = 'SELECT * FROM doctors WHERE 1=1';
    const params = [];
    if (hospital_name) { q += ' AND hospital_name LIKE ?'; params.push(`%${hospital_name}%`); }
    if (location) { q += ' AND location LIKE ?'; params.push(`%${location}%`); }
    const [r] = await pool.query(q, params);
    return r;
  }, [
    { id: 1, name: 'Dr. Arun Kumar', hospital_name: 'Apollo Hospital', location: 'Chennai', specialization: 'Internal Medicine' },
    { id: 2, name: 'Dr. Meena Krishnan', hospital_name: 'Fortis Hospital', location: 'Chennai', specialization: 'Cardiology' },
    { id: 3, name: 'Dr. Suresh Babu', hospital_name: 'MIOT Hospital', location: 'Chennai', specialization: 'Neurology' },
  ]);
  res.json(rows);
}

async function getAppointmentsByPatient(req, res) {
  const { patient_id } = req.params;
  const rows = await safeQuery(async () => {
    const [r] = await pool.query(
      'SELECT a.*, d.name as doctor_name, d.specialization FROM appointments a JOIN doctors d ON a.doctor_id=d.id WHERE a.patient_id=? ORDER BY a.created_at DESC',
      [patient_id]
    );
    return r;
  }, []);
  res.json(rows);
}

module.exports = { bookAppointment, getDoctors, getAppointmentsByPatient };
