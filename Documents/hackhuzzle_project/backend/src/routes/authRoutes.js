const express = require('express');
const router = express.Router();
const { doctorLogin, patientLogin } = require('../controllers/authController');

router.post('/doctor/login', doctorLogin);
router.post('/patient/login', patientLogin);

module.exports = router;
