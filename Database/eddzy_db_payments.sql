CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transaction_id VARCHAR(255) NOT NULL,
  account_name VARCHAR(255) NOT NULL,
  month VARCHAR(50) NOT NULL,
  method ENUM('UPI', 'NEFT', 'IMPS', 'Card') NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status ENUM('Pending', 'Completed', 'Failed') NOT NULL,
  date DATE NOT NULL,
  partner_id INT NULL,
  partner_email VARCHAR(255) NULL,
  partner_referral_id VARCHAR(50) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX (partner_id)
);


ALTER TABLE payments
ADD COLUMN paid_amount DECIMAL(10, 2) DEFAULT 0 AFTER amount;