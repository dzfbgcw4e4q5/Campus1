CREATE TABLE `partners` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `zip_code` varchar(20) DEFAULT NULL,
  `referral_id` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `company_name` varchar(255) DEFAULT NULL,
  `company_type` varchar(100) DEFAULT NULL,
  `gst` varchar(50) DEFAULT NULL,
  `aadhaar` varchar(20) DEFAULT NULL,
  `pan` varchar(20) DEFAULT NULL,
  `company_pan` varchar(20) DEFAULT NULL,
  `company_gst` varchar(50) DEFAULT NULL,
  `bank_name` varchar(255) DEFAULT NULL,
  `account_number` varchar(50) DEFAULT NULL,
  `ifsc` varchar(20) DEFAULT NULL,
  `branch` varchar(255) DEFAULT NULL,
  `contact_person` varchar(255) DEFAULT NULL,
  `contact_mobile` varchar(20) DEFAULT NULL,
  `registered_office` text DEFAULT NULL,
  `branch_office` text DEFAULT NULL,
  `commission` decimal(5,2) DEFAULT NULL,
  `partner_reference_number` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  FOREIGN KEY (`referral_id`) REFERENCES `referrals`(`referral_id`)
);

ALTER TABLE partners ADD COLUMN status ENUM('Active', 'Hold', 'Blocked') DEFAULT 'Active';

ALTER TABLE partners 
ADD COLUMN  college_commissions JSON DEFAULT NULL;


alter Table partners
drop column commission;

