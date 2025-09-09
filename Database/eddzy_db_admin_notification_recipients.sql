-- Create admin_notification_recipients table
CREATE TABLE IF NOT EXISTS admin_notification_recipients (
  id INT PRIMARY KEY AUTO_INCREMENT,
  notification_id INT NOT NULL,
  recipient_email VARCHAR(255) NOT NULL,
  recipient_name VARCHAR(255),
  status ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
  sent_at TIMESTAMP NULL,
  error_message VARCHAR(255),
  FOREIGN KEY (notification_id) REFERENCES admin_notifications(id) ON DELETE CASCADE
);