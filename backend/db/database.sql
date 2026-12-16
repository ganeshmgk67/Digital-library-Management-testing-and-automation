-- =====================================================================
--  Digital Library Management System  -  MySQL schema + seed data
--  Run with:   npm run init-db     (from the backend folder)
--  Running it again RESETS the database to the original seed data.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS digital_library
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE digital_library;

-- Drop in child -> parent order so foreign keys do not block the reset
DROP TABLE IF EXISTS borrow_records;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------------
--  Tables
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,          -- SHA-256 hash (hex)
  phone       VARCHAR(20)  NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE admins (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL           -- SHA-256 hash (hex)
) ENGINE=InnoDB;

CREATE TABLE books (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  title              VARCHAR(200) NOT NULL,
  author             VARCHAR(150) NOT NULL,
  isbn               VARCHAR(20)  NOT NULL UNIQUE,
  category           VARCHAR(80)  NOT NULL,
  description        TEXT,
  published_year     INT          NOT NULL,
  quantity           INT          NOT NULL DEFAULT 1,
  available_quantity INT          NOT NULL DEFAULT 1,
  created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- status is 'Borrowed' or 'Returned'.
-- 'Overdue' is calculated by the API (Borrowed + due_date in the past).
CREATE TABLE borrow_records (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT  NOT NULL,
  book_id      INT  NOT NULL,
  borrow_date  DATE NOT NULL,
  due_date     DATE NOT NULL,
  return_date  DATE NULL,
  status       VARCHAR(20) NOT NULL DEFAULT 'Borrowed',
  CONSTRAINT fk_borrow_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_borrow_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
--  Seed data
-- ---------------------------------------------------------------------

-- Users (password for both: User@123)
INSERT INTO users (name, email, password, phone) VALUES
  ('Test User One', 'user1@gmail.com', SHA2('User@123', 256), '9876543210'),
  ('Test User Two', 'user2@gmail.com', SHA2('User@123', 256), '9123456780');

-- Admin (password: Admin@123)
INSERT INTO admins (email, password) VALUES
  ('admin@library.com', SHA2('Admin@123', 256));

-- Books: ids 1-8 are available, ids 9-10 are unavailable (all copies borrowed)
INSERT INTO books (title, author, isbn, category, description, published_year, quantity, available_quantity) VALUES
  ('Clean Code', 'Robert C. Martin', '9780132350884', 'Programming',
   'A handbook of agile software craftsmanship with practical advice on writing readable, maintainable code.', 2008, 3, 3),
  ('The Pragmatic Programmer', 'Andrew Hunt', '9780135957059', 'Programming',
   'Classic tips and techniques for becoming a more effective and adaptable software developer.', 2019, 2, 2),
  ('Introduction to Algorithms', 'Thomas H. Cormen', '9780262046305', 'Computer Science',
   'A comprehensive introduction to modern algorithms, data structures and their analysis.', 2022, 2, 2),
  ('Database System Concepts', 'Abraham Silberschatz', '9780078022159', 'Databases',
   'Fundamentals of database design, SQL, transactions and storage systems.', 2019, 4, 4),
  ('Computer Networking: A Top-Down Approach', 'James F. Kurose', '9780133594140', 'Networking',
   'Explains computer networks starting from the application layer and moving down the protocol stack.', 2016, 3, 3),
  ('Operating System Concepts', 'Abraham Silberschatz', '9781119800361', 'Operating Systems',
   'Covers processes, memory management, file systems and security in modern operating systems.', 2021, 2, 2),
  ('Software Engineering', 'Ian Sommerville', '9780133943030', 'Software Engineering',
   'Introduces software processes, requirements, design, testing and project management.', 2015, 3, 3),
  ('Head First Java', 'Kathy Sierra', '9781491910771', 'Programming',
   'A visual, beginner-friendly guide to Java programming and object-oriented design.', 2022, 5, 5),
  ('Artificial Intelligence: A Modern Approach', 'Stuart Russell', '9780134610993', 'Artificial Intelligence',
   'The leading textbook on AI covering search, knowledge, reasoning, learning and robotics.', 2020, 1, 0),
  ('Design Patterns', 'Erich Gamma', '9780201633610', 'Software Engineering',
   'Twenty-three reusable object-oriented design patterns with examples and consequences.', 1994, 1, 0);

-- Borrow records
--   user2 currently holds books 9 and 10 (book 10 is overdue)
--   user1 has a returned record for book 1 (history)
INSERT INTO borrow_records (user_id, book_id, borrow_date, due_date, return_date, status) VALUES
  (2, 9,  DATE_SUB(CURDATE(), INTERVAL 5 DAY),  DATE_ADD(CURDATE(), INTERVAL 9 DAY),  NULL, 'Borrowed'),
  (2, 10, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY),  NULL, 'Borrowed'),
  (1, 1,  DATE_SUB(CURDATE(), INTERVAL 30 DAY), DATE_SUB(CURDATE(), INTERVAL 16 DAY), DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'Returned');
