const express = require('express');
const router = express.Router();
const { analyzeWithAI, generatePatientSummary, chatAssistant } = require('../controllers/aiController');

router.post('/analyze', analyzeWithAI);
router.post('/summary', generatePatientSummary);
router.post('/chat', chatAssistant);

module.exports = router;
