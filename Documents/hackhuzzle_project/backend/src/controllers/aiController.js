const ai = require('../config/ai');
const pool = require('../config/db');

async function safeQuery(fn, fallback) {
  try { return await fn(); } catch { return fallback; }
}

async function analyzeWithAI(req, res) {
  const { patient_id, report_id } = req.body;
  const patient = await safeQuery(async () => {
    const [rows] = await pool.query('SELECT * FROM patients WHERE id=?', [patient_id]);
    return rows[0];
  }, { name: 'Patient', age: 30, medical_history: '' });
  
  const result = await ai.analyzeReport(patient || { name: 'Patient', age: 30 });
  res.json({ success: true, result });
}

async function generatePatientSummary(req, res) {
  const { doctor_summary, language } = req.body;
  const summary = await ai.generatePatientSummary(doctor_summary, language || 'English');
  res.json({ success: true, summary });
}

async function chatAssistant(req, res) {
  const { message, patient_id } = req.body;
  const approvedData = await safeQuery(async () => {
    const [rows] = await pool.query(
      "SELECT a.* FROM ai_results a JOIN reports r ON a.report_id=r.id WHERE r.patient_id=? AND r.status IN ('approved','sent') ORDER BY a.created_at DESC LIMIT 1",
      [patient_id]
    );
    return rows[0] || null;
  }, null);

  const reply = await ai.chatWithAssistant(message, approvedData);
  res.json({ success: true, reply });
}

module.exports = { analyzeWithAI, generatePatientSummary, chatAssistant };
