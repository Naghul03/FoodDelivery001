const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { uploadReport, analyzeReport, getReportsByPatient, approveReport, sendToPatient, uploadPrescription, getPatientReviewData } = require('../controllers/reportController');

router.post('/upload', upload.single('report'), uploadReport);
router.post('/analyze', analyzeReport);
router.get('/patient/:patient_id', getReportsByPatient);
router.put('/:report_id/approve', approveReport);
router.put('/:report_id/send', sendToPatient);
router.post('/prescription', uploadPrescription);
router.get('/review/:patient_id', getPatientReviewData);

module.exports = router;
