import codecs

content = """import express, { Request, Response } from 'express';
import pool from '../config/db.js';
import { WordCreateRequest, WordUpdateRequest } from '../types';

const router = express.Router();

router.get('/grades', async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM grades ORDER BY order_num');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get grades error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/grades', async (req: Request, res: Response) => {
  const { name } = req.body;
  
  if (!name?.trim()) {
    res.json({ success: false, message: '年级名称不能为空' });
    return;
  }
  
  try {
    const [countRows] = await pool.execute('SELECT COUNT(*) as count FROM grades');
    const count = (countRows as any[])[0].count;
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    await pool.execute(
      'INSERT INTO grades (id, name, order_num) VALUES (?, ?, ?)',
      [id, name.trim(), count + 1]
    );
    
    res.json({ success: true, message: '添加成功', data: { id, name: name.trim(), order_num: count + 1 } });
  } catch (error) {
    console.error('Create grade error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.put('/grades/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name } = req.body;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM grades WHERE id = ?', [id]);
    const grades = rows as any[];
    
    if (grades.length === 0) {
      res.json({ success: false, message: '年级不存在' });
      return;
    }
    
    if (name?.trim()) {
      await pool.execute('UPDATE grades SET name = ? WHERE id = ?', [name.trim(), id]);
    }
    
    const [updatedRows] = await pool.execute('SELECT * FROM grades WHERE id = ?', [id]);
    res.json({ success: true, message: '更新成功', data: (updatedRows as any[])[0] });
  } catch (error) {
    console.error('Update grade error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/grades/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const [gradeRows] = await pool.execute('SELECT * FROM grades WHERE id = ?', [id]);
    const grades = gradeRows as any[];
    
    if (grades.length === 0) {
      res.json({ success: false, message: '年级不存在' });
      return;
    }
    
    const [subjectRows] = await pool.execute('SELECT * FROM subjects WHERE grade_id = ?', [id]);
    if ((subjectRows as any[]).length > 0) {
      res.json({ success: false, message: '该年级下存在学科，无法删除' });
      return;
    }
    
    await pool.execute('DELETE FROM grades WHERE id = ?', [id]);
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Delete grade error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.get('/subjects/:gradeId', async (req: Request, res: Response) => {
  const { gradeId } = req.params;
  try {
    const [rows] = await pool.execute('SELECT * FROM subjects WHERE grade_id = ? ORDER BY order_num', [gradeId]);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get subjects error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/subjects', async (req: Request, res: Response) => {
  const { name, grade_id } = req.body;
  
  if (!name?.trim() || !grade_id) {
    res.json({ success: false, message: '学科名称和年级不能为空' });
    return;
  }
  
  try {
    const [countRows] = await pool.execute('SELECT COUNT(*) as count FROM subjects WHERE grade_id = ?', [grade_id]);
    const count = (countRows as any[])[0].count;
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    await pool.execute(
      'INSERT INTO subjects (id, name, grade_id, order_num) VALUES (?, ?, ?, ?)',
      [id, name.trim(), grade_id, count + 1]
    );
    
    res.json({ success: true, message: '添加成功', data: { id, name: name.trim(), grade_id, order_num: count + 1 } });
  } catch (error) {
    console.error('Create subject error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.put('/subjects/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name } = req.body;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM subjects WHERE id = ?', [id]);
    const subjects = rows as any[];
    
    if (subjects.length === 0) {
      res.json({ success: false, message: '学科不存在' });
      return;
    }
    
    if (name?.trim()) {
      await pool.execute('UPDATE subjects SET name = ? WHERE id = ?', [name.trim(), id]);
    }
    
    const [updatedRows] = await pool.execute('SELECT * FROM subjects WHERE id = ?', [id]);
    res.json({ success: true, message: '更新成功', data: (updatedRows as any[])[0] });
  } catch (error) {
    console.error('Update subject error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/subjects/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM subjects WHERE id = ?', [id]);
    const subjects = rows as any[];
    
    if (subjects.length === 0) {
      res.json({ success: false, message: '学科不存在' });
      return;
    }
    
    const [versionRows] = await pool.execute('SELECT * FROM versions WHERE subject_id = ?', [id]);
    if ((versionRows as any[]).length > 0) {
      res.json({ success: false, message: '该学科下存在版本，无法删除' });
      return;
    }
    
    await pool.execute('DELETE FROM subjects WHERE id = ?', [id]);
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Delete subject error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.get('/versions/:gradeId/:subjectId', async (req: Request, res: Response) => {
  const { gradeId, subjectId } = req.params;
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM versions WHERE grade_id = ? AND subject_id = ? ORDER BY order_num',
      [gradeId, subjectId]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get versions error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/versions', async (req: Request, res: Response) => {
  const { name, grade_id, subject_id } = req.body;
  
  if (!name?.trim() || !grade_id || !subject_id) {
    res.json({ success: false, message: '版本名称、年级和学科不能为空' });
    return;
  }
  
  try {
    const [countRows] = await pool.execute(
      'SELECT COUNT(*) as count FROM versions WHERE grade_id = ? AND subject_id = ?',
      [grade_id, subject_id]
    );
    const count = (countRows as any[])[0].count;
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    await pool.execute(
      'INSERT INTO versions (id, name, grade_id, subject_id, order_num) VALUES (?, ?, ?, ?, ?)',
      [id, name.trim(), grade_id, subject_id, count + 1]
    );
    
    res.json({ success: true, message: '添加成功', data: { id, name: name.trim(), grade_id, subject_id, order_num: count + 1 } });
  } catch (error) {
    console.error('Create version error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.put('/versions/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name } = req.body;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM versions WHERE id = ?', [id]);
    const versions = rows as any[];
    
    if (versions.length === 0) {
      res.json({ success: false, message: '版本不存在' });
      return;
    }
    
    if (name?.trim()) {
      await pool.execute('UPDATE versions SET name = ? WHERE id = ?', [name.trim(), id]);
    }
    
    const [updatedRows] = await pool.execute('SELECT * FROM versions WHERE id = ?', [id]);
    res.json({ success: true, message: '更新成功', data: (updatedRows as any[])[0] });
  } catch (error) {
    console.error('Update version error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/versions/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM versions WHERE id = ?', [id]);
    const versions = rows as any[];
    
    if (versions.length === 0) {
      res.json({ success: false, message: '版本不存在' });
      return;
    }
    
    const [unitRows] = await pool.execute('SELECT * FROM units WHERE version_id = ?', [id]);
    if ((unitRows as any[]).length > 0) {
      res.json({ success: false, message: '该版本下存在单元，无法删除' });
      return;
    }
    
    await pool.execute('DELETE FROM versions WHERE id = ?', [id]);
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Delete version error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.get('/units/:gradeId/:subjectId/:versionId', async (req: Request, res: Response) => {
  const { gradeId, subjectId, versionId } = req.params;
  try {
    const [unitRows] = await pool.execute(
      'SELECT * FROM units WHERE grade_id = ? AND subject_id = ? AND version_id = ? ORDER BY order_num',
      [gradeId, subjectId, versionId]
    );
    
    const units = unitRows as any[];
    const resultWithCount = await Promise.all(
      units.map(async (unit: any) => {
        const [wordCountRows] = await pool.execute('SELECT COUNT(*) as count FROM words WHERE unit_id = ?', [unit.id]);
        return { ...unit, word_count: (wordCountRows as any[])[0].count };
      })
    );
    
    res.json({ success: true, data: resultWithCount });
  } catch (error) {
    console.error('Get units error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/units', async (req: Request, res: Response) => {
  const { name, grade_id, subject_id, version_id } = req.body;
  
  if (!name?.trim() || !grade_id || !subject_id || !version_id) {
    res.json({ success: false, message: '单元名称、年级、学科和版本不能为空' });
    return;
  }
  
  try {
    const [countRows] = await pool.execute(
      'SELECT COUNT(*) as count FROM units WHERE grade_id = ? AND subject_id = ? AND version_id = ?',
      [grade_id, subject_id, version_id]
    );
    const count = (countRows as any[])[0].count;
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    await pool.execute(
      'INSERT INTO units (id, name, grade_id, subject_id, version_id, order_num) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name.trim(), grade_id, subject_id, version_id, count + 1]
    );
    
    res.json({ success: true, message: '添加成功', data: { id, name: name.trim(), grade_id, subject_id, version_id, order_num: count + 1 } });
  } catch (error) {
    console.error('Create unit error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.put('/units/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name } = req.body;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM units WHERE id = ?', [id]);
    const units = rows as any[];
    
    if (units.length === 0) {
      res.json({ success: false, message: '单元不存在' });
      return;
    }
    
    if (name?.trim()) {
      await pool.execute('UPDATE units SET name = ? WHERE id = ?', [name.trim(), id]);
    }
    
    const [updatedRows] = await pool.execute('SELECT * FROM units WHERE id = ?', [id]);
    res.json({ success: true, message: '更新成功', data: (updatedRows as any[])[0] });
  } catch (error) {
    console.error('Update unit error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/units/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM units WHERE id = ?', [id]);
    const units = rows as any[];
    
    if (units.length === 0) {
      res.json({ success: false, message: '单元不存在' });
      return;
    }
    
    const [dirRows] = await pool.execute('SELECT * FROM custom_directories WHERE unit_id = ?', [id]);
    if ((dirRows as any[]).length > 0) {
      res.json({ success: false, message: '该单元下存在自定义目录，无法删除' });
      return;
    }
    
    const [wordRows] = await pool.execute('SELECT * FROM words WHERE unit_id = ?', [id]);
    if ((wordRows as any[]).length > 0) {
      res.json({ success: false, message: '该单元下存在词语，无法删除' });
      return;
    }
    
    await pool.execute('DELETE FROM units WHERE id = ?', [id]);
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Delete unit error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.get('/custom-directories/:unitId', async (req: Request, res: Response) => {
  const { unitId } = req.params;
  try {
    const [rows] = await pool.execute('SELECT * FROM custom_directories WHERE unit_id = ? ORDER BY order_num', [unitId]);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get directories error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/custom-directories', async (req: Request, res: Response) => {
  const { name, description, unit_id, grade_id, subject_id, version_id } = req.body;
  
  if (!name?.trim() || !unit_id || !grade_id || !subject_id || !version_id) {
    res.json({ success: false, message: '自定义目录名称和关联信息不能为空' });
    return;
  }
  
  try {
    const [countRows] = await pool.execute('SELECT COUNT(*) as count FROM custom_directories WHERE unit_id = ?', [unit_id]);
    const count = (countRows as any[])[0].count;
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    await pool.execute(
      'INSERT INTO custom_directories (id, name, description, unit_id, grade_id, subject_id, version_id, order_num) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, name.trim(), description?.trim() || null, unit_id, grade_id, subject_id, version_id, count + 1]
    );
    
    res.json({ success: true, message: '添加成功', data: { id, name: name.trim(), description: description?.trim() || null, unit_id, grade_id, subject_id, version_id, order_num: count + 1 } });
  } catch (error) {
    console.error('Create directory error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.put('/custom-directories/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description } = req.body;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM custom_directories WHERE id = ?', [id]);
    const dirs = rows as any[];
    
    if (dirs.length === 0) {
      res.json({ success: false, message: '目录不存在' });
      return;
    }
    
    await pool.execute(
      'UPDATE custom_directories SET name = COALESCE(?, name), description = COALESCE(?, description) WHERE id = ?',
      [name?.trim() || null, description?.trim() || null, id]
    );
    
    const [updatedRows] = await pool.execute('SELECT * FROM custom_directories WHERE id = ?', [id]);
    res.json({ success: true, message: '更新成功', data: (updatedRows as any[])[0] });
  } catch (error) {
    console.error('Update directory error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/custom-directories/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM custom_directories WHERE id = ?', [id]);
    const dirs = rows as any[];
    
    if (dirs.length === 0) {
      res.json({ success: false, message: '目录不存在' });
      return;
    }
    
    const [wordRows] = await pool.execute('SELECT * FROM words WHERE directory_id = ?', [id]);
    if ((wordRows as any[]).length > 0) {
      res.json({ success: false, message: '该目录下存在词语，无法删除' });
      return;
    }
    
    await pool.execute('DELETE FROM custom_directories WHERE id = ?', [id]);
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Delete directory error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.get('/words/:unitId', async (req: Request, res: Response) => {
  const { unitId } = req.params;
  const { directoryId } = req.query;
  
  try {
    let query = 'SELECT * FROM words WHERE unit_id = ?';
    let params: any[] = [unitId];
    
    if (directoryId) {
      query += ' AND directory_id = ?';
      params.push(directoryId);
    }
    
    query += ' ORDER BY order_num';
    const [rows] = await pool.execute(query, params);
    
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get words error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/words', async (req: Request, res: Response) => {
  const { word, phonetic, meaning, unit_id, custom_directory_id, grade_id, subject_id, version_id } = req.body as WordCreateRequest;
  
  try {
    const [existingRows] = await pool.execute('SELECT * FROM words WHERE unit_id = ? AND word = ?', [unit_id, word]);
    if ((existingRows as any[]).length > 0) {
      res.json({ success: false, message: '该词语已存在' });
      return;
    }
    
    const [countRows] = await pool.execute('SELECT COUNT(*) as count FROM words WHERE unit_id = ?', [unit_id]);
    const count = (countRows as any[])[0].count;
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    await pool.execute(
      'INSERT INTO words (id, word, phonetic, meaning, unit_id, directory_id, grade_id, subject_id, version_id, order_num) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, word, phonetic || null, meaning || null, unit_id, custom_directory_id || null, grade_id, subject_id, version_id, count + 1]
    );
    
    res.json({ success: true, message: '添加成功', data: { id, word, phonetic: phonetic || '', meaning: meaning || '', unit_id, directory_id: custom_directory_id || '', grade_id, subject_id, version_id, order_num: count + 1 } });
  } catch (error) {
    console.error('Create word error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.put('/words/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { word, phonetic, meaning } = req.body as WordUpdateRequest;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM words WHERE id = ?', [id]);
    const words = rows as any[];
    
    if (words.length === 0) {
      res.json({ success: false, message: '词语不存在' });
      return;
    }
    
    if (word) {
      const [existingRows] = await pool.execute('SELECT * FROM words WHERE id != ? AND unit_id = ? AND word = ?', [id, words[0].unit_id, word]);
      if ((existingRows as any[]).length > 0) {
        res.json({ success: false, message: '该词语已存在' });
        return;
      }
    }
    
    await pool.execute(
      'UPDATE words SET word = COALESCE(?, word), phonetic = COALESCE(?, phonetic), meaning = COALESCE(?, meaning) WHERE id = ?',
      [word || null, phonetic || null, meaning || null, id]
    );
    
    const [updatedRows] = await pool.execute('SELECT * FROM words WHERE id = ?', [id]);
    res.json({ success: true, message: '更新成功', data: (updatedRows as any[])[0] });
  } catch (error) {
    console.error('Update word error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.delete('/words/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const [rows] = await pool.execute('SELECT * FROM words WHERE id = ?', [id]);
    const words = rows as any[];
    
    if (words.length === 0) {
      res.json({ success: false, message: '词语不存在' });
      return;
    }
    
    await pool.execute('DELETE FROM words WHERE id = ?', [id]);
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Delete word error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/words/batch', async (req: Request, res: Response) => {
  const { items } = req.body;
  if (!Array.isArray(items)) {
    res.json({ success: false, message: '无效数据格式' });
    return;
  }
  
  let successCount = 0;
  let failCount = 0;
  const errors: string[] = [];
  
  try {
    for (const item of items) {
      const [existingRows] = await pool.execute('SELECT * FROM words WHERE unit_id = ? AND word = ?', [item.unit_id, item.word]);
      if ((existingRows as any[]).length > 0) {
        failCount++;
        errors.push(item.word + ' 已存在');
        continue;
      }
      
      const [countRows] = await pool.execute('SELECT COUNT(*) as count FROM words WHERE unit_id = ?', [item.unit_id]);
      const count = (countRows as any[])[0].count;
      const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      
      await pool.execute(
        'INSERT INTO words (id, word, phonetic, meaning, unit_id, directory_id, grade_id, subject_id, version_id, order_num) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [id, item.word, item.phonetic || null, item.meaning || null, item.unit_id, item.custom_directory_id || null, item.grade_id, item.subject_id, item.version_id, count + 1]
      );
      
      successCount++;
    }
    
    res.json({
      success: true,
      message: '导入完成，成功 ' + successCount + ' 条，失败 ' + failCount + ' 条',
      data: { successCount, failCount, errors },
    });
  } catch (error) {
    console.error('Batch create words error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

router.post('/words/batch-delete', async (req: Request, res: Response) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) {
    res.json({ success: false, message: '无效数据格式' });
    return;
  }
  
  try {
    let deletedCount = 0;
    for (const id of ids) {
      const [rows] = await pool.execute('SELECT * FROM words WHERE id = ?', [id]);
      if ((rows as any[]).length > 0) {
        await pool.execute('DELETE FROM words WHERE id = ?', [id]);
        deletedCount++;
      }
    }
    
    res.json({ success: true, message: '成功删除 ' + deletedCount + ' 条' });
  } catch (error) {
    console.error('Batch delete words error:', error);
    res.json({ success: false, message: '服务器错误' });
  }
});

export default router;"""

with codecs.open(r'd:\听力宝\ListeningPlayer\api\routes\materials.ts', 'w', 'utf-8') as f:
    f.write(content)

print('materials.ts created successfully')
