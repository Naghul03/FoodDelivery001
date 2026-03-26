const express = require('express');
const router = express.Router();
const { getAllPatients, getPatientById, createPatient, updatePatient, getDashboardStats } = require('../controllers/patientController');

router.get('/', getAllPatients);
router.get('/stats', getDashboardStats);
router.get('/:id', getPatientById);
router.post('/', createPatient);
router.put('/:id', updatePatient);

module.exports = router;
