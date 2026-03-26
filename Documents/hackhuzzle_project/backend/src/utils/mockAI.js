const MOCK_RESPONSES = [
  {
    risk_score: 6.5,
    confidence: 82,
    severity: 'Moderate',
    disease_indicators: ['Early Diabetes', 'Insulin Resistance'],
    abnormal_values: ['Fasting Glucose: 126 mg/dL (High)', 'HbA1c: 6.8% (Borderline)'],
    drug_interactions: ['Metformin + Alcohol – avoid combination'],
    alerts: ['High glucose detected', 'Consider dietary modifications'],
    doctor_summary: 'Patient presents with elevated fasting glucose (126 mg/dL) and borderline HbA1c (6.8%), indicative of early Type 2 Diabetes. Recommend dietary intervention, exercise prescription, and consideration of Metformin 500mg BD. Monitor renal function before initiating pharmacotherapy.',
    patient_summary: 'Your blood sugar levels are a bit high. This is an early sign that your body is not using sugar properly. The good news is this can be managed with diet changes and exercise. Your doctor will guide you on the next steps.',
    is_mock: true,
  },
  {
    risk_score: 3.2,
    confidence: 90,
    severity: 'Low',
    disease_indicators: ['Mild Anemia'],
    abnormal_values: ['Hemoglobin: 10.5 g/dL (Low)', 'Serum Iron: 45 µg/dL (Low)'],
    drug_interactions: [],
    alerts: ['Low hemoglobin detected', 'Iron supplementation recommended'],
    doctor_summary: 'Patient shows mild iron deficiency anemia with Hb 10.5 g/dL and low serum iron. No signs of hemolysis or B12 deficiency. Recommend ferrous sulfate 325mg OD with vitamin C supplementation. Repeat CBC in 6 weeks.',
    patient_summary: 'Your blood test shows you have mild anemia, which means your blood has less iron than it should. This is common and easily treatable with iron tablets and eating iron-rich foods like spinach and lentils.',
    is_mock: true,
  },
  {
    risk_score: 8.1,
    confidence: 88,
    severity: 'High',
    disease_indicators: ['Hypertension Stage 2', 'Left Ventricular Hypertrophy Risk'],
    abnormal_values: ['BP: 158/98 mmHg (High)', 'LDL: 185 mg/dL (High)', 'Triglycerides: 220 mg/dL (High)'],
    drug_interactions: ['ACE Inhibitors + NSAIDs – monitor renal function'],
    alerts: ['Very high blood pressure', 'High cholesterol – cardiovascular risk elevated'],
    doctor_summary: 'Patient presents with Stage 2 Hypertension (158/98 mmHg), hyperlipidemia (LDL 185, TG 220). Cardiovascular risk score is elevated. Initiate antihypertensive therapy (ACE inhibitor or ARB), statin therapy, low-sodium DASH diet. Echocardiogram recommended.',
    patient_summary: 'Your blood pressure and cholesterol are both very high. This puts extra strain on your heart. Your doctor will start medicines to control these levels. It is very important to take them regularly and follow a healthy diet.',
    is_mock: true,
  },
];

function generateResponse(patientData) {
  const idx = Math.floor(Math.random() * MOCK_RESPONSES.length);
  return { ...MOCK_RESPONSES[idx] };
}

function generatePatientSummary(doctorSummary, language) {
  const summaries = {
    English: 'Based on your doctor\'s review, your health condition is being monitored. Please follow the prescribed medication and dietary advice. If symptoms worsen, contact your doctor immediately.',
    Tamil: 'உங்கள் மருத்துவரின் மதிப்பாய்வின்படி, உங்கள் உடல்நிலை கண்காணிக்கப்படுகிறது. பரிந்துரைக்கப்பட்ட மருந்துகளையும் உணவு ஆலோசனையையும் பின்பற்றவும்.',
    Telugu: 'మీ డాక్టర్ సమీక్ష ప్రకారం, మీ ఆరోగ్య స్థితి పర్యవేక్షించబడుతోంది. సూచించిన మందులు మరియు ఆహార సలహాలను అనుసరించండి.',
  };
  return summaries[language] || summaries['English'];
}

function chat(message, approvedData) {
  if (!approvedData || Object.keys(approvedData).length === 0) {
    return 'I can only answer questions based on your approved medical records. No approved data is currently available. Please consult your doctor.';
  }
  return `Based on your approved medical records: Your recent analysis showed a ${approvedData.severity || 'moderate'} risk level. ${approvedData.patient_summary || 'Please follow your doctor\'s instructions carefully.'} For more specific questions, please consult your doctor directly.`;
}

module.exports = { generateResponse, generatePatientSummary, chat };
