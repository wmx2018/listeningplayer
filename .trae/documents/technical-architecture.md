## 1. Architecture Design
```mermaid
flowchart TB
    subgraph Frontend
        A[React + TypeScript] --> B[React Router]
        A --> C[Tailwind CSS]
        A --> D[Zustand State]
        A --> E[Lucide Icons]
        A --> F[Web Speech API]
    end
    
    subgraph Backend
        G[Express.js + TypeScript] --> H[REST API]
        G --> I[Supabase Client]
    end
    
    subgraph Data
        J[Supabase PostgreSQL] --> K[Users Table]
        J --> L[Grades Table]
        J --> M[Subjects Table]
        J --> N[Versions Table]
        J --> O[Units Table]
        J --> P[Words Table]
        J --> Q[WrongWords Table]
        J --> R[Settings Table]
    end
    
    B --> H
    D --> H
    H --> I
    I --> J
```

## 2. Technology Description
- **Frontend**: React@18 + TypeScript + TailwindCSS@3 + Vite
- **Initialization Tool**: vite-init
- **Backend**: Express@4 + TypeScript + Supabase Client
- **Database**: Supabase (PostgreSQL)
- **State Management**: Zustand
- **Icons**: Lucide React
- **Speech**: Web Speech API (SpeechSynthesis)

## 3. Route Definitions

### 3.1 后台管理端路由
| Route | Purpose |
|-------|---------|
| /admin/login | 管理员登录页 |
| /admin | 后台首页数据统计 |
| /admin/materials | 听写资料管理 |
| /admin/settings | 系统参数配置 |

### 3.2 学生用户端路由
| Route | Purpose |
|-------|---------|
| /login | 学生登录页 |
| /setup | 首次登录配置页 |
| / | 教材单元目录页 |
| /unit/:id | 听写内容展示页 |
| /wrong-words | 错题集页面 |
| /profile | 个人设置页 |

## 4. API Definitions

### 4.1 Auth APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/logout | 用户登出 |
| GET | /api/auth/me | 获取当前用户信息 |

### 4.2 Material APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/grades | 获取所有年级列表 |
| GET | /api/subjects/:gradeId | 获取指定年级学科列表 |
| GET | /api/versions/:gradeId/:subjectId | 获取指定年级学科版本列表 |
| GET | /api/units/:gradeId/:subjectId/:versionId | 获取单元列表 |
| GET | /api/words/:unitId | 获取单元听写内容 |
| POST | /api/words | 新建听写内容 |
| PUT | /api/words/:id | 编辑听写内容 |
| DELETE | /api/words/:id | 删除听写内容 |
| POST | /api/words/batch | 批量导入（Excel） |
| DELETE | /api/words/batch | 批量删除 |

### 4.3 Wrong Words APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/wrong-words | 获取个人错题集 |
| POST | /api/wrong-words | 添加错题 |
| DELETE | /api/wrong-words/:id | 删除单条错题 |
| DELETE | /api/wrong-words | 清空错题集 |

### 4.4 Settings APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/settings | 获取全局配置 |
| PUT | /api/settings | 更新全局配置 |
| GET | /api/user-settings | 获取用户配置 |
| PUT | /api/user-settings | 更新用户配置 |

### 4.5 Statistics APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/statistics | 获取资料统计数据 |

## 5. Server Architecture Diagram
```mermaid
flowchart TD
    A[Client] --> B[Express Router]
    B --> C[Auth Controller]
    B --> D[Material Controller]
    B --> E[WrongWords Controller]
    B --> F[Settings Controller]
    B --> G[Statistics Controller]
    
    C --> H[Auth Service]
    D --> I[Material Service]
    E --> J[WrongWords Service]
    F --> K[Settings Service]
    G --> L[Statistics Service]
    
    H --> M[Supabase Client]
    I --> M
    J --> M
    K --> M
    L --> M
    
    M --> N[(Supabase DB)]
```

## 6. Data Model

### 6.1 Data Model Definition
```mermaid
erDiagram
    USERS ||--o{ WRONG_WORDS : "has"
    GRADES ||--o{ SUBJECTS : "contains"
    SUBJECTS ||--o{ VERSIONS : "has"
    VERSIONS ||--o{ UNITS : "includes"
    UNITS ||--o{ WORDS : "has"
    WORDS ||--o{ WRONG_WORDS : "referenced by"
    
    USERS {
        uuid id PK "用户ID"
        varchar email "邮箱"
        varchar password "密码"
        varchar role "角色: student/admin"
        varchar nickname "昵称"
        timestamp created_at "创建时间"
        timestamp updated_at "更新时间"
    }
    
    GRADES {
        uuid id PK "年级ID"
        varchar name "年级名称"
        int order_num "排序"
        timestamp created_at "创建时间"
    }
    
    SUBJECTS {
        uuid id PK "学科ID"
        varchar name "学科名称"
        uuid grade_id FK "年级ID"
        int order_num "排序"
        timestamp created_at "创建时间"
    }
    
    VERSIONS {
        uuid id PK "版本ID"
        varchar name "版本名称"
        uuid grade_id FK "年级ID"
        uuid subject_id FK "学科ID"
        int order_num "排序"
        timestamp created_at "创建时间"
    }
    
    UNITS {
        uuid id PK "单元ID"
        varchar name "单元名称"
        uuid grade_id FK "年级ID"
        uuid subject_id FK "学科ID"
        uuid version_id FK "版本ID"
        int order_num "排序"
        timestamp created_at "创建时间"
    }
    
    WORDS {
        uuid id PK "词语ID"
        varchar word "词语/单词"
        varchar phonetic "音标"
        varchar meaning "释义"
        uuid unit_id FK "单元ID"
        uuid grade_id FK "年级ID"
        uuid subject_id FK "学科ID"
        uuid version_id FK "版本ID"
        int order_num "排序"
        timestamp created_at "创建时间"
    }
    
    WRONG_WORDS {
        uuid id PK "错题ID"
        uuid user_id FK "用户ID"
        uuid word_id FK "词语ID"
        uuid unit_id FK "单元ID"
        timestamp added_at "添加时间"
    }
    
    SETTINGS {
        uuid id PK "配置ID"
        int default_read_times "默认朗读次数"
        int default_interval_seconds "默认间隔秒数"
        timestamp updated_at "更新时间"
    }
    
    USER_SETTINGS {
        uuid id PK "用户配置ID"
        uuid user_id FK "用户ID"
        uuid grade_id FK "年级ID"
        uuid subject_id FK "学科ID"
        uuid version_id FK "版本ID"
        int interval_seconds "间隔秒数"
        timestamp updated_at "更新时间"
    }
```

### 6.2 Data Definition Language

```sql
-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'student',
    nickname VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Grades Table
CREATE TABLE grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    order_num INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Subjects Table
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    grade_id UUID NOT NULL REFERENCES grades(id),
    order_num INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Versions Table
CREATE TABLE versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    grade_id UUID NOT NULL REFERENCES grades(id),
    subject_id UUID NOT NULL REFERENCES subjects(id),
    order_num INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Units Table
CREATE TABLE units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    grade_id UUID NOT NULL REFERENCES grades(id),
    subject_id UUID NOT NULL REFERENCES subjects(id),
    version_id UUID NOT NULL REFERENCES versions(id),
    order_num INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Words Table
CREATE TABLE words (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    word VARCHAR(200) NOT NULL,
    phonetic VARCHAR(100),
    meaning TEXT,
    unit_id UUID NOT NULL REFERENCES units(id),
    grade_id UUID NOT NULL REFERENCES grades(id),
    subject_id UUID NOT NULL REFERENCES subjects(id),
    version_id UUID NOT NULL REFERENCES versions(id),
    order_num INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Wrong Words Table
CREATE TABLE wrong_words (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    word_id UUID NOT NULL REFERENCES words(id),
    unit_id UUID NOT NULL REFERENCES units(id),
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Settings Table
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    default_read_times INT DEFAULT 3,
    default_interval_seconds INT DEFAULT 5,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Settings Table
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    grade_id UUID REFERENCES grades(id),
    subject_id UUID REFERENCES subjects(id),
    version_id UUID REFERENCES versions(id),
    interval_seconds INT DEFAULT 5,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_subjects_grade_id ON subjects(grade_id);
CREATE INDEX idx_versions_grade_subject ON versions(grade_id, subject_id);
CREATE INDEX idx_units_version_id ON units(version_id);
CREATE INDEX idx_words_unit_id ON words(unit_id);
CREATE INDEX idx_wrong_words_user_id ON wrong_words(user_id);
CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);

-- Initial Data
INSERT INTO grades (id, name, order_num) VALUES 
('1', '一年级', 1), ('2', '二年级', 2), ('3', '三年级', 3),
('4', '四年级', 4), ('5', '五年级', 5), ('6', '六年级', 6),
('7', '初一', 7), ('8', '初二', 8), ('9', '初三', 9);

INSERT INTO subjects (id, name, grade_id, order_num) VALUES 
('1', '英语', '1', 1), ('2', '语文', '1', 2),
('3', '英语', '2', 1), ('4', '语文', '2', 2),
('5', '英语', '3', 1), ('6', '语文', '3', 2),
('7', '英语', '4', 1), ('8', '语文', '4', 2),
('9', '英语', '5', 1), ('10', '语文', '5', 2),
('11', '英语', '6', 1), ('12', '语文', '6', 2),
('13', '英语', '7', 1), ('14', '语文', '7', 2),
('15', '英语', '8', 1), ('16', '语文', '8', 2),
('17', '英语', '9', 1), ('18', '语文', '9', 2);

INSERT INTO versions (id, name, grade_id, subject_id, order_num) VALUES 
('1', '人教PEP版', '1', '1', 1), ('2', '人教部编版', '1', '2', 1),
('3', '人教PEP版', '2', '3', 1), ('4', '人教部编版', '2', '4', 1),
('5', '人教PEP版', '3', '5', 1), ('6', '人教部编版', '3', '6', 1),
('7', '人教PEP版', '4', '7', 1), ('8', '人教部编版', '4', '8', 1),
('9', '人教PEP版', '5', '9', 1), ('10', '人教部编版', '5', '10', 1),
('11', '人教PEP版', '6', '11', 1), ('12', '人教部编版', '6', '12', 1),
('13', '人教新目标版', '7', '13', 1), ('14', '人教部编版', '7', '14', 1),
('15', '人教新目标版', '8', '15', 1), ('16', '人教部编版', '8', '16', 1),
('17', '人教新目标版', '9', '17', 1), ('18', '人教部编版', '9', '18', 1);

INSERT INTO settings (id, default_read_times, default_interval_seconds) VALUES 
('1', 3, 5);

INSERT INTO users (id, email, password, role, nickname) VALUES 
('1', 'admin@listeningplayer.com', 'admin123', 'admin', '管理员'),
('2', 'student@listeningplayer.com', 'student123', 'student', '学生用户');
```