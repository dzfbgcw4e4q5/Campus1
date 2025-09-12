-- Create exam_results table
CREATE TABLE exam_results (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  exam_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  course_id VARCHAR(50) NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  total_questions INT NOT NULL,
  correct_answers INT NOT NULL,
  started_at TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,
  answers JSON NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (exam_id) REFERENCES exam_papers(id) ON DELETE CASCADE,
  INDEX (user_id),
  INDEX (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;