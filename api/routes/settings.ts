﻿﻿﻿import express, { Request, Response } from 'express';
import pool from '../config/db.js';
import { SettingsUpdateRequest, UserSettingsUpdateRequest } from '../types';

const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM system_settings LIMIT 1');
    res.json({ success: true, data: (rows as any[])[0] || {} });
  } catch (error) {
    console.error('Get settings error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.put('/', async (req: Request, res: Response) => {
  const { default_read_times, default_interval_seconds } = req.body as SettingsUpdateRequest;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM system_settings LIMIT 1');
    const settings = rows as any[];
    
    if (settings.length === 0) {
      await pool.execute(
        'INSERT INTO system_settings (default_read_times, default_interval_seconds) VALUES (?, ?)',
        [default_read_times || 3, default_interval_seconds || 5]
      );
    } else {
      await pool.execute(
        'UPDATE system_settings SET default_read_times = COALESCE(?, default_read_times), default_interval_seconds = COALESCE(?, default_interval_seconds) WHERE id = ?',
        [default_read_times || null, default_interval_seconds || null, settings[0].id]
      );
    }
    
    const [updatedRows] = await pool.execute('SELECT * FROM system_settings LIMIT 1');
    res.json({ success: true, message: '配置更新成功', data: (updatedRows as any[])[0] });
  } catch (error) {
    console.error('Update settings error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.get('/user', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: '未登录' });
    return;
  }
  
  try {
    const [userRows] = await pool.execute('SELECT * FROM users WHERE id = ?', [token]);
    const users = userRows as any[];
    
    if (users.length === 0) {
      res.status(401).json({ success: false, message: '未登录' });
      return;
    }
    
    const user = users[0];
    const settings = user.settings ? JSON.parse(user.settings) : {};
    res.json({ success: true, data: { ...settings, grade_id: user.grade_id, subject_version_map: user.subject_version_map ? JSON.parse(user.subject_version_map) : {} } });
  } catch (error) {
    console.error('Get user settings error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.put('/user', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: '未登录' });
    return;
  }
  
  const { grade_id, subject_version_map, interval_seconds } = req.body as UserSettingsUpdateRequest;
  
  try {
    const [userRows] = await pool.execute('SELECT * FROM users WHERE id = ?', [token]);
    const users = userRows as any[];
    
    if (users.length === 0) {
      res.status(401).json({ success: false, message: '未登录' });
      return;
    }
    
    const existingSettings = users[0].settings ? JSON.parse(users[0].settings) : {};
    const newSettings = { ...existingSettings, interval_seconds: interval_seconds || 5 };
    
    await pool.execute(
      'UPDATE users SET grade_id = COALESCE(?, grade_id), subject_version_map = COALESCE(?, subject_version_map), settings = ? WHERE id = ?',
      [grade_id || null, subject_version_map ? JSON.stringify(subject_version_map) : null, JSON.stringify(newSettings), token]
    );
    
    const [updatedRows] = await pool.execute('SELECT * FROM users WHERE id = ?', [token]);
    const updatedUser = (updatedRows as any[])[0];
    const updatedSettings = updatedUser.settings ? JSON.parse(updatedUser.settings) : {};
    
    res.json({ 
      success: true, 
      message: '用户配置更新成功', 
      data: { ...updatedSettings, grade_id: updatedUser.grade_id, subject_version_map: updatedUser.subject_version_map ? JSON.parse(updatedUser.subject_version_map) : {} } 
    });
  } catch (error) {
    console.error('Update user settings error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

export default router;
