import pool from './db';
import { users, grades, subjects, versions, units, words, customDirectories } from '../data/store';
import bcrypt from 'bcryptjs';

async function migrateData() {
  try {
    const connection = await pool.getConnection();
    await connection.execute('START TRANSACTION');
    
    for (const grade of grades) {
      await connection.execute(
        'INSERT IGNORE INTO grades (id, name, order_num, created_at) VALUES (?, ?, ?, ?)',
        [grade.id, grade.name, grade.order_num, grade.created_at]
      );
    }
    
    for (const subject of subjects) {
      await connection.execute(
        'INSERT IGNORE INTO subjects (id, name, grade_id, order_num, created_at) VALUES (?, ?, ?, ?, ?)',
        [subject.id, subject.name, subject.grade_id, subject.order_num, subject.created_at]
      );
    }
    
    for (const version of versions) {
      await connection.execute(
        'INSERT IGNORE INTO versions (id, name, grade_id, subject_id, order_num, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [version.id, version.name, version.grade_id, version.subject_id, version.order_num, version.created_at]
      );
    }
    
    for (const unit of units) {
      await connection.execute(
        'INSERT IGNORE INTO units (id, name, grade_id, subject_id, version_id, order_num, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [unit.id, unit.name, unit.grade_id, unit.subject_id, unit.version_id, unit.order_num, unit.created_at]
      );
    }
    
    for (const directory of customDirectories) {
      await connection.execute(
        'INSERT IGNORE INTO custom_directories (id, name, grade_id, subject_id, version_id, unit_id, order_num, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [directory.id, directory.name, directory.grade_id, directory.subject_id, directory.version_id, directory.unit_id, directory.order_num, directory.created_at]
      );
    }
    
    for (const word of words) {
      await connection.execute(
        'INSERT IGNORE INTO words (id, word, phonetic, meaning, grade_id, subject_id, version_id, unit_id, directory_id, order_num, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [word.id, word.word, word.phonetic, word.meaning, word.grade_id, word.subject_id, word.version_id, word.unit_id, word.directory_id || null, word.order_num, word.created_at]
      );
    }
    
    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      await connection.execute(
        'INSERT IGNORE INTO users (id, email, password, role, name, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [user.id, user.email, hashedPassword, user.role, user.name, user.created_at]
      );
    }
    
    await connection.execute('COMMIT');
    console.log('Data migration completed successfully');
    connection.release();
  } catch (error) {
    console.error('Data migration failed:', error);
    await pool.execute('ROLLBACK');
    process.exit(1);
  }
}

migrateData();
