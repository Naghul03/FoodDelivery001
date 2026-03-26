import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Doctor portal pages
import DoctorLogin from './pages/doctor/DoctorLogin';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import NewPatient from './pages/doctor/NewPatient';
import AnalyzeReport from './pages/doctor/AnalyzeReport';
import PatientRecords from './pages/doctor/PatientRecords';
import PatientDashboard from './pages/doctor/PatientDashboard';
import QueueManagement from './pages/doctor/QueueManagement';

// Patient portal pages
import PatientLogin from './pages/patient/PatientLogin';
import PatientHome from './pages/patient/PatientHome';
import BookAppointment from './pages/patient/BookAppointment';
import MyReports from './pages/patient/MyReports';
import AIAssistant from './pages/patient/AIAssistant';
import DoctorReview from './pages/patient/DoctorReview';

function DoctorRoute({ children }) {
  const { doctor } = useAuth();
  return doctor ? children : <Navigate to="/doctor/login" replace />;
}

function PatientRoute({ children }) {
  const { patient } = useAuth();
  return patient ? children : <Navigate to="/patient/login" replace />;
}

function LandingRedirect() {
  const { doctor, patient } = useAuth();
  if (doctor) return <Navigate to="/doctor/dashboard" replace />;
  if (patient) return <Navigate to="/patient/dashboard" replace />;
  return <Navigate to="/doctor/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#0d1929', color: '#e2e8f0', border: '1px solid rgba(99,179,237,0.2)' },
            success: { iconTheme: { primary: '#34d399', secondary: '#0d1929' } },
            error: { iconTheme: { primary: '#f87171', secondary: '#0d1929' } },
          }}
        />
        <Routes>
          <Route path="/" element={<LandingRedirect />} />

          {/* Doctor Portal */}
          <Route path="/doctor/login" element={<DoctorLogin />} />
          <Route path="/doctor/dashboard" element={<DoctorRoute><DoctorDashboard /></DoctorRoute>} />
          <Route path="/doctor/new-patient" element={<DoctorRoute><NewPatient /></DoctorRoute>} />
          <Route path="/doctor/analyze" element={<DoctorRoute><AnalyzeReport /></DoctorRoute>} />
          <Route path="/doctor/records" element={<DoctorRoute><PatientRecords /></DoctorRoute>} />
          <Route path="/doctor/patient/:id" element={<DoctorRoute><PatientDashboard /></DoctorRoute>} />
          <Route path="/doctor/queue" element={<DoctorRoute><QueueManagement /></DoctorRoute>} />

          {/* Patient Portal */}
          <Route path="/patient/login" element={<PatientLogin />} />
          <Route path="/patient/dashboard" element={<PatientRoute><PatientHome /></PatientRoute>} />
          <Route path="/patient/book" element={<PatientRoute><BookAppointment /></PatientRoute>} />
          <Route path="/patient/reports" element={<PatientRoute><MyReports /></PatientRoute>} />
          <Route path="/patient/assistant" element={<PatientRoute><AIAssistant /></PatientRoute>} />
          <Route path="/patient/review" element={<PatientRoute><DoctorReview /></PatientRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
