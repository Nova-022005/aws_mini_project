# Database Schema - Student Exam Score System

This file documents the complete database schema for the Student Exam Score Management System.

## Tables Overview

### 1. CLASS
Represents academic classes.

```sql
CREATE TABLE CLASS (
  class_id INT PRIMARY KEY AUTO_INCREMENT,
  class_name VARCHAR(50) NOT NULL,
  section VARCHAR(10),
  academic_year VARCHAR(10) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Sample Data**:
- Class 10-A, 2024-2025
- Class 10-B, 2024-2025

---

### 2. STUDENT
Stores student personal information.

```sql
CREATE TABLE STUDENT (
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
);
```

**Fields**:
- `student_id`: Unique identifier
- `name`: Full name of student
- `date_of_birth`: DOB for age calculation
- `email`: Student's email
- `gender`: M/F/Other
- `address`: Complete address
- `class_id`: Which class student belongs to
- `enrollment_number`: Unique enrollment number (e.g., STU001)

**Constraints**:
- Email must be unique
- Enrollment number must be unique
- Class must exist in CLASS table

---

### 3. SUBJECT
Academic subjects taught.

```sql
CREATE TABLE SUBJECT (
  subject_id INT PRIMARY KEY AUTO_INCREMENT,
  subject_name VARCHAR(100) NOT NULL,
  subject_code VARCHAR(20) UNIQUE NOT NULL,
  max_marks INT DEFAULT 100,
  passing_marks INT DEFAULT 40,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields**:
- `subject_id`: Unique identifier
- `subject_name`: Full subject name (e.g., Mathematics)
- `subject_code`: Subject code (e.g., MATH101)
- `max_marks`: Maximum marks for the subject
- `passing_marks`: Minimum marks to pass

**Sample Subjects**:
- Mathematics (MATH101, max 100, pass 40)
- English (ENG101, max 100, pass 40)
- Science (SCI101, max 100, pass 40)
- Social Studies (SOC101, max 100, pass 40)
- Computer Science (CS101, max 100, pass 40)

---

### 4. TEACHER
Staff information linked to subjects.

```sql
CREATE TABLE TEACHER (
  teacher_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(15),
  subject_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (subject_id) REFERENCES SUBJECT(subject_id)
);
```

**Fields**:
- `teacher_id`: Unique identifier
- `name`: Teacher's name
- `email`: Teacher's email
- `phone`: Phone number
- `subject_id`: Subject they teach

---

### 5. EXAM
Examination details.

```sql
CREATE TABLE EXAM (
  exam_id INT PRIMARY KEY AUTO_INCREMENT,
  exam_name VARCHAR(100) NOT NULL,
  exam_type ENUM('Unit Test', 'Midterm', 'Final', 'Practical') NOT NULL,
  exam_date DATE NOT NULL,
  class_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES CLASS(class_id)
);
```

**Fields**:
- `exam_id`: Unique identifier
- `exam_name`: Name of exam (e.g., "Mid Term 2024")
- `exam_type`: Type of exam (Unit Test, Midterm, Final, Practical)
- `exam_date`: Date exam was conducted
- `class_id`: Which class the exam is for

**Sample Exams**:
- Mid Term - 2024 (Midterm, Nov 15, 2024)
- Final Exam - 2024 (Final, Dec 20, 2024)
- Unit Test 1 (Unit Test, Oct 10, 2024)

---

### 6. EXAM_SCORE (Central Fact Table)
Stores student scores for each exam and subject. This is the main table linking students, exams, and subjects.

```sql
CREATE TABLE EXAM_SCORE (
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
);
```

**Fields**:
- `score_id`: Unique identifier
- `student_id`: Which student (FK)
- `exam_id`: Which exam (FK)
- `subject_id`: Which subject (FK)
- `marks_obtained`: Marks scored (e.g., 85.50)
- `grade`: Letter grade (A+, A, B+, B, C, D, F)
- `remarks`: Teacher remarks

**Constraints**:
- Unique combination of (student_id, exam_id, subject_id) - ensures one score per student per exam per subject
- All foreign keys must exist in respective tables

**Sample Data**:
- Student 1, Midterm 2024, Mathematics: 85 marks, Grade A
- Student 2, Midterm 2024, English: 92 marks, Grade A+
- Student 3, Midterm 2024, Science: 65 marks, Grade C

---

## Relationships Summary

```
┌─────────────────────────────────────────────────┐
│                    CLASS                        │
│ (class_id, class_name, section, academic_year) │
└────────────────────┬────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
   ┌─────────────┐          ┌──────────────────┐
   │  STUDENT    │          │      EXAM        │
   │  (linked    │          │   (conducted     │
   │   to class) │          │    for class)    │
   └──┬──────────┘          └─────┬────────────┘
      │                           │
      │    ┌──────────────────────┤
      │    │                      │
      │    ▼                      ▼
      │ ┌────────────────────────────────┐
      └─►│      EXAM_SCORE              │◄── SUBJECT
        │ (Central Fact Table)           │    (linked to
        │ Links: Student-Exam-Subject    │     Teacher)
        └────────────────────────────────┘
```

---

## Key Relationships

1. **CLASS → STUDENT**: One-to-Many
   - One class has many students
   - Each student belongs to one class

2. **CLASS → EXAM**: One-to-Many
   - One class conducts many exams
   - Each exam is for one class

3. **SUBJECT → TEACHER**: One-to-Many
   - One subject has one primary teacher
   - Each teacher teaches one subject

4. **STUDENT + EXAM + SUBJECT → EXAM_SCORE**: Many-to-One
   - One score record per student per exam per subject
   - EXAM_SCORE is the fact table linking all three

---

## Querying Examples

### Get all scores for a student with exam and subject details:
```sql
SELECT 
  es.marks_obtained, 
  es.grade, 
  e.exam_name, 
  sb.subject_name
FROM EXAM_SCORE es
JOIN EXAM e ON es.exam_id = e.exam_id
JOIN SUBJECT sb ON es.subject_id = sb.subject_id
WHERE es.student_id = 1
ORDER BY e.exam_date DESC;
```

### Get class performance for an exam:
```sql
SELECT 
  s.name,
  sb.subject_name,
  es.marks_obtained,
  es.grade
FROM EXAM_SCORE es
JOIN STUDENT s ON es.student_id = s.student_id
JOIN SUBJECT sb ON es.subject_id = sb.subject_id
JOIN EXAM e ON es.exam_id = e.exam_id
WHERE e.exam_id = 1
ORDER BY s.name, sb.subject_name;
```

### Get average marks by subject:
```sql
SELECT 
  sb.subject_name,
  AVG(es.marks_obtained) as avg_marks,
  COUNT(*) as total_students
FROM EXAM_SCORE es
JOIN SUBJECT sb ON es.subject_id = sb.subject_id
GROUP BY sb.subject_id
ORDER BY avg_marks DESC;
```

### Get students who failed a subject:
```sql
SELECT 
  s.name,
  sb.subject_name,
  es.marks_obtained,
  sb.passing_marks
FROM EXAM_SCORE es
JOIN STUDENT s ON es.student_id = s.student_id
JOIN SUBJECT sb ON es.subject_id = sb.subject_id
WHERE es.marks_obtained < sb.passing_marks;
```

---

## Notes

- All timestamps use UTC (CURRENT_TIMESTAMP)
- Marks use DECIMAL(5,2) to support decimal scores (e.g., 85.50)
- The UNIQUE constraint on EXAM_SCORE ensures data integrity
- Foreign keys enforce referential integrity
- Sample data is automatically inserted during initialization
