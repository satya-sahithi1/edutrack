-- Database Schema for EduTrack

-- Users table (for authentication)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'teacher', 'student', 'parent')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Classes table
CREATE TABLE classes (
    id SERIAL PRIMARY KEY,
    class_number INTEGER NOT NULL CHECK (class_number BETWEEN 1 AND 10),
    section CHAR(1) NOT NULL CHECK (section IN ('A', 'B', 'C')),
    UNIQUE(class_number, section)
);

-- Students table
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    admission_number VARCHAR(50) UNIQUE NOT NULL,
    roll_number VARCHAR(50),
    name VARCHAR(100) NOT NULL,
    class_id INTEGER REFERENCES classes(id) ON DELETE SET NULL,
    photo_url VARCHAR(255),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Parents table
CREATE TABLE parents (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Parent-Student relationship
CREATE TABLE parent_student (
    parent_id INTEGER REFERENCES parents(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    PRIMARY KEY (parent_id, student_id)
);

-- Insert default classes (1-10, sections A, B, C)
INSERT INTO classes (class_number, section) VALUES
(1, 'A'), (1, 'B'), (1, 'C'),
(2, 'A'), (2, 'B'), (2, 'C'),
(3, 'A'), (3, 'B'), (3, 'C'),
(4, 'A'), (4, 'B'), (4, 'C'),
(5, 'A'), (5, 'B'), (5, 'C'),
(6, 'A'), (6, 'B'), (6, 'C'),
(7, 'A'), (7, 'B'), (7, 'C'),
(8, 'A'), (8, 'B'), (8, 'C'),
(9, 'A'), (9, 'B'), (9, 'C'),
(10, 'A'), (10, 'B'), (10, 'C');
