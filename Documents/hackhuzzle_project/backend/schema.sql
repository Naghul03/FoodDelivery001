-- ClinervaAI Database Schema
CREATE DATABASE IF NOT EXISTS clinerva_ai;
USE clinerva_ai;

CREATE TABLE IF NOT EXISTS doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  hospital_name VARCHAR(150) NOT NULL,
  location VARCHAR(150) NOT NULL,
  specialization VARCHAR(100) DEFAULT 'General',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  age INT NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  location VARCHAR(150),
  gender VARCHAR(10) DEFAULT 'Unknown',
  blood_group VARCHAR(5),
  medical_history TEXT,
  assigned_doctor_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT,
  file_path VARCHAR(255) NOT NULL,
  file_name VARCHAR(255),
  file_type VARCHAR(50),
  status ENUM('pending','analyzed','approved','sent') DEFAULT 'pending',
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS ai_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  risk_score DECIMAL(4,2) DEFAULT 0,
  confidence DECIMAL(5,2) DEFAULT 0,
  severity ENUM('Low','Moderate','High','Critical') DEFAULT 'Low',
  disease_indicators TEXT,
  abnormal_values TEXT,
  drug_interactions TEXT,
  alerts TEXT,
  doctor_summary TEXT,
  patient_summary TEXT,
  is_mock BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT,
  report_id INT,
  content TEXT,
  instructions TEXT,
  approved BOOLEAN DEFAULT FALSE,
  sent_to_patient BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  hospital_name VARCHAR(150),
  location VARCHAR(150),
  token_number INT NOT NULL,
  appointment_date DATE NOT NULL,
  status ENUM('waiting','in-progress','completed','cancelled') DEFAULT 'waiting',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS queue (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  patient_id INT NOT NULL,
  appointment_id INT,
  token_number INT NOT NULL,
  queue_date DATE NOT NULL,
  status ENUM('waiting','in-progress','completed') DEFAULT 'waiting',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

-- Seed sample doctor
INSERT IGNORE INTO doctors (doctor_id, name, hospital_name, location, specialization)
VALUES ('DOC001', 'Dr. Arun Kumar', 'Apollo Hospital', 'Chennai', 'Internal Medicine');

-- Seed sample patient
INSERT IGNORE INTO patients (name, age, phone, location, gender, blood_group, assigned_doctor_id)
VALUES ('Ravi Shankar', 35, '9876543210', 'Chennai', 'Male', 'O+', 1);
