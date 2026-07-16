import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { LoginRequest } from '../types';

const router = express.Router();

router.post('/login', async (req: Request, res: Response) => {
  const { name, password } = req.body as LoginRequest;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM users WHERE name = ?', [name]);
    const users = rows as any[];
    
    if (users.length === 0) {
      res.json({ success: false, message: '用户名或密码错误' });
      return;
    }
    
    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (isPasswordValid) {
      const token = user.id;
      const { password: _, ...userWithoutPassword } = user;
      const userData: any = { ...userWithoutPassword };
      if (userData.subject_version_map) {
        try {
          userData.subject_version_map = JSON.parse(userData.subject_version_map);
        } catch {
          userData.subject_version_map = {};
        }
      }
      res.json({
        success: true,
        message: '登录成功',
        user: userData,
        token,
      });
    } else {
      res.json({ success: false, message: '用户名或密码错误' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/register', async (req: Request, res: Response) => {
  const { email, password, name } = req.body;
  
  if (!email || !password || !name) {
    res.json({ success: false, message: '请填写完整信息' });
    return;
  }
  
  try {
    const [emailRows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    const emailUsers = emailRows as any[];
    
    if (emailUsers.length > 0) {
      res.json({ success: false, message: '该邮箱已注册' });
      return;
    }
    
    const [nameRows] = await pool.execute('SELECT * FROM users WHERE name = ?', [name]);
    const nameUsers = nameRows as any[];
    
    if (nameUsers.length > 0) {
      res.json({ success: false, message: '该用户名已被使用' });
      return;
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await pool.execute(
      'INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, 'student', name]
    );
    
    res.json({ success: true, message: '注册成功' });
  } catch (error) {
    console.error('Register error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  res.json({ success: true, message: '登出成功' });
});

router.get('/me', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: '未登录' });
    return;
  }
  
  try {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [token]);
    const users = rows as any[];
    
    if (users.length === 0) {
      res.status(401).json({ success: false, message: '未登录' });
      return;
    }
    
    const user = users[0];
    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
