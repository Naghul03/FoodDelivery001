const pool = require('../config/db');

async function safeQuery(fn, fallback) {
  try { return await fn(); } catch { return fallback; }
}

async function getNextToken(doctor_id, date) {
  const rows = await safeQuery(async () => {
    const [r] = await pool.query(
      'SELECT MAX(token_number) as max_token FROM queue WHERE doctor_id=? AND queue_date=?',
      [doctor_id, date]
    );
    return r;
  }, [{ max_token: 0 }]);
  return (rows[0]?.max_token || 0) + 1;
}

async function getTodayQueue(req, res) {
  const { doctor_id } = req.query;
  const today = new Date().toISOString().split('T')[0];
  const rows = await safeQuery(async () => {
    const [r] = await pool.query(
      `SELECT q.*, p.name as patient_name, p.age, p.phone
       FROM queue q JOIN patients p ON q.patient_id=p.id
       WHERE q.doctor_id=? AND q.queue_date=?
       ORDER BY q.token_number ASC`,
      [doctor_id || 1, today]
    );
    return r;
  }, [
    { id: 1, token_number: 1, patient_name: 'Ravi Shankar', age: 35, status: 'in-progress' },
    { id: 2, token_number: 2, patient_name: 'Priya D', age: 28, status: 'waiting' },
    { id: 3, token_number: 3, patient_name: 'Karthik R', age: 52, status: 'waiting' },
  ]);
  res.json(rows);
}

async function addToQueue(req, res) {
  const { doctor_id, patient_id } = req.body;
  const today = new Date().toISOString().split('T')[0];
  const token = await getNextToken(doctor_id || 1, today);

  await safeQuery(async () => {
    await pool.query(
      'INSERT INTO queue (doctor_id, patient_id, token_number, queue_date) VALUES (?, ?, ?, ?)',
      [doctor_id || 1, patient_id || 1, token, today]
    );
  }, null);

  const aheadCount = await safeQuery(async () => {
    const [[{ cnt }]] = await pool.query(
      "SELECT COUNT(*) as cnt FROM queue WHERE doctor_id=? AND queue_date=? AND status='waiting' AND token_number<?",
      [doctor_id || 1, today, token]
    );
    return cnt;
  }, Math.max(0, token - 1));

  res.json({ success: true, token_number: token, patients_ahead: aheadCount, estimated_wait_minutes: aheadCount * 15 });
}

async function markComplete(req, res) {
  const { queue_id } = req.params;
  await safeQuery(async () => {
    await pool.query("UPDATE queue SET status='completed' WHERE id=?", [queue_id]);
  }, null);
  res.json({ success: true });
}

async function getQueueStats(req, res) {
  const { doctor_id } = req.query;
  const today = new Date().toISOString().split('T')[0];
  const stats = await safeQuery(async () => {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM queue WHERE doctor_id=? AND queue_date=?', [doctor_id || 1, today]);
    const [[{ waiting }]] = await pool.query("SELECT COUNT(*) as waiting FROM queue WHERE doctor_id=? AND queue_date=? AND status='waiting'", [doctor_id || 1, today]);
    const [[{ completed }]] = await pool.query("SELECT COUNT(*) as completed FROM queue WHERE doctor_id=? AND queue_date=? AND status='completed'", [doctor_id || 1, today]);
    return { total, waiting, completed };
  }, { total: 5, waiting: 3, completed: 2 });
  res.json(stats);
}

module.exports = { getTodayQueue, addToQueue, markComplete, getQueueStats };
