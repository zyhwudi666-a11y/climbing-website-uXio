CREATE DATABASE IF NOT EXISTS climbing_website
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE climbing_website;

CREATE TABLE IF NOT EXISTS peaks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  aliases VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_peaks_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS routes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  peak_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  difficulty_level TINYINT UNSIGNED NOT NULL,
  distance_label VARCHAR(120) NULL,
  elevation_gain_label VARCHAR(120) NULL,
  duration_label VARCHAR(120) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_routes_peak_name (peak_id, name),
  CONSTRAINT fk_routes_peak FOREIGN KEY (peak_id) REFERENCES peaks(id),
  CONSTRAINT chk_routes_difficulty CHECK (difficulty_level BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS route_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  mountain_name VARCHAR(120) NOT NULL,
  description TEXT NULL,
  contact VARCHAR(255) NULL,
  status ENUM('pending', 'reviewed', 'added', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_route_requests_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
