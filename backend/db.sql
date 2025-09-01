-- Students master table (extended to support Enroll.js)
DROP TABLE IF EXISTS students;
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  mobile_number VARCHAR(20),

  -- Personal & contact
  fname VARCHAR(100),
  mname VARCHAR(100),
  lname VARCHAR(100),
  phone VARCHAR(20),
  phone2 VARCHAR(20),
  address VARCHAR(255),
  address2 VARCHAR(255),
  city_id VARCHAR(50),
  state_id VARCHAR(50),
  country_id VARCHAR(50),
  pincode VARCHAR(20),
  dob DATE NULL,
  gender VARCHAR(20),
  nationality VARCHAR(50),
  religion VARCHAR(50),
  caste VARCHAR(50),
  father_name VARCHAR(150),
  father_occupation VARCHAR(150),
  father_phone VARCHAR(20),
  latitude VARCHAR(50),
  longitude VARCHAR(50),

  -- Academic
  ssc_year VARCHAR(10),
  ssc_percentage VARCHAR(10),
  ssc_institution VARCHAR(200),
  hssc_year VARCHAR(10),
  hssc_percentage VARCHAR(10),
  hssc_institution VARCHAR(200),
  grad_year VARCHAR(10),
  grad_percentage VARCHAR(10),
  grad_institution VARCHAR(200),
  pg_year VARCHAR(10),
  pg_percentage VARCHAR(10),
  pg_institution VARCHAR(200),

  -- Course / college
  customer_id VARCHAR(50),
  colg_id VARCHAR(50),
  colg_id2 VARCHAR(50),
  university_id VARCHAR(50),
  course_id VARCHAR(50),
  course_id2 VARCHAR(50),
  degree_courses VARCHAR(200),
  period VARCHAR(50),
  cat_id VARCHAR(50),
  partner_id VARCHAR(50),
  approval VARCHAR(50),

  -- Finance
  course_fees DECIMAL(12,2) NULL,
  paid_status VARCHAR(20),
  gst_no VARCHAR(30),

  -- Business / misc
  contact_person_name VARCHAR(150),
  designation VARCHAR(100),
  status VARCHAR(20),
  expert_rating VARCHAR(10),
  tokens VARCHAR(100),
  options VARCHAR(255),
  created_by VARCHAR(100),
  modified_by VARCHAR(100),
  created_time VARCHAR(20),
  url VARCHAR(255),

  -- Uploaded document filenames
  photo VARCHAR(255),
  photo2 VARCHAR(255),
  photo3 VARCHAR(255),
  aadhar_card VARCHAR(255),
  aadhar_card2 VARCHAR(255),
  ssc_marksheet VARCHAR(255),
  ssc_leaving VARCHAR(255),
  hssc_marksheet VARCHAR(255),
  hssc_leaving VARCHAR(255),
  grad_marksheet VARCHAR(255),
  grad_leaving VARCHAR(255),
  pg_marksheet VARCHAR(255),
  pg_leaving VARCHAR(255),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Enroll table mirrors students (store submissions here)
DROP TABLE IF EXISTS enroll;
CREATE TABLE enroll LIKE students;
-- Remove unique constraint on email in enroll (so multiple attempts allowed) if exists
ALTER TABLE enroll DROP INDEX email; -- safe if email had unique index
-- Add its own primary key if not copied
ALTER TABLE enroll MODIFY COLUMN id INT AUTO_INCREMENT PRIMARY KEY;
-- Optional one-time backfill: copy existing student rows into enroll
INSERT INTO enroll SELECT * FROM students;
-- Drop table if exists
DROP TABLE IF EXISTS programs;

-- Create table with BLOB image storage and new contact fields
CREATE TABLE programs (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  
  -- Core identifiers
  university_name   VARCHAR(200)     NOT NULL,               -- college or university name
  course            VARCHAR(150)     NOT NULL,               -- short course label (e.g., MBA, B.Tech)
  course_name       VARCHAR(250)     NOT NULL,               -- full program/course name
  specialization    VARCHAR(200)     NULL,                   -- specialization name (optional)
  
  -- Contact information
  contact_no        VARCHAR(20)      NOT NULL,               -- contact phone number
  whatsapp_no       VARCHAR(20)      NOT NULL,               -- WhatsApp phone number
  
  -- Media (store images directly as BLOBs)
  course_image      LONGBLOB         NULL,                   -- course image file
  university_logo   LONGBLOB         NULL,                   -- university logo file
  
  -- Duration
  duration_value    INT UNSIGNED     NOT NULL,               -- numeric length (e.g., 24)
  duration_unit     ENUM('weeks','months','years') NOT NULL, -- unit of duration
  
  -- Schedule / mode
  schedule_type     ENUM('weekdays','weekends','both') NOT NULL DEFAULT 'weekdays',
  mode_of_program   ENUM('online','offline','hybrid') NOT NULL DEFAULT 'offline',
  
  -- Pricing
  price_amount      DECIMAL(12,2)    NOT NULL DEFAULT 0.00,  -- money value
  price_period      ENUM('per_semester','per_year','total') NOT NULL DEFAULT 'per_year',
  currency          CHAR(3)          NOT NULL DEFAULT 'INR', -- ISO 4217 currency code
  
  -- New fields
  eligibility       VARCHAR(200)     NULL,                   -- eligibility criteria
  language          ENUM('ENGLISH','HINDI','OTHER') NOT NULL DEFAULT 'ENGLISH', -- language of instruction
  deadline          VARCHAR(50)      NULL,                   -- application deadline
  description       TEXT             NULL,                   -- program description
  
  -- Timestamps
  created_at        TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  PRIMARY KEY (id),

  -- Indexes for filters
  INDEX idx_university_name (university_name),
  INDEX idx_specialization (specialization),
  INDEX idx_course (course),
  INDEX idx_mode (mode_of_program),
  INDEX idx_schedule (schedule_type),
  INDEX idx_duration (duration_unit, duration_value),
  INDEX idx_price (price_period, price_amount),
  INDEX idx_eligibility (eligibility),
  INDEX idx_language (language),
  INDEX idx_deadline (deadline),

  FULLTEXT KEY ftx_names (university_name, course_name, specialization)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Jobs table
DROP TABLE IF EXISTS jobs;
CREATE TABLE jobs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(300) NOT NULL,
  location VARCHAR(150) NOT NULL,
  experience VARCHAR(100) DEFAULT '',
  company VARCHAR(150) DEFAULT '',
  apply_url VARCHAR(500) DEFAULT '',
  details_url VARCHAR(500) DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FULLTEXT KEY ftx_job (title, location, experience, company)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Institutes table
DROP TABLE IF EXISTS institutes;
CREATE TABLE institutes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  duration_hours INT NULL,
  schedule VARCHAR(50) DEFAULT 'Weekend',
  mode VARCHAR(50) DEFAULT 'Online',
  price_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  order_index INT NULL,
  image LONGBLOB NULL,
  image_mime VARCHAR(100) DEFAULT 'image/jpeg',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FULLTEXT KEY ftx_inst (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Notifications table
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    universities JSON,
    status ENUM('draft','sent') DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notification Recipients table
CREATE TABLE notification_recipients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    notification_id INT NOT NULL,
    institute_name VARCHAR(255) NOT NULL,
    institute_email VARCHAR(255) NOT NULL,
    status ENUM('pending','sent','failed') DEFAULT 'pending',
    sent_at TIMESTAMP NULL,
    error_message VARCHAR(255) NULL,
    FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE
);

ALTER TABLE programs 
MODIFY status ENUM('Active','Inactive','On Hold') NOT NULL DEFAULT 'Active';