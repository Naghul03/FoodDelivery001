const express = require('express');
const router = express.Router();
const { bookAppointment, getDoctors, getAppointmentsByPatient } = require('../controllers/appointmentController');

router.get('/doctors', getDoctors);
router.post('/book', bookAppointment);
router.get('/patient/:patient_id', getAppointmentsByPatient);

module.exports = router;
