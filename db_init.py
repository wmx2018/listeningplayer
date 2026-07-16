import mysql.connector

try:
    print('连接数据库...')
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='wmx123',
        port=3306
    )
    
    cursor = conn.cursor()
    cursor.execute('DROP DATABASE IF EXISTS listening_player')
    cursor.execute('CREATE DATABASE IF NOT EXISTS listening_player DEFAULT CHARACTER SET utf8mb4')
    print('数据库创建成功')
    
    cursor.execute('USE listening_player')
    
    tables = [
        '''CREATE TABLE IF NOT EXISTS users (
            id INT PRIMARY KEY AUTO_INCREMENT,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role ENUM("student", "admin") DEFAULT "student",
            name VARCHAR(100),
            grade_id INT,
            subject_version_map TEXT,
            settings TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )''',
        '''CREATE TABLE IF NOT EXISTS system_settings (
            id INT PRIMARY KEY AUTO_INCREMENT,
            default_read_times INT DEFAULT 3,
            default_interval_seconds INT DEFAULT 5,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )''',
        '''CREATE TABLE IF NOT EXISTS grades (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) NOT NULL,
            order_num INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY idx_grade_name (name)
        )''',
        '''CREATE TABLE IF NOT EXISTS subjects (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) NOT NULL,
            order_num INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY idx_subject_name (name)
        )''',
        '''CREATE TABLE IF NOT EXISTS versions (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) NOT NULL,
            order_num INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY idx_version_name (name)
        )''',
        '''CREATE TABLE IF NOT EXISTS units (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) NOT NULL,
            order_num INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )''',
        '''CREATE TABLE IF NOT EXISTS custom_directories (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) NOT NULL,
            description VARCHAR(500),
            unit_id INT NOT NULL,
            order_num INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE CASCADE
        )''',
        '''CREATE TABLE IF NOT EXISTS words (
            id INT PRIMARY KEY AUTO_INCREMENT,
            word VARCHAR(200) NOT NULL,
            phonetic VARCHAR(200),
            meaning VARCHAR(500),
            grade_id INT NOT NULL,
            subject_id INT NOT NULL,
            version_id INT,
            unit_id INT NOT NULL,
            directory_id INT,
            order_num INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (grade_id) REFERENCES grades(id) ON DELETE CASCADE,
            FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
            FOREIGN KEY (version_id) REFERENCES versions(id) ON DELETE SET NULL,
            FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE CASCADE,
            FOREIGN KEY (directory_id) REFERENCES custom_directories(id) ON DELETE SET NULL
        )''',
        '''CREATE TABLE IF NOT EXISTS wrong_words (
            id INT PRIMARY KEY AUTO_INCREMENT,
            user_id INT NOT NULL,
            word_id INT NOT NULL,
            wrong_count INT DEFAULT 1,
            last_wrong_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE,
            UNIQUE KEY idx_user_word (user_id, word_id)
        )''',
        '''CREATE TABLE IF NOT EXISTS dictation_records (
            id INT PRIMARY KEY AUTO_INCREMENT,
            user_id INT NOT NULL,
            unit_id INT,
            directory_id INT,
            mode ENUM("order", "random", "reverse") DEFAULT "order",
            total_count INT DEFAULT 0,
            correct_count INT DEFAULT 0,
            wrong_count INT DEFAULT 0,
            duration INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE CASCADE,
            FOREIGN KEY (directory_id) REFERENCES custom_directories(id) ON DELETE CASCADE
        )'''
    ]
    
    for sql in tables:
        cursor.execute(sql)
        print('表创建成功:', sql.split()[5])
    
    cursor.execute('INSERT INTO system_settings (default_read_times, default_interval_seconds) VALUES (3, 5)')
    cursor.execute('INSERT INTO users (email, password, role, name) VALUES ("admin@listeningplayer.com", "$2b$10$CFWpsc5J1irVwSJIZwDrvekiJ0/608J.7N.QU9yTJzvqZs8RoXR1G", "admin", "管理员")')
    cursor.execute('INSERT INTO users (email, password, role, name) VALUES ("student@listeningplayer.com", "$2b$10$CFWpsc5J1irVwSJIZwDrvekiJ0/608J.7N.QU9yTJzvqZs8RoXR1G", "student", "学生")')
    print('默认数据已插入')
    
    conn.commit()
    cursor.close()
    conn.close()
    print('数据库初始化完成!')
    
except Exception as e:
    print('初始化失败:', str(e))