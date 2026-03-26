import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Edit3, Upload, CheckCircle, Send, ChevronLeft } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import RiskGauge from '../../components/RiskGauge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function PatientDashboard() {
  const { id } = useParams();
  const { doctor } = useAuth();
  const [patient, setPatient] = useState(null);
  const [reports, setReports] = useState([]);
  const [prescription, setPrescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    api.get(`/patients/${id}`).then(r => setPatient(r.data)).catch(() => {});
    api.get(`/reports/patient/${id}`).then(r => { setReports(r.data); if (r.data[0]?.patient_summary) setEditSummary(r.data[0].patient_summary); }).catch(() => {});
  }, [id]);

  const latest = reports[0];

  const handleApprove = async () => {
    if (!latest?.id) return;
    await api.put(`/reports/${latest.id}/approve`).catch(() => {});
    toast.success('Report approved!');
  };

  const handleSend = async () => {
    if (!latest?.id) return;
    await api.put(`/reports/${latest.id}/send`).catch(() => {});
    toast.success('Report sent to patient portal!');
  };

  const handlePrescription = async () => {
    await api.post('/reports/prescription', { patient_id: id, doctor_id: doctor?.id, report_id: latest?.id, content: prescription, instructions }).catch(() => {});
    toast.success('Prescription saved!');
  };

  const severityBadge = (s) => ({ Low: 'badge-low', Moderate: 'badge-moderate', High: 'badge-high', Critical: 'badge-critical' }[s] || 'badge-low');

  return (
    <div className="portal-layout">
      <Sidebar type="doctor" />
      <main className="main-content">
        <div className="mb-6 flex items-center gap-3">
          <a href="/doctor/records" className="p-2 rounded-lg glass-hover glass"><ChevronLeft size={16} /></a>
          <div>
            <h1 className="text-2xl font-bold gradient-text">{patient?.name || 'Loading…'}</h1>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Age: {patient?.age} · {patient?.gender} · {patient?.blood_group} · {patient?.location}</p>
          </div>
        </div>

        <div className="grid gap-5" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {/* AI Analysis */}
          <div className="glass rounded-2xl p-6 col-span-2">
            {latest ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-sky-400">Latest AI Analysis</h2>
                  <div className="flex gap-2">
                    {latest.severity && <span className={`badge ${severityBadge(latest.severity)}`}>{latest.severity}</span>}
                    {latest.is_mock && <span className="badge badge-mock">Mock</span>}
                    <span className={`badge ${latest.status === 'approved' ? 'badge-low' : latest.status === 'sent' ? 'badge-low' : 'badge-moderate'}`}>{latest.status}</span>
                  </div>
                </div>
                {latest.risk_score && <RiskGauge score={Number(latest.risk_score)} confidence={Number(latest.confidence)} severity={latest.severity} />}
                <div className="mt-4 p-4 rounded-xl text-sm" style={{ background: 'rgba(56,189,248,0.05)', border: '1px solid rgba(56,189,248,0.1)' }}>
                  <p className="font-medium text-sky-400 mb-1">Doctor Summary</p>
                  <p style={{ color: 'var(--color-text)' }}>{latest.doctor_summary || 'No summary yet'}</p>
                </div>
              </>
            ) : (
              <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>No analysis available. Upload and analyze a report first.</div>
            )}
          </div>

          {/* Edit patient summary */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm text-emerald-400">Patient Summary (Editable)</h3>
              <button onClick={() => setEditing(!editing)} className="btn-secondary py-1 px-3 text-xs">{editing ? 'Cancel' : 'Edit'}</button>
            </div>
            {editing ? (
              <textarea className="input" rows={4} value={editSummary} onChange={e => setEditSummary(e.target.value)} />
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text)' }}>{editSummary || latest?.patient_summary || 'No summary'}</p>
            )}
          </div>

          {/* Actions */}
          <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--color-muted)' }}>Actions (Human-in-the-Loop)</h3>
            <div className="space-y-3">
              <button onClick={handleApprove} className="btn-success w-full flex items-center justify-center gap-2">
                <CheckCircle size={16} /> Approve Report
              </button>
              <button onClick={handleSend} className="btn-primary w-full flex items-center justify-center gap-2">
                <Send size={16} /> Send to Patient Portal
              </button>
            </div>
          </div>

          {/* Prescription */}
          <div className="glass rounded-2xl p-6 col-span-2">
            <h3 className="font-semibold text-sm mb-4 text-purple-400">📋 Upload Prescription</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Prescription</label>
                <textarea className="input" rows={3} placeholder="Tab. Metformin 500mg BD…" value={prescription} onChange={e => setPrescription(e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Instructions</label>
                <textarea className="input" rows={3} placeholder="Take after meals, avoid alcohol…" value={instructions} onChange={e => setInstructions(e.target.value)} />
              </div>
            </div>
            <button onClick={handlePrescription} className="btn-primary mt-4 flex items-center gap-2">
              <Upload size={15} /> Save Prescription
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
