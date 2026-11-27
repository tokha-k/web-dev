-- Run after schema.sql and changes.sql:  mysql -u root -p university_clubs_db < db/seed.sql

INSERT INTO users (id, username, first_name, last_name, site_role, email, password_hash) VALUES
  (2, 'potter', 'Harry', 'Potter', 'user', 'potter@coventry.ac.uk', '$2b$12$4LlQ6mUfZyRH.UUHOeiJAOEG04KLJofBrjc5Ni4pD3ktWEfy65ZHO'),
  (3, 'talis', 'Jayce', 'Talis', 'user', 'talis@coventry.ac.uk', '$2b$12$F2tCQekVzNZntBoWv0z2D.ZfPHyDSUvwton6GFr7nTiety7xZS1ei'),
  (4, 'stark', 'Tony', 'Stark', 'admin', 'stark@coventry.ac.uk', '$2b$12$CA4ozjwrijZlDmoos7gHLO5VhhrvTW5mpTqB8C8.FBlGdN2CyJ.d.')
ON DUPLICATE KEY UPDATE
  username = VALUES(username),
  first_name = VALUES(first_name),
  last_name = VALUES(last_name),
  site_role = VALUES(site_role),
  email = VALUES(email),
  password_hash = VALUES(password_hash);

-- User 2 applies, user 3 is the vice-president. Category 5 is Academic & Science.
INSERT IGNORE INTO club_applications
  (id, applicant_id, proposed_name, category_id, vice_president_id, purpose, expected_outcomes, status)
VALUES
  (1, 2, 'Chess Club', 5, 3,
   'Help students learn and practise chess.',
   'Weekly sessions and one inter-university tournament.',
   'pending');
