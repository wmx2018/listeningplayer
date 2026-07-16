﻿import express, { Request, Response } from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: '未登录' });
    return;
  }
  
  try {
    const [rows] = await pool.execute('SELECT * FROM wrong_words WHERE user_id = ?', [token]);
    const wrongWordRows = rows as any[];
    
    const result = await Promise.all(
      wrongWordRows.map(async (ww: any) => {
        const [wordRows] = await pool.execute('SELECT * FROM words WHERE id = ?', [ww.word_id]);
        const [unitRows] = await pool.execute('SELECT * FROM units WHERE id = ?', [ww.unit_id]);
        const [gradeRows] = await pool.execute('SELECT * FROM grades WHERE id = ?', [(wordRows as any[])[0]?.grade_id]);
        
        return {
          ...ww,
          word: (wordRows as any[])[0] || { id: ww.word_id, word: '', phonetic: '', meaning: '', unit_id: ww.unit_id, grade_id: '', subject_id: '', version_id: '', order_num: 0, created_at: new Date() },
          grade_name: (gradeRows as any[])[0]?.name || '',
          unit_name: (unitRows as any[])[0]?.name || '',
        };
      })
    );
    
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Get wrong words error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: '未登录' });
    return;
  }
  
  const { word_id, unit_id } = req.body;
  
  try {
    const [existingRows] = await pool.execute('SELECT * FROM wrong_words WHERE user_id = ? AND word_id = ?', [token, word_id]);
    if ((existingRows as any[]).length > 0) {
      res.json({ success: false, message: '该词语已在错题集中' });
      return;
    }
    
    const [result] = await pool.execute(
      'INSERT INTO wrong_words (user_id, word_id, unit_id) VALUES (?, ?, ?)',
      [token, word_id, unit_id]
    );
    
    const insertId = (result as any).insertId;
    res.json({ success: true, message: '添加成功', data: { id: insertId, user_id: token, word_id, unit_id } });
  } catch (error) {
    console.error('Add wrong word error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: '未登录' });
    return;
  }
  
  try {
    const [rows] = await pool.execute('SELECT * FROM wrong_words WHERE id = ? AND user_id = ?', [id, token]);
    if ((rows as any[]).length === 0) {
      res.json({ success: false, message: '错题不存在' });
      return;
    }
    
    await pool.execute('DELETE FROM wrong_words WHERE id = ?', [id]);
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Delete wrong word error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/word/:wordId', async (req: Request, res: Response) => {
  const { wordId } = req.params;
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: '未登录' });
    return;
  }
  
  try {
    const [rows] = await pool.execute('SELECT * FROM wrong_words WHERE word_id = ? AND user_id = ?', [wordId, token]);
    if ((rows as any[]).length === 0) {
      res.json({ success: false, message: '错题不存在' });
      return;
    }
    
    await pool.execute('DELETE FROM wrong_words WHERE word_id = ? AND user_id = ?', [wordId, token]);
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Delete wrong word by wordId error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: '未登录' });
    return;
  }
  
  try {
    await pool.execute('DELETE FROM wrong_words WHERE user_id = ?', [token]);
    res.json({ success: true, message: '成功清空错题' });
  } catch (error) {
    console.error('Clear wrong words error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

export default router;
