const pool = require('../config/database');

async function initializeDatabase() {
  const connection = await pool.getConnection();
  
  try {
    console.log('Creating database tables...');
    
    // Create CLASS table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS CLASS (
        class_id INT PRIMARY KEY AUTO_INCREMENT,
        class_name VARCHAR(50) NOT NULL,
        section VARCHAR(10),
        academic_year VARCHAR(10) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create STUDENT table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS STUDENT (
        student_id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        date_of_birth DATE,
        email VARCHAR(100) UNIQUE,
        gender ENUM('M', 'F', 'Other'),
        address TEXT,
        class_id INT NOT NULL,
        enrollment_number VARCHAR(50) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (class_id) REFERENCES CLASS(class_id)
      )
    `);
    
    // Create SUBJECT table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS SUBJECT (
        subject_id INT PRIMARY KEY AUTO_INCREMENT,
        subject_name VARCHAR(100) NOT NULL,
        subject_code VARCHAR(20) UNIQUE NOT NULL,
        max_marks INT DEFAULT 100,
        passing_marks INT DEFAULT 40,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create TEACHER table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS TEACHER (
        teacher_id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE,
        phone VARCHAR(15),
        subject_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (subject_id) REFERENCES SUBJECT(subject_id)
      )
    `);
    
    // Create EXAM table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS EXAM (
        exam_id INT PRIMARY KEY AUTO_INCREMENT,
        exam_name VARCHAR(100) NOT NULL,
        exam_type ENUM('Unit Test', 'Midterm', 'Final', 'Practical') NOT NULL,
        exam_date DATE NOT NULL,
        class_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (class_id) REFERENCES CLASS(class_id)
      )
    `);
    
    // Create EXAM_SCORE table (central fact table)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS EXAM_SCORE (
        score_id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        exam_id INT NOT NULL,
        subject_id INT NOT NULL,
        marks_obtained DECIMAL(5, 2),
        grade VARCHAR(2),
        remarks TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES STUDENT(student_id),
        FOREIGN KEY (exam_id) REFERENCES EXAM(exam_id),
        FOREIGN KEY (subject_id) REFERENCES SUBJECT(subject_id),
        UNIQUE KEY unique_score (student_id, exam_id, subject_id)
      )
    `);
    
    console.log('✓ Database tables created successfully');
    
    // Insert sample data
    console.log('Inserting sample data...');
    
    await connection.query(`
      INSERT IGNORE INTO CLASS (class_name, section, academic_year)
      VALUES ('10', 'A', '2024-2025'), ('10', 'B', '2024-2025')
    `);
    
    await connection.query(`
      INSERT IGNORE INTO SUBJECT (subject_name, subject_code, max_marks, passing_marks)
      VALUES 
        ('Mathematics', 'MATH101', 100, 40),
        ('English', 'ENG101', 100, 40),
        ('Science', 'SCI101', 100, 40),
        ('Social Studies', 'SOC101', 100, 40),
        ('Computer Science', 'CS101', 100, 40)
    `);
    
    await connection.query(`
      INSERT IGNORE INTO STUDENT (name, date_of_birth, email, gender, address, class_id, enrollment_number)
      VALUES 
        ('Arjun Kumar', '2008-05-15', 'arjun.kumar@school.com', 'M', '123 Main St', 1, 'STU001'),
        ('Priya Singh', '2008-06-20', 'priya.singh@school.com', 'F', '456 Oak Ave', 1, 'STU002'),
        ('Amit Patel', '2008-07-10', 'amit.patel@school.com', 'M', '789 Pine Rd', 1, 'STU003'),
        ('Sneha Sharma', '2008-08-25', 'sneha.sharma@school.com', 'F', '321 Elm St', 2, 'STU004'),
        ('Rohan Gupta', '2008-04-12', 'rohan.gupta@school.com', 'M', '654 Maple Dr', 2, 'STU005')
    `);
    
    await connection.query(`
      INSERT IGNORE INTO EXAM (exam_name, exam_type, exam_date, class_id)
      VALUES 
        ('Mid Term - 2024', 'Midterm', '2024-11-15', 1),
        ('Final Exam - 2024', 'Final', '2024-12-20', 1),
        ('Unit Test 1', 'Unit Test', '2024-10-10', 1)
    `);
    
    await connection.query(`
      INSERT IGNORE INTO EXAM_SCORE (student_id, exam_id, subject_id, marks_obtained, grade, remarks)
      VALUES 
        (1, 1, 1, 85, 'A', 'Excellent'),
        (1, 1, 2, 78, 'B+', 'Good'),
        (1, 1, 3, 88, 'A', 'Excellent'),
        (2, 1, 1, 92, 'A+', 'Outstanding'),
        (2, 1, 2, 85, 'A', 'Excellent'),
        (2, 1, 3, 90, 'A+', 'Outstanding'),
        (3, 1, 1, 65, 'C', 'Average'),
        (3, 1, 2, 72, 'B', 'Good'),
        (3, 1, 3, 75, 'B', 'Good'),
        (4, 1, 1, 88, 'A', 'Excellent'),
        (4, 1, 2, 90, 'A+', 'Outstanding'),
        (5, 1, 1, 82, 'A-', 'Very Good')
    `);
    
    console.log('✓ Sample data inserted successfully');
    
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    connection.release();
    pool.end();
    process.exit(0);
  }
}

initializeDatabase();
