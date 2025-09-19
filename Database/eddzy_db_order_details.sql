
    CREATE TABLE IF NOT EXISTS order_details (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      razorpay_payment_id VARCHAR(100) NULL,
      razorpay_order_id VARCHAR(100) NULL,
      razorpay_signature VARCHAR(255) NULL,
      program_title VARCHAR(255) NULL,
      university VARCHAR(255) NULL,
      email VARCHAR(255) NULL,
      customer_name VARCHAR(255) NULL,
      amount DECIMAL(12,2) NULL,
      currency CHAR(3) DEFAULT 'INR',
      plan_details TEXT NULL,
      status VARCHAR(30) DEFAULT 'created',
      verified_at DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      error_code VARCHAR(50) NULL,
      error_description TEXT NULL,
      payment_method VARCHAR(50) NULL,
      PRIMARY KEY (id),
      INDEX idx_payment (razorpay_payment_id),
      INDEX idx_order (razorpay_order_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    ALTER TABLE enroll DROP COLUMN customer_id;

-- ✅ Add roll_no column in place of customer_id


ALTER TABLE order_details 
          ADD COLUMN receipt_number VARCHAR(50) NULL,
          ADD COLUMN receipt_generated BOOLEAN DEFAULT FALSE,
          ADD COLUMN receipt_generated_at DATETIME NULL;
