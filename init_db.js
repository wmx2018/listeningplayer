const mysql = require('mysql2/promise');

async function initDatabase() {
  try {
    console.log('开始初始化数据库...');
    
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'wmx123',
      port: 3306
    });

    await pool.execute('CREATE DATABASE IF NOT EXISTS listening_player DEFAULT CHARACTER SET utf8mb4');
    console.log('✓ 数据库 listening_player 创建成功');

    const pool2 = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'wmx123',
      database: 'listening_player',
      port: 3306
    });

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('student', 'admin') DEFAULT 'student',
        name VARCHAR(100),
        grade_id VARCHAR(36),
        subject_version_map TEXT,
        settings TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ users 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS system_settings (
        id VARCHAR(36) PRIMARY KEY,
        default_read_times INT DEFAULT 3,
        default_interval_seconds INT DEFAULT 5,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ system_settings 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS grades (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        order_num INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY idx_grade_name (name)
      )
    `);
    console.log('✓ grades 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS subjects (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        grade_id VARCHAR(36) NOT NULL,
        order_num INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY idx_subject_name (name, grade_id)
      )
    `);
    console.log('✓ subjects 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS versions (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        grade_id VARCHAR(36) NOT NULL,
        subject_id VARCHAR(36) NOT NULL,
        order_num INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY idx_version_name (name, grade_id, subject_id)
      )
    `);
    console.log('✓ versions 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS units (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        grade_id VARCHAR(36) NOT NULL,
        subject_id VARCHAR(36) NOT NULL,
        version_id VARCHAR(36) NOT NULL,
        order_num INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY idx_unit_name (name, grade_id, subject_id, version_id)
      )
    `);
    console.log('✓ units 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS custom_directories (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description VARCHAR(500),
        grade_id VARCHAR(36) NOT NULL,
        subject_id VARCHAR(36) NOT NULL,
        version_id VARCHAR(36) NOT NULL,
        unit_id VARCHAR(36) NOT NULL,
        order_num INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ custom_directories 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS words (
        id VARCHAR(36) PRIMARY KEY,
        word VARCHAR(200) NOT NULL,
        phonetic VARCHAR(200),
        meaning VARCHAR(500),
        grade_id VARCHAR(36) NOT NULL,
        subject_id VARCHAR(36) NOT NULL,
        version_id VARCHAR(36) NOT NULL,
        unit_id VARCHAR(36) NOT NULL,
        directory_id VARCHAR(36),
        order_num INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ words 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS wrong_words (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        word_id VARCHAR(36) NOT NULL,
        wrong_count INT DEFAULT 1,
        last_wrong_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY idx_user_word (user_id, word_id)
      )
    `);
    console.log('✓ wrong_words 表创建成功');

    await pool2.execute(`
      CREATE TABLE IF NOT EXISTS dictation_records (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        unit_id VARCHAR(36),
        directory_id VARCHAR(36),
        mode ENUM('order', 'random', 'reverse') DEFAULT 'order',
        total_count INT DEFAULT 0,
        correct_count INT DEFAULT 0,
        wrong_count INT DEFAULT 0,
        duration INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ dictation_records 表创建成功');

    await pool2.execute(`
      INSERT IGNORE INTO system_settings (id, default_read_times, default_interval_seconds)
      VALUES ('system_default', 3, 5)
    `);
    console.log('✓ 默认系统设置已插入');

    await pool2.end();
    console.log('\n数据库初始化完成！');

  } catch (error) {
    console.error('数据库初始化失败:', error.message);
    process.exit(1);
  }
}

initDatabase();
