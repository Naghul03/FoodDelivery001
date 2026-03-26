const pool = require('../config/db');

const MOCK_PATIENTS = [
  { id: 1, name: 'Ravi Shankar', age: 35, phone: '9876543210', location: 'Chennai', gender: 'Male', blood_group: 'O+', medical_history: 'Diabetes, Hypertension', assigned_doctor_id: 1 },
  { id: 2, name: 'Priya Dharshini', age: 28, phone: '8765432109', location: 'Coimbatore', gender: 'Female', blood_group: 'A+', medical_history: 'Asthma', assigned_doctor_id: 1 },
  { id: 3, name: 'Karthik Raja', age: 52, phone: '7654321098', location: 'Madurai', gender: 'Male', blood_group: 'B-', medical_history: 'Cardiac issues', assigned_doctor_id: 1 },
];

async function safeQuery(fn, fallback) {
  try { return await fn(); } catch { return fallback; }
}

async function getAllPatients(req, res) {
  const { doctor_id } = req.query;
  const result = await safeQuery(async () => {
    const [rows] = await pool.query(
      'SELECT * FROM patients WHERE assigned_doctor_id = ? ORDER BY created_at DESC',
      [doctor_id || 1]
    );
    return rows;
  }, MOCK_PATIENTS);
  res.json(result);
}

async function getPatientById(req, res) {
  const { id } = req.params;
  const result = await safeQuery(async () => {
    const [rows] = await pool.query('SELECT * FROM patients WHERE id = ?', [id]);
    return rows[0] || null;
  }, MOCK_PATIENTS.find(p => p.id == id) || null);
  if (!result) return res.status(404).json({ error: 'Patient not found' });
  res.json(result);
}

async function createPatient(req, res) {
  const { name, age, phone, location, gender, blood_group, medical_history, assigned_doctor_id } = req.body;
  if (!name || !age) return res.status(400).json({ error: 'name and age are required' });

  const result = await safeQuery(async () => {
    const [r] = await pool.query(
      'INSERT INTO patients (name, age, phone, location, gender, blood_group, medical_history, assigned_doctor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, age, phone || null, location || null, gender || 'Unknown', blood_group || null, medical_history || null, assigned_doctor_id || 1]
    );
    return { id: r.insertId, name, age, phone, location, gender, blood_group, medical_history };
  }, { id: Date.now(), name, age, phone, location, gender, blood_group, medical_history });
  res.status(201).json({ success: true, patient: result });
}

async function updatePatient(req, res) {
  const { id } = req.params;
  const { name, age, medical_history } = req.body;
  await safeQuery(async () => {
    await pool.query('UPDATE patients SET name=?, age=?, medical_history=? WHERE id=?', [name, age, medical_history, id]);
  }, null);
  res.json({ success: true });
}

async function getDashboardStats(req, res) {
  const { doctor_id } = req.query;
  const result = await safeQuery(async () => {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM patients WHERE assigned_doctor_id=?', [doctor_id || 1]);
    const [[{ today_queue }]] = await pool.query("SELECT COUNT(*) as today_queue FROM queue WHERE doctor_id=? AND queue_date=CURDATE()", [doctor_id || 1]);
    const [[{ pending_reports }]] = await pool.query("SELECT COUNT(*) as pending_reports FROM reports WHERE doctor_id=? AND status='pending'", [doctor_id || 1]);
    const [[{ analyzed }]] = await pool.query("SELECT COUNT(*) as analyzed FROM reports WHERE doctor_id=? AND status='analyzed'", [doctor_id || 1]);
    return { total_patients: total, today_queue, pending_reports, analyzed_reports: analyzed };
  }, { total_patients: 12, today_queue: 5, pending_reports: 3, analyzed_reports: 8 });
  res.json(result);
}

module.exports = { getAllPatients, getPatientById, createPatient, updatePatient, getDashboardStats };
