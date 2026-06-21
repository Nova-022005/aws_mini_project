const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// Get all students with their class info
router.get('/students', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.student_id,
        s.name,
        s.enrollment_number,
        s.email,
        s.gender,
        s.date_of_birth,
        s.address,
        c.class_name,
        c.section
      FROM STUDENT s
      JOIN CLASS c ON s.class_id = c.class_id
      ORDER BY s.name
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// Get student details by ID
router.get('/student/:id', async (req, res) => {
  try {
    const [studentRows] = await pool.query(`
      SELECT 
        s.student_id,
        s.name,
        s.enrollment_number,
        s.email,
        s.gender,
        s.date_of_birth,
        s.address,
        c.class_name,
        c.section,
        c.academic_year
      FROM STUDENT s
      JOIN CLASS c ON s.class_id = c.class_id
      WHERE s.student_id = ?
    `, [req.params.id]);
    
    if (studentRows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    const student = studentRows[0];
    
    // Get exam scores
    const [scoresRows] = await pool.query(`
      SELECT 
        es.score_id,
        es.marks_obtained,
        es.grade,
        es.remarks,
        e.exam_name,
        e.exam_type,
        e.exam_date,
        sb.subject_name,
        sb.subject_code,
        sb.max_marks,
        sb.passing_marks
      FROM EXAM_SCORE es
      JOIN EXAM e ON es.exam_id = e.exam_id
      JOIN SUBJECT sb ON es.subject_id = sb.subject_id
      WHERE es.student_id = ?
      ORDER BY e.exam_date DESC, sb.subject_name
    `, [req.params.id]);
    
    res.json({
      student,
      scores: scoresRows
    });
  } catch (error) {
    console.error('Error fetching student details:', error);
    res.status(500).json({ error: 'Failed to fetch student details' });
  }
});

// Get exam scores for a specific student
router.get('/student/:id/scores', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        es.score_id,
        es.marks_obtained,
        es.grade,
        es.remarks,
        e.exam_name,
        e.exam_type,
        e.exam_date,
        sb.subject_name,
        sb.subject_code,
        sb.max_marks,
        sb.passing_marks
      FROM EXAM_SCORE es
      JOIN EXAM e ON es.exam_id = e.exam_id
      JOIN SUBJECT sb ON es.subject_id = sb.subject_id
      WHERE es.student_id = ?
      ORDER BY e.exam_date DESC, sb.subject_name
    `, [req.params.id]);
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching exam scores:', error);
    res.status(500).json({ error: 'Failed to fetch exam scores' });
  }
});

// Get student by enrollment number (for quick lookup)
router.get('/student-by-enrollment/:enrollment', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.student_id,
        s.name,
        s.enrollment_number,
        s.email,
        s.gender,
        s.date_of_birth,
        s.address,
        c.class_name,
        c.section,
        c.academic_year
      FROM STUDENT s
      JOIN CLASS c ON s.class_id = c.class_id
      WHERE s.enrollment_number = ?
    `, [req.params.enrollment]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching student by enrollment:', error);
    res.status(500).json({ error: 'Failed to fetch student' });
  }
});

module.exports = router;
