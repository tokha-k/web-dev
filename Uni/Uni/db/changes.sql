-- Run after schema.sql:  mysql -u root -p university_clubs_db < db/changes.sql
-- Safe to re-run: the table is dropped and created again.

DROP TABLE IF EXISTS club_applications;

CREATE TABLE club_applications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  applicant_id INT UNSIGNED NOT NULL,
  proposed_name VARCHAR(150) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  banner VARCHAR(255) NULL,
  vice_president_id INT UNSIGNED NULL,
  purpose TEXT NOT NULL,
  expected_outcomes TEXT NOT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_by INT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  rejection_reason TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  approved_club_id INT UNSIGNED NULL,
  CONSTRAINT fk_club_applications_applicant
    FOREIGN KEY (applicant_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_club_applications_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_club_applications_vp
    FOREIGN KEY (vice_president_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_club_applications_reviewer
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_club_applications_approved_club
    FOREIGN KEY (approved_club_id) REFERENCES clubs(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
