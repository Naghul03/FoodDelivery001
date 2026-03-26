const pool = require('../config/db');
const ai = require('../config/ai');
const path = require('path');

async function safeQuery(fn, fallback) {
  try { return await fn(); } catch { return fallback; }
}

async function uploadReport(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const { patient_id, doctor_id } = req.body;
  const filePath = req.file.filename;
  const fileName = req.file.originalname;
  const fileType = path.extname(req.file.originalname).replace('.', '');

  const reportId = await safeQuery(async () => {
    const [r] = await pool.query(
      'INSERT INTO reports (patient_id, doctor_id, file_path, file_name, file_type) VALUES (?, ?, ?, ?, ?)',
      [patient_id || 1, doctor_id || 1, filePath, fileName, fileType]
    );
    return r.insertId;
  }, Date.now());

  res.status(201).json({ success: true, report_id: reportId, file_name: fileName });
}

async function analyzeReport(req, res) {
  const { report_id, patient_id } = req.body;

  const patient = await safeQuery(async () => {
    const [rows] = await pool.query('SELECT * FROM patients WHERE id=?', [patient_id || 1]);
    return rows[0];
  }, { name: 'Demo Patient', age: 35, medical_history: 'Diabetes' });

  const aiResult = await ai.analyzeReport(patient || { name: 'Patient', age: 30 });

  await safeQuery(async () => {
    await pool.query(
      `INSERT INTO ai_results (report_id, risk_score, confidence, severity, disease_indicators, abnormal_values, drug_interactions, alerts, doctor_summary, patient_summary, is_mock)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE risk_score=VALUES(risk_score), confidence=VALUES(confidence)`,
      [
        report_id || 1, aiResult.risk_score, aiResult.confidence, aiResult.severity,
        JSON.stringify(aiResult.disease_indicators),
        JSON.stringify(aiResult.abnormal_values),
        JSON.stringify(aiResult.drug_interactions),
        JSON.stringify(aiResult.alerts),
        aiResult.doctor_summary, aiResult.patient_summary, aiResult.is_mock ? 1 : 0
      ]
    );
    await pool.query("UPDATE reports SET status='analyzed' WHERE id=?", [report_id]);
  }, null);

  res.json({ success: true, result: aiResult });
}

async function getReportsByPatient(req, res) {
  const { patient_id } = req.params;
  const rows = await safeQuery(async () => {
    const [r] = await pool.query(
      'SELECT r.*, a.risk_score, a.confidence, a.severity, a.doctor_summary, a.patient_summary, a.is_mock FROM reports r LEFT JOIN ai_results a ON r.id=a.report_id WHERE r.patient_id=? ORDER BY r.uploaded_at DESC',
      [patient_id]
    );
    return r;
  }, []);
  res.json(rows);
}

async function approveReport(req, res) {
  const { report_id } = req.params;
  await safeQuery(async () => {
    await pool.query("UPDATE reports SET status='approved' WHERE id=?", [report_id]);
  }, null);
  res.json({ success: true });
}

async function sendToPatient(req, res) {
  const { report_id } = req.params;
  await safeQuery(async () => {
    await pool.query("UPDATE reports SET status='sent' WHERE id=?", [report_id]);
  }, null);
  res.json({ success: true });
}

async function uploadPrescription(req, res) {
  const { patient_id, doctor_id, report_id, content, instructions } = req.body;
  await safeQuery(async () => {
    await pool.query(
      'INSERT INTO prescriptions (patient_id, doctor_id, report_id, content, instructions, approved) VALUES (?, ?, ?, ?, ?, 1)',
      [patient_id, doctor_id, report_id, content, instructions]
    );
  }, null);
  res.json({ success: true });
}

async function getPatientReviewData(req, res) {
  const { patient_id } = req.params;
  const data = await safeQuery(async () => {
    const [reports] = await pool.query(
      "SELECT r.*, a.* FROM reports r LEFT JOIN ai_results a ON r.id=a.report_id WHERE r.patient_id=? AND r.status IN ('approved','sent') ORDER BY r.uploaded_at DESC LIMIT 5",
      [patient_id]
    );
    const [prescriptions] = await pool.query(
      "SELECT * FROM prescriptions WHERE patient_id=? AND approved=1 ORDER BY created_at DESC LIMIT 5",
      [patient_id]
    );
    return { reports, prescriptions };
  }, { reports: [], prescriptions: [] });
  res.json(data);
}

module.exports = { uploadReport, analyzeReport, getReportsByPatient, approveReport, sendToPatient, uploadPrescription, getPatientReviewData };
