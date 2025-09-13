-- Create admin_notifications table
CREATE TABLE IF NOT EXISTS admin_notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  sender VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('sent', 'draft') DEFAULT 'sent'
);

ALTER TABLE admin_notifications MODIFY status ENUM('sent', 'draft', 'received') DEFAULT 'sent';