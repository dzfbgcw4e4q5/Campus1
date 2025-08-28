create database eddzy_db;
use eddzy_db;

DROP TABLE IF EXISTS `jobs`;
truncate jobs;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `experience` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `company` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `apply_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `details_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FULLTEXT KEY `ftx_job` (`title`,`location`,`experience`,`company`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



LOCK TABLES `jobs` WRITE;

UNLOCK TABLES;



-- Dump completed on 2025-08-26 19:33:38
