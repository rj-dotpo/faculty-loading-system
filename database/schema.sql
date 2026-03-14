CREATE DATABASE IF NOT EXISTS church_monitoring;
USE church_monitoring;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'encoder') NOT NULL,
  msk_group_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE barangays (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE msk_groups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  barangay_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  leader_user_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msk_barangay FOREIGN KEY (barangay_id) REFERENCES barangays(id) ON DELETE CASCADE,
  CONSTRAINT fk_msk_leader FOREIGN KEY (leader_user_id) REFERENCES users(id) ON DELETE SET NULL
);

ALTER TABLE users
  ADD CONSTRAINT fk_user_msk FOREIGN KEY (msk_group_id) REFERENCES msk_groups(id) ON DELETE SET NULL;

CREATE TABLE baptized_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(180) NOT NULL,
  date_of_birth DATE NOT NULL,
  date_of_baptism DATE NOT NULL,
  baptism_location VARCHAR(180) NOT NULL,
  father_name VARCHAR(150) NOT NULL,
  mother_name VARCHAR(150) NOT NULL,
  address VARCHAR(255) NOT NULL,
  barangay_id INT NOT NULL,
  msk_group_id INT NOT NULL,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_member_barangay FOREIGN KEY (barangay_id) REFERENCES barangays(id),
  CONSTRAINT fk_member_msk FOREIGN KEY (msk_group_id) REFERENCES msk_groups(id),
  CONSTRAINT fk_member_user FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE baptism_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  baptized_member_id INT NOT NULL,
  record_notes TEXT,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_record_member FOREIGN KEY (baptized_member_id) REFERENCES baptized_members(id) ON DELETE CASCADE
);

CREATE TABLE reports_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  report_type VARCHAR(50) NOT NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_report_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  activity_type VARCHAR(50) NOT NULL,
  description VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Default admin account: username admin / password admin123
INSERT INTO users (full_name, username, password_hash, role)
VALUES ('Parish Administrator', 'admin', '$2a$10$McqDR7sNS3B3A4HLNeBMteP6g4E72v2wBrQY3HEfDzmAU5Gi4Ew6a', 'admin');
