const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
const mockAI = require('../utils/mockAI');

let genAI = null;

if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('✅ Gemini AI initialized');
  } catch (e) {
    console.warn('⚠️  Gemini AI init failed – using mock mode');
  }
} else {
  console.log('ℹ️  No GEMINI_API_KEY found – using mock AI responses');
}

async function analyzeReport(patientData, reportType = 'general') {
  if (!genAI) return mockAI.generateResponse(patientData);

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = buildPrompt(patientData, reportType);
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return parseGeminiResponse(text);
  } catch (err) {
    console.warn('⚠️  Gemini API call failed – falling back to mock:', err.message);
    return mockAI.generateResponse(patientData);
  }
}

async function generatePatientSummary(doctorSummary, language = 'English') {
  if (!genAI) return mockAI.generatePatientSummary(doctorSummary, language);

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Convert this medical summary into simple, easy-to-understand language for a patient in ${language}. Avoid medical jargon. Be reassuring and clear.\n\nMedical Summary: ${doctorSummary}\n\nSimple Patient Explanation:`;
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    return mockAI.generatePatientSummary(doctorSummary, language);
  }
}

async function chatWithAssistant(message, approvedData) {
  if (!genAI) return mockAI.chat(message, approvedData);

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const context = approvedData ? JSON.stringify(approvedData) : 'No approved medical data available.';
    const prompt = `You are a healthcare assistant. You ONLY answer questions based on the following doctor-approved medical data. Do NOT give general medical advice or diagnose new conditions.\n\nApproved Medical Data:\n${context}\n\nPatient Question: ${message}\n\nAnswer (based only on approved data):`;
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    return mockAI.chat(message, approvedData);
  }
}

function buildPrompt(patientData, reportType) {
  return `You are an expert medical AI assistant. Analyze the following patient data and provide a structured medical assessment.

Patient Information:
- Name: ${patientData.name}
- Age: ${patientData.age}
- Report Type: ${reportType}
- Medical History: ${patientData.medical_history || 'Not provided'}

Analyze and return a JSON object with EXACTLY this structure (no markdown, raw JSON only):
{
  "risk_score": <number 0-10>,
  "confidence": <number 0-100>,
  "severity": "<Low|Moderate|High|Critical>",
  "disease_indicators": ["<indicator1>", "<indicator2>"],
  "abnormal_values": ["<value1>", "<value2>"],
  "drug_interactions": ["<interaction1>"],
  "alerts": ["<alert1>", "<alert2>"],
  "doctor_summary": "<detailed clinical summary for the doctor>",
  "patient_summary": "<simple easy-to-understand summary for the patient>"
}`;
}

function parseGeminiResponse(text) {
  try {
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    return { ...parsed, is_mock: false };
  } catch (e) {
    console.warn('Failed to parse Gemini JSON – using mock fallback');
    return mockAI.generateResponse({});
  }
}

module.exports = { analyzeReport, generatePatientSummary, chatWithAssistant };
