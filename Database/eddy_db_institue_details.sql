-- Table for storing institute applications
CREATE TABLE IF NOT EXISTS institue_details (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  institute_id BIGINT NULL,
  institute_title VARCHAR(255) NULL,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(200) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  current_company VARCHAR(200) NULL,
  previous_company VARCHAR(200) NULL,
  skills TEXT NULL,
  notice_period VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_inst_id (institute_id),
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;