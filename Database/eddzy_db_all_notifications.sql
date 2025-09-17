    CREATE TABLE IF NOT EXISTS all_notifications (
      id INT PRIMARY KEY AUTO_INCREMENT,
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      recipient_type ENUM('university', 'partner') NOT NULL,
      recipient_id INT NOT NULL,
      recipient_email VARCHAR(255) NOT NULL,
      status ENUM('sent', 'failed') DEFAULT 'sent',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    