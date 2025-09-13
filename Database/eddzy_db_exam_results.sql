



      CREATE TABLE IF NOT EXISTS exam_results (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      exam_id INT UNSIGNED NOT NULL,
      user_id INT UNSIGNED NOT NULL,
      course_id VARCHAR(50) NOT NULL,
      email VARCHAR(255) NULL,
      score DECIMAL(5,2) NULL,
      total_questions INT NULL,
      correct_answers INT NULL,
      started_at TIMESTAMP NULL,
      completed_at TIMESTAMP NULL,
      status ENUM('in_progress', 'completed', 'failed') NOT NULL DEFAULT 'in_progress',
      answers JSON NULL,
      PRIMARY KEY (id),
      FOREIGN KEY (exam_id) REFERENCES exam_papers(id) ON DELETE CASCADE,
      INDEX (user_id),
      INDEX (course_id),
      INDEX (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;