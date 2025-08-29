
-- NOTE: Remove DROP/TRUNCATE in production migrations. Kept for local setup only.
DROP TABLE IF EXISTS `jobs`;

CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `experience` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `company` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `apply_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `details_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT '',

  -- Extended job details
  `role` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `skills` text COLLATE utf8mb4_unicode_ci,
  `responsibilities` text COLLATE utf8mb4_unicode_ci,
  `type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `education` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,

  -- Latest applicant fields (single/latest application only)
  `applicant_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `applicant_email` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `applicant_phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `applicant_years_experience` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `applicant_education` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `applicant_skills` text COLLATE utf8mb4_unicode_ci,
  `applicant_resume_filename` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `applicant_resume_mime` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `applicant_resume_blob` longblob,
  `applicant_applied_at` timestamp NULL DEFAULT NULL,

  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FULLTEXT KEY `ftx_job` (`title`,`location`,`experience`,`company`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;