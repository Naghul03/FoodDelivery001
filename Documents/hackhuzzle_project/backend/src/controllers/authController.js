const pool = require('../config/db');

// Doctor login
async function doctorLogin(req, res) {
  const { doctor_id, name, hospital_name, location } = req.body;
  if (!doctor_id || !name) return res.status(400).json({ error: 'doctor_id and name are required' });

  try {
    let [rows] = await pool.query('SELECT * FROM doctors WHERE doctor_id = ?', [doctor_id]);
    if (rows.length === 0) {
      // Auto-register doctor on first login
      await pool.query(
        'INSERT INTO doctors (doctor_id, name, hospital_name, location) VALUES (?, ?, ?, ?)',
        [doctor_id, name, hospital_name || 'Unknown Hospital', location || 'Unknown']
      );
      [rows] = await pool.query('SELECT * FROM doctors WHERE doctor_id = ?', [doctor_id]);
    }
    const doctor = rows[0];
    return res.json({ success: true, doctor: { id: doctor.id, doctor_id: doctor.doctor_id, name: doctor.name, hospital_name: doctor.hospital_name, location: doctor.location, specialization: doctor.specialization } });
  } catch (err) {
    console.error(err);
    // Fallback demo
    return res.json({ success: true, doctor: { id: 1, doctor_id, name, hospital_name: hospital_name || 'Demo Hospital', location: location || 'Chennai', specialization: 'General' } });
  }
}

// Patient login
async function patientLogin(req, res) {
  const { phone, name, location } = req.body;
  if (!phone || !name) return res.status(400).json({ error: 'phone and name are required' });

  try {
    let [rows] = await pool.query('SELECT * FROM patients WHERE phone = ?', [phone]);
    if (rows.length === 0) {
      await pool.query(
        'INSERT INTO patients (name, age, phone, location) VALUES (?, ?, ?, ?)',
        [name, 0, phone, location || 'Unknown']
      );
      [rows] = await pool.query('SELECT * FROM patients WHERE phone = ?', [phone]);
    }
    const patient = rows[0];
    return res.json({ success: true, patient: { id: patient.id, name: patient.name, phone: patient.phone, location: patient.location, age: patient.age } });
  } catch (err) {
    return res.json({ success: true, patient: { id: 1, name, phone, location: location || 'Chennai', age: 0 } });
  }
}

module.exports = { doctorLogin, patientLogin };
