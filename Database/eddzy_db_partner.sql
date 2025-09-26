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


ALTER TABLE partners 
MODIFY email VARCHAR(255) 
COLLATE utf8mb4_bin 
NOT NULL;




CREATE TABLE `partners` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) COLLATE utf8mb4_bin NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `city` VARCHAR(100) DEFAULT NULL,
  `state` VARCHAR(100) DEFAULT NULL,
  `country` VARCHAR(100) DEFAULT NULL,
  `zip_code` VARCHAR(20) DEFAULT NULL,
  `referral_id` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `company_name` VARCHAR(255) DEFAULT NULL,
  `company_type` VARCHAR(100) DEFAULT NULL,
  `gst` VARCHAR(50) DEFAULT NULL,
  `aadhaar` VARCHAR(20) DEFAULT NULL,
  `pan` VARCHAR(20) DEFAULT NULL,
  `company_pan` VARCHAR(20) DEFAULT NULL,
  `company_gst` VARCHAR(50) DEFAULT NULL,
  `bank_name` VARCHAR(255) DEFAULT NULL,
  `account_number` VARCHAR(50) DEFAULT NULL,
  `ifsc` VARCHAR(20) DEFAULT NULL,
  `branch` VARCHAR(255) DEFAULT NULL,
  `contact_person` VARCHAR(255) DEFAULT NULL,
  `contact_mobile` VARCHAR(20) DEFAULT NULL,
  `registered_office` TEXT DEFAULT NULL,
  `branch_office` TEXT DEFAULT NULL,
  `partner_reference_number` VARCHAR(50) DEFAULT NULL,
  `status` ENUM('Active','Hold','Blocked') DEFAULT 'Active',
  `college_commissions` JSON DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  FOREIGN KEY (`referral_id`) REFERENCES `referrals`(`referral_id`)
);

