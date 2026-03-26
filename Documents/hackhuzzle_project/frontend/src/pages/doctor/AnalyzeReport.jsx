import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, AlertTriangle, Zap, Shield, Pill } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import Loader from '../../components/Loader';
import RiskGauge from '../../components/RiskGauge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function AnalyzeReport() {
  const { doctor } = useAuth();
  const [file, setFile] = useState(null);
  const [patientId, setPatientId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [reportId, setReportId] = useState(null);

  const handleAnalyze = async () => {
    if (!file) return toast.error('Please upload a report first');
    setLoading(true); setResult(null);
    try {
      const fd = new FormData();
      fd.append('report', file);
      fd.append('patient_id', patientId || 1);
      fd.append('doctor_id', doctor?.id || 1);
      const upRes = await api.post('/reports/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const rId = upRes.data.report_id;
      setReportId(rId);
      const aiRes = await api.post('/reports/analyze', { report_id: rId, patient_id: patientId || 1 });
      setResult(aiRes.data.result);
      toast.success('Analysis complete!');
    } catch { toast.error('Analysis failed'); }
    finally { setLoading(false); }
  };

  const severityBadge = (s) => ({ Low: 'badge-low', Moderate: 'badge-moderate', High: 'badge-high', Critical: 'badge-critical' }[s] || 'badge-low');

  return (
    <div className="portal-layout">
      <Sidebar type="doctor" />
      <main className="main-content">
        <div className="mb-8">
          <h1 className="text-2xl font-bold gradient-text">AI Report Analysis</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Upload a medical report and let AI detect abnormalities and risks</p>
        </div>

        {/* Upload section */}
        <motion.div className="glass rounded-2xl p-6 mb-6 max-w-2xl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-4">
            <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Patient ID (optional)</label>
            <input className="input" placeholder="Leave blank to analyze without patient link" value={patientId} onChange={e => setPatientId(e.target.value)} />
          </div>
          <label className="flex flex-col items-center justify-center p-10 rounded-xl cursor-pointer transition-all duration-200"
            style={{ border: `2px dashed ${file ? 'rgba(56,189,248,0.5)' : 'rgba(99,179,237,0.2)'}`, background: 'rgba(56,189,248,0.03)' }}>
            <Upload size={32} className="mb-3 text-sky-400" />
            <span className="text-sm font-medium mb-1">{file ? `📄 ${file.name}` : 'Upload Report'}</span>
            <span className="text-xs" style={{ color: 'var(--color-muted)' }}>PDF, JPG, PNG — max 10 MB</span>
            <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e => { setFile(e.target.files[0]); setResult(null); }} />
          </label>
          <motion.button onClick={handleAnalyze} disabled={loading || !file} className="btn-primary w-full mt-4"
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            {loading ? 'Analyzing…' : '🧠 Analyze with AI'}
          </motion.button>
        </motion.div>

        {/* Loader */}
        {loading && (
          <motion.div className="glass rounded-2xl p-6 max-w-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Loader message="AI is analyzing the report…" />
          </motion.div>
        )}

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div className="space-y-4 max-w-3xl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ staggerChildren: 0.1 }}>
              {result.is_mock && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm" style={{ background: 'rgba(129,140,248,0.1)', border: '1px solid rgba(129,140,248,0.3)', color: '#818cf8' }}>
                  <Zap size={14}/> Running in Mock AI mode — add GEMINI_API_KEY to .env for real analysis
                </div>
              )}

              {/* Risk overview */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Risk Assessment</h2>
                  <span className={`badge ${severityBadge(result.severity)}`}>{result.severity}</span>
                </div>
                <RiskGauge score={result.risk_score} confidence={result.confidence} severity={result.severity} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Disease Indicators */}
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-sky-400"><Zap size={15}/> Disease Indicators</h3>
                  <ul className="space-y-1">
                    {(result.disease_indicators || []).map((d, i) => <li key={i} className="text-sm flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sky-400 flex-shrink-0"/>{d}</li>)}
                  </ul>
                </div>

                {/* Abnormal Values */}
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-red-400"><AlertTriangle size={15}/> Abnormal Values</h3>
                  <ul className="space-y-1">
                    {(result.abnormal_values || []).map((v, i) => <li key={i} className="text-sm flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0"/>{v}</li>)}
                  </ul>
                </div>

                {/* Drug Interactions */}
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-yellow-400"><Pill size={15}/> Drug Interactions</h3>
                  {result.drug_interactions?.length ? (
                    <ul className="space-y-1">{result.drug_interactions.map((d, i) => <li key={i} className="text-sm flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400 flex-shrink-0"/>{d}</li>)}</ul>
                  ) : <p className="text-sm" style={{ color: 'var(--color-muted)' }}>No interactions detected</p>}
                </div>

                {/* Alerts */}
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-orange-400"><Shield size={15}/> Clinical Alerts</h3>
                  <ul className="space-y-1">
                    {(result.alerts || []).map((a, i) => <li key={i} className="text-sm flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0"/>{a}</li>)}
                  </ul>
                </div>
              </div>

              {/* Doctor Summary */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-sm font-semibold mb-3 text-sky-400">🩺 Doctor Summary</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text)' }}>{result.doctor_summary}</p>
              </div>

              {/* Patient Summary */}
              <div className="glass rounded-2xl p-6" style={{ border: '1px solid rgba(52,211,153,0.2)' }}>
                <h3 className="text-sm font-semibold mb-3 text-emerald-400">🙋 Patient-Friendly Summary</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text)' }}>{result.patient_summary}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
