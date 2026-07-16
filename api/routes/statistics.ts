﻿import express, { Request, Response } from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const [gradeRows] = await pool.execute('SELECT COUNT(*) as count FROM grades');
    const [subjectRows] = await pool.execute('SELECT COUNT(*) as count FROM subjects');
    const [classRows] = await pool.execute('SELECT COUNT(*) as count FROM classes');
    const [unitRows] = await pool.execute('SELECT COUNT(*) as count FROM units');
    const [wordRows] = await pool.execute('SELECT COUNT(*) as count FROM words');
    
    const statistics = {
      total_grades: (gradeRows as any[])[0].count,
      total_subjects: (subjectRows as any[])[0].count,
      total_classes: (classRows as any[])[0].count,
      total_units: (unitRows as any[])[0].count,
      total_words: (wordRows as any[])[0].count,
    };
    
    res.json({ success: true, data: statistics });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

export default router;
