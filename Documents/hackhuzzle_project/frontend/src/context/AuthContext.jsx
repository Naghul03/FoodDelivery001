import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [doctor, setDoctor] = useState(() => JSON.parse(localStorage.getItem('doctor') || 'null'));
  const [patient, setPatient] = useState(() => JSON.parse(localStorage.getItem('patient') || 'null'));

  const loginDoctor = (data) => {
    localStorage.setItem('doctor', JSON.stringify(data));
    setDoctor(data);
  };
  const logoutDoctor = () => {
    localStorage.removeItem('doctor');
    setDoctor(null);
  };
  const loginPatient = (data) => {
    localStorage.setItem('patient', JSON.stringify(data));
    setPatient(data);
  };
  const logoutPatient = () => {
    localStorage.removeItem('patient');
    setPatient(null);
  };

  return (
    <AuthContext.Provider value={{ doctor, patient, loginDoctor, logoutDoctor, loginPatient, logoutPatient }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
