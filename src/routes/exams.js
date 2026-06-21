const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// Get all exams
router.get('/exams', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        e.exam_id,
        e.exam_name,
        e.exam_type,
        e.exam_date,
        c.class_name,
        c.section
      FROM EXAM e
      JOIN CLASS c ON e.class_id = c.class_id
      ORDER BY e.exam_date DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching exams:', error);
    res.status(500).json({ error: 'Failed to fetch exams' });
  }
});

// Get exam details with all scores
router.get('/exam/:id', async (req, res) => {
  try {
    const [examRows] = await pool.query(`
      SELECT 
        e.exam_id,
        e.exam_name,
        e.exam_type,
        e.exam_date,
        c.class_name,
        c.section
      FROM EXAM e
      JOIN CLASS c ON e.class_id = c.class_id
      WHERE e.exam_id = ?
    `, [req.params.id]);
    
    if (examRows.length === 0) {
      return res.status(404).json({ error: 'Exam not found' });
    }
    
    const [scoresRows] = await pool.query(`
      SELECT 
        es.score_id,
        es.marks_obtained,
        es.grade,
        es.remarks,
        s.name,
        s.enrollment_number,
        sb.subject_name,
        sb.max_marks
      FROM EXAM_SCORE es
      JOIN STUDENT s ON es.student_id = s.student_id
      JOIN SUBJECT sb ON es.subject_id = sb.subject_id
      WHERE es.exam_id = ?
      ORDER BY s.name, sb.subject_name
    `, [req.params.id]);
    
    res.json({
      exam: examRows[0],
      scores: scoresRows
    });
  } catch (error) {
    console.error('Error fetching exam details:', error);
    res.status(500).json({ error: 'Failed to fetch exam details' });
  }
});

module.exports = router;
