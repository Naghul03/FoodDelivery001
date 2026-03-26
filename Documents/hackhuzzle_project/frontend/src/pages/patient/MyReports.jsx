import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Volume2, Globe, Zap } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import Loader from '../../components/Loader';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const LANGUAGES = ['English', 'Tamil', 'Telugu'];

export default function MyReports() {
  const { patient } = useAuth();
  const [reports, setReports] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [language, setLanguage] = useState('English');
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    if (patient?.id) api.get(`/reports/patient/${patient.id}`).then(r => setReports(r.data)).catch(() => {});
  }, [patient]);

  const handleUploadAnalyze = async () => {
    if (!file) return toast.error('Select a file first');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('report', file);
      fd.append('patient_id', patient?.id || 1);
      const upRes = await api.post('/reports/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setUploading(false); setAnalyzing(true);
      const aiRes = await api.post('/reports/analyze', { report_id: upRes.data.report_id, patient_id: patient?.id || 1 });
      toast.success('Report analyzed!');
      const newReport = { ...upRes.data, ...aiRes.data.result, id: upRes.data.report_id, file_name: file.name, status: 'analyzed' };
      setReports(prev => [newReport, ...prev]);
      setFile(null);
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); setAnalyzing(false); }
  };

  const handleTranslate = async (report) => {
    setTranslating(true);
    try {
      const res = await api.post('/ai/summary', { doctor_summary: report.doctor_summary, language });
      toast.success(`Translated to ${language}`);
      setReports(prev => prev.map(r => r.id === report.id ? { ...r, [`summary_${language}`]: res.data.summary } : r));
    } catch { toast.error('Translation failed'); }
    finally { setTranslating(false); }
  };

  const speak = (text) => {
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'Tamil' ? 'ta-IN' : language === 'Telugu' ? 'te-IN' : 'en-IN';
    speechSynthesis.speak(u);
    toast.success('🔊 Playing…');
  };

  const severityColor = { Low: '#34d399', Moderate: '#fbbf24', High: '#f87171', Critical: '#ef4444' };

  return (
    <div className="portal-layout">
      <Sidebar type="patient" />
      <main className="main-content">
        <div className="mb-8">
          <h1 className="text-2xl font-bold gradient-text">My Reports</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Upload a report and get an AI-powered simple explanation</p>
        </div>

        {/* Upload card */}
        <motion.div className="glass rounded-2xl p-6 mb-6 max-w-xl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <label className="flex flex-col items-center justify-center p-8 rounded-xl cursor-pointer"
            style={{ border: `2px dashed ${file ? 'rgba(56,189,248,0.5)' : 'rgba(99,179,237,0.2)'}`, background: 'rgba(56,189,248,0.03)' }}>
            <Upload size={28} className="mb-2 text-sky-400" />
            <span className="text-sm font-medium">{file ? `📄 ${file.name}` : 'Click to upload report'}</span>
            <span className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>PDF, JPG, PNG — max 10 MB</span>
            <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files[0])} />
          </label>
          <motion.button onClick={handleUploadAnalyze} disabled={uploading || analyzing || !file} className="btn-primary w-full mt-4"
            whileHover={{ scale: 1.02 }}>
            {uploading ? '⬆️ Uploading…' : analyzing ? '🧠 Analyzing…' : '🔍 Upload & Analyze'}
          </motion.button>
          {(uploading || analyzing) && <Loader message={uploading ? 'Uploading report…' : 'AI analyzing your report…'} />}
        </motion.div>

        {/* Reports list */}
        <div className="space-y-4 max-w-2xl">
          <AnimatePresence>
            {reports.map((r, i) => (
              <motion.div key={r.id || i} className="glass rounded-2xl p-6"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="font-semibold text-sm">{r.file_name || 'Report'}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{r.status}</div>
                  </div>
                  {r.severity && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: `${severityColor[r.severity]}18`, color: severityColor[r.severity], border: `1px solid ${severityColor[r.severity]}40` }}>
                      {r.severity} Risk
                    </span>
                  )}
                </div>

                {r.patient_summary && (
                  <div className="p-4 rounded-xl mb-4 text-sm leading-relaxed" style={{ background: 'rgba(52,211,153,0.05)', border: '1px solid rgba(52,211,153,0.2)' }}>
                    <div className="text-xs font-semibold text-emerald-400 mb-2">Simple Explanation</div>
                    <p>{r[`summary_${language}`] || r.patient_summary}</p>
                  </div>
                )}

                {/* Language + TTS controls */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex gap-1">
                    {LANGUAGES.map(l => (
                      <button key={l} onClick={() => setLanguage(l)}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                        style={language === l ? { background: 'rgba(56,189,248,0.2)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.3)' } : { background: 'rgba(255,255,255,0.04)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }}>
                        {l}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => handleTranslate(r)} disabled={translating} className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1">
                    <Globe size={13} /> Translate
                  </button>
                  <button onClick={() => speak(r[`summary_${language}`] || r.patient_summary)} className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1">
                    <Volume2 size={13} /> Listen
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {reports.length === 0 && !uploading && !analyzing && (
            <div className="glass rounded-2xl p-12 text-center" style={{ color: 'var(--color-muted)' }}>
              <Zap size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No reports yet. Upload one above!</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
