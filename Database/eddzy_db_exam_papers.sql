CREATE TABLE exam_papers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  colg_id VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  file_name VARCHAR(255) NOT NULL,
  file_data LONGBLOB NULL,
  file_mime VARCHAR(100) NULL,
  json_content TEXT NULL,
  content_type ENUM('document', 'json') NOT NULL DEFAULT 'document',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- Add course_id to exam_papers table
ALTER TABLE exam_papers ADD COLUMN course_id VARCHAR(50) NULL;