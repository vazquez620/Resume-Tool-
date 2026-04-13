const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/history
router.get('/', authMiddleware, (req, res) => {
  try {
    const rows = db
      .prepare(
        `SELECT id, job_description_snippet, score, verdict, created_at
         FROM analyses
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 50`
      )
      .all(req.userId);

    return res.json({ analyses: rows });
  } catch (err) {
    console.error('History error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/history/:id  — load full result for one analysis
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const row = db
      .prepare(
        `SELECT id, job_description_snippet, score, verdict, full_result_json, created_at
         FROM analyses
         WHERE id = ? AND user_id = ?`
      )
      .get(req.params.id, req.userId);

    if (!row) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    return res.json({
      ...row,
      full_result: JSON.parse(row.full_result_json),
    });
  } catch (err) {
    console.error('History detail error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
